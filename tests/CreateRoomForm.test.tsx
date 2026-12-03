import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CreateRoomForm } from "@/components/CreateRoomForm";
import { createRoom } from "@/lib/repo";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/repo", () => ({ createRoom: vi.fn() }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-03T03:00:00Z"));
  vi.mocked(createRoom).mockReset();
  push.mockReset();
});
afterEach(() => vi.useRealTimers());

async function fillBasics(user: ReturnType<typeof userEvent.setup>, { title = "", name = "" }) {
  if (title) await user.type(screen.getByLabelText("방 제목"), title);
  if (name) await user.type(screen.getByLabelText("내 이름"), name);
}

describe("CreateRoomForm", () => {
  test("prefills my name with the nickname, still editable", async () => {
    const user = userEvent.setup();
    render(<CreateRoomForm defaultName="민수" />);
    const input = screen.getByLabelText("내 이름");
    expect(input).toHaveValue("민수");
    await user.clear(input);
    await user.type(input, "민수2");
    expect(input).toHaveValue("민수2");
  });

  test("requires a valid name", async () => {
    const user = userEvent.setup();
    render(<CreateRoomForm defaultName="" />);
    await fillBasics(user, { title: "연말" });
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(screen.getByText("이름 적어주셈 (20자까지)")).toBeInTheDocument();
    expect(createRoom).not.toHaveBeenCalled();
  });

  test("requires title", async () => {
    const user = userEvent.setup();
    render(<CreateRoomForm defaultName="" />);
    await fillBasics(user, { name: "민수" });
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(screen.getByText("방 제목 적어주셈")).toBeInTheDocument();
    expect(createRoom).not.toHaveBeenCalled();
  });

  test("requires at least one painted slot", async () => {
    const user = userEvent.setup();
    render(<CreateRoomForm defaultName="" />);
    await fillBasics(user, { title: "연말 송년회", name: "민수" });
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(screen.getByText("되는 시간 하나 이상 칠해주셈")).toBeInTheDocument();
    expect(createRoom).not.toHaveBeenCalled();
  });

  test("creates room and navigates", async () => {
    vi.mocked(createRoom).mockResolvedValue({ room: { id: "abc" } } as never);
    const user = userEvent.setup();
    render(<CreateRoomForm defaultName="" />);
    await fillBasics(user, { title: "연말 송년회", name: " 민수 " });
    await user.type(screen.getByLabelText("설명 (선택)"), "고기 먹자");
    await user.selectOptions(screen.getByLabelText("같이 놀 시간 (선택)"), "180");
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 21:00" }));
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(createRoom).toHaveBeenCalledWith(
      { title: "연말 송년회", description: "고기 먹자", durationMinutes: 180 },
      { name: "민수", slots: { "2026-12-19": [22] }, color: expect.stringMatching(/^#[0-9a-f]{6}$/) },
    );
    expect(push).toHaveBeenCalledWith("/r/abc?created=1");
    // 방장은 방에 들어가면 같은 이름과 색으로 이어서 칠한다.
    expect(JSON.parse(localStorage.getItem("scheduler:me:abc")!)).toEqual({
      name: "민수",
      color: vi.mocked(createRoom).mock.calls[0][1].color,
    });
  });

  test("empty description becomes null", async () => {
    vi.mocked(createRoom).mockResolvedValue({ room: { id: "abc" } } as never);
    const user = userEvent.setup();
    render(<CreateRoomForm defaultName="" />);
    await fillBasics(user, { title: "모임", name: "민수" });
    await user.type(screen.getByLabelText("설명 (선택)"), "   ");
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 21:00" }));
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(createRoom).toHaveBeenCalledWith(
      { title: "모임", description: null, durationMinutes: null },
      { name: "민수", slots: { "2026-12-19": [22] }, color: expect.stringMatching(/^#[0-9a-f]{6}$/) },
    );
  });

  test("shows error when creation fails", async () => {
    vi.mocked(createRoom).mockRejectedValue(new Error("boom"));
    const user = userEvent.setup();
    render(<CreateRoomForm defaultName="" />);
    await fillBasics(user, { title: "모임", name: "민수" });
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 21:00" }));
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(await screen.findByText("방 못 만듦. 다시 해보셈")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});
