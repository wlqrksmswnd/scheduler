import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { AuthState, Room } from "@/lib/types";

const nav = vi.hoisted(() => ({ push: vi.fn() }));
const authState = vi.hoisted(() => ({ value: { status: "signedOut" } as AuthState }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: nav.push }) }));
vi.mock("@/lib/repo", () => ({ getRoom: vi.fn(), listMyRooms: vi.fn() }));
vi.mock("@/lib/useAuth", () => ({ useAuth: () => authState.value }));
vi.mock("@/lib/auth", () => ({ signOut: vi.fn() }));

import { getRoom, listMyRooms } from "@/lib/repo";
import { signOut } from "@/lib/auth";
import { HomeAccount } from "@/components/HomeAccount";
import { RoomCodeForm } from "@/components/RoomCodeForm";

const room = (id: string, title: string, createdAt: string, scheduleEnd: number | null = null): Room & { scheduleEnd: number | null } => ({
  id,
  title,
  description: null,
  durationMinutes: null,
  createdAt,
  ownerId: "u1",
  scheduleEnd,
});

beforeEach(() => {
  nav.push.mockReset();
  vi.mocked(getRoom).mockReset();
  vi.mocked(listMyRooms).mockReset();
  vi.mocked(signOut).mockReset();
  authState.value = { status: "signedOut" };
});

async function enter(code: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("방 코드"), code);
  await user.click(screen.getByRole("button", { name: "입장" }));
}

describe("RoomCodeForm", () => {
  test("loose code enters the normalized room", async () => {
    vi.mocked(getRoom).mockResolvedValue(room("K7M2QX", "연말", "2026-12-03T00:00:00Z"));
    render(<RoomCodeForm />);
    await enter("k7m2-qx");
    expect(getRoom).toHaveBeenCalledWith("K7M2QX");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/r/K7M2QX"));
  });

  test("pasted link enters the room", async () => {
    vi.mocked(getRoom).mockResolvedValue(room("K7M2QX", "연말", "2026-12-03T00:00:00Z"));
    render(<RoomCodeForm />);
    await enter("https://scheduler-friends-abcdef.vercel.app/r/K7M2QX?created=1");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/r/K7M2QX"));
  });

  test("wrong length shows the 6-character error without lookup", async () => {
    render(<RoomCodeForm />);
    await enter("abc");
    expect(screen.getByRole("alert")).toHaveTextContent("코드는 6자리임");
    expect(getRoom).not.toHaveBeenCalled();
  });

  test("6 characters with an excluded letter is no such room, without lookup", async () => {
    render(<RoomCodeForm />);
    await enter("K7M2Q0");
    expect(screen.getByRole("alert")).toHaveTextContent("그런 방 없음");
    expect(getRoom).not.toHaveBeenCalled();
  });

  test("missing room stays on home", async () => {
    vi.mocked(getRoom).mockResolvedValue(null);
    render(<RoomCodeForm />);
    await enter("K7M2QX");
    expect(await screen.findByRole("alert")).toHaveTextContent("그런 방 없음");
    expect(nav.push).not.toHaveBeenCalled();
  });

  test("lookup failure shows a retry message", async () => {
    vi.mocked(getRoom).mockRejectedValue(new Error("network"));
    render(<RoomCodeForm />);
    await enter("K7M2QX");
    expect(await screen.findByRole("alert")).toHaveTextContent("잠깐 문제가 생김. 다시 해보셈");
  });
});

describe("HomeAccount", () => {
  test("signed out shows the hint and auth links", () => {
    render(<HomeAccount />);
    expect(screen.getByText("방 만들려면 로그인 필요함")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "로그인" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "가입" })).toHaveAttribute("href", "/signup");
  });

  test("loading shows neither state", () => {
    authState.value = { status: "loading" };
    render(<HomeAccount />);
    expect(screen.queryByText("방 만들려면 로그인 필요함")).toBeNull();
    expect(screen.queryByRole("link", { name: "방 만들기" })).toBeNull();
  });

  test("signed in lists my rooms newest first", async () => {
    authState.value = { status: "signedIn", user: { id: "u1", username: "minsu", nickname: "민수" } };
    vi.mocked(listMyRooms).mockResolvedValue([
      room("K7M2QX", "연말 송년회", "2026-12-02T16:30:00Z"),
      room("ABCDEF", "MT 날짜", "2026-11-28T03:00:00Z"),
    ]);
    render(<HomeAccount />);
    expect(screen.getByText("민수")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "방 만들기" })).toHaveAttribute("href", "/new");
    const first = await screen.findByRole("link", { name: /연말 송년회/ });
    expect(first).toHaveAttribute("href", "/r/K7M2QX");
    expect(first).toHaveTextContent("12/3 만듦");
    expect(screen.getByRole("link", { name: /MT 날짜/ })).toHaveAttribute("href", "/r/ABCDEF");
  });

  test("rooms whose top candidate has passed are marked 일정 종료", async () => {
    authState.value = { status: "signedIn", user: { id: "u1", username: "minsu", nickname: "민수" } };
    vi.mocked(listMyRooms).mockResolvedValue([
      room("K7M2QX", "연말 송년회", "2026-12-02T16:30:00Z", Date.UTC(2099, 0, 1)),
      room("ABCDEF", "MT 날짜", "2020-11-28T03:00:00Z", Date.UTC(2020, 11, 1)),
    ]);
    render(<HomeAccount />);
    expect(await screen.findByRole("link", { name: /MT 날짜/ })).toHaveTextContent("일정 종료");
    expect(screen.getByRole("link", { name: /연말 송년회/ })).not.toHaveTextContent("일정 종료");
  });

  test("signed in with no rooms shows the empty state", async () => {
    authState.value = { status: "signedIn", user: { id: "u1", username: "minsu", nickname: "민수" } };
    vi.mocked(listMyRooms).mockResolvedValue([]);
    render(<HomeAccount />);
    expect(await screen.findByText("아직 만든 방 없음. 첫 방 만들어 보셈")).toBeInTheDocument();
  });

  test("sign out", async () => {
    authState.value = { status: "signedIn", user: { id: "u1", username: "minsu", nickname: "민수" } };
    vi.mocked(listMyRooms).mockResolvedValue([]);
    vi.mocked(signOut).mockResolvedValue();
    render(<HomeAccount />);
    await userEvent.setup().click(screen.getByRole("button", { name: "로그아웃" }));
    expect(signOut).toHaveBeenCalled();
  });

  test("sign out forgets the names I used in rooms on this device", async () => {
    authState.value = { status: "signedIn", user: { id: "u1", username: "minsu", nickname: "민수" } };
    vi.mocked(listMyRooms).mockResolvedValue([]);
    vi.mocked(signOut).mockResolvedValue();
    localStorage.setItem("scheduler:me:K7M2QX", JSON.stringify({ name: "민수", color: "#ffe14d" }));
    render(<HomeAccount />);
    await userEvent.setup().click(screen.getByRole("button", { name: "로그아웃" }));
    await waitFor(() => expect(localStorage.getItem("scheduler:me:K7M2QX")).toBeNull());
  });

  test("a failed sign out keeps them", async () => {
    authState.value = { status: "signedIn", user: { id: "u1", username: "minsu", nickname: "민수" } };
    vi.mocked(listMyRooms).mockResolvedValue([]);
    vi.mocked(signOut).mockRejectedValue(new Error("x"));
    localStorage.setItem("scheduler:me:K7M2QX", JSON.stringify({ name: "민수", color: "#ffe14d" }));
    render(<HomeAccount />);
    await userEvent.setup().click(screen.getByRole("button", { name: "로그아웃" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "로그아웃" })).toBeEnabled());
    expect(localStorage.getItem("scheduler:me:K7M2QX")).not.toBeNull();
  });
});
