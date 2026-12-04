import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import type { AuthState, Room } from "@/lib/types";

const nav = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
const authState = vi.hoisted(() => ({ value: { status: "loading" } as AuthState }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: nav.replace, push: nav.push }) }));
vi.mock("@/lib/useAuth", () => ({ useAuth: () => authState.value }));
vi.mock("@/lib/repo", () => ({ updateRoom: vi.fn(), deleteRoom: vi.fn() }));

import { deleteRoom, updateRoom } from "@/lib/repo";
import { RoomSettingsForm } from "@/components/RoomSettingsForm";

const room: Room = {
  id: "r1",
  title: "연말 송년회",
  description: "고기 먹자",
  durationMinutes: 180,
  createdAt: "",
  ownerId: "owner1",
};
const owner: AuthState = { status: "signedIn", user: { id: "owner1", username: "minsu", nickname: "민수" } };

beforeEach(() => {
  nav.replace.mockReset();
  nav.push.mockReset();
  vi.mocked(updateRoom).mockReset();
  vi.mocked(deleteRoom).mockReset();
  vi.restoreAllMocks();
  authState.value = owner;
});

test("prefills from the room", () => {
  render(<RoomSettingsForm room={room} />);
  expect(screen.getByRole("heading", { name: "방 설정" })).toBeInTheDocument();
  expect(screen.getByLabelText("방 제목")).toHaveValue("연말 송년회");
  expect(screen.getByLabelText("설명 (선택)")).toHaveValue("고기 먹자");
  expect(screen.getByLabelText("같이 놀 시간 (선택)")).toHaveValue("180");
});

test("no duration maps to 정하지 않음", () => {
  render(<RoomSettingsForm room={{ ...room, durationMinutes: null }} />);
  const select = screen.getByLabelText("같이 놀 시간 (선택)") as HTMLSelectElement;
  expect(select.value).toBe("");
  expect(select.selectedOptions[0]).toHaveTextContent("정하지 않음");
});

test("signed out is sent back to the room", () => {
  authState.value = { status: "signedOut" };
  render(<RoomSettingsForm room={room} />);
  expect(nav.replace).toHaveBeenCalledWith("/r/r1");
  expect(screen.queryByLabelText("방 제목")).toBeNull();
});

test("non-owner is sent back to the room", () => {
  authState.value = { status: "signedIn", user: { id: "someone", username: "jieun", nickname: "지은" } };
  render(<RoomSettingsForm room={room} />);
  expect(nav.replace).toHaveBeenCalledWith("/r/r1");
  expect(screen.queryByLabelText("방 제목")).toBeNull();
});

test("loading shows no form and no redirect", () => {
  authState.value = { status: "loading" };
  render(<RoomSettingsForm room={room} />);
  expect(screen.queryByLabelText("방 제목")).toBeNull();
  expect(nav.replace).not.toHaveBeenCalled();
});

test("saves a changed title and goes back", async () => {
  vi.mocked(updateRoom).mockResolvedValue({ ...room, title: "새 제목" });
  const user = userEvent.setup();
  render(<RoomSettingsForm room={room} />);
  await user.clear(screen.getByLabelText("방 제목"));
  await user.type(screen.getByLabelText("방 제목"), "새 제목");
  await user.click(screen.getByRole("button", { name: "저장" }));
  expect(updateRoom).toHaveBeenCalledWith("r1", { title: "새 제목", description: "고기 먹자", durationMinutes: 180 });
  await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/r/r1"));
});

test("denied update shows the error and stays", async () => {
  vi.mocked(updateRoom).mockRejectedValue(new Error("denied"));
  const user = userEvent.setup();
  render(<RoomSettingsForm room={room} />);
  await user.type(screen.getByLabelText("방 제목"), "!");
  await user.click(screen.getByRole("button", { name: "저장" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("저장 못 함. 다시 해보셈");
  expect(nav.push).not.toHaveBeenCalled();
});

test("empty title is refused", async () => {
  const user = userEvent.setup();
  render(<RoomSettingsForm room={room} />);
  await user.clear(screen.getByLabelText("방 제목"));
  await user.click(screen.getByRole("button", { name: "저장" }));
  expect(screen.getByRole("alert")).toHaveTextContent("방 제목 적어주셈");
  expect(updateRoom).not.toHaveBeenCalled();
});

test("unchanged save just goes back without updating", async () => {
  const user = userEvent.setup();
  render(<RoomSettingsForm room={room} />);
  await user.click(screen.getByRole("button", { name: "저장" }));
  expect(updateRoom).not.toHaveBeenCalled();
  expect(nav.push).toHaveBeenCalledWith("/r/r1");
});

test("back link goes to the room", () => {
  render(<RoomSettingsForm room={room} />);
  expect(screen.getByRole("link", { name: "방으로" })).toHaveAttribute("href", "/r/r1");
});

test("disbanding deletes the room after confirming and goes home", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  vi.mocked(deleteRoom).mockResolvedValue();
  const user = userEvent.setup();
  render(<RoomSettingsForm room={room} />);
  await user.click(screen.getByRole("button", { name: "방 해산하기" }));
  expect(confirm).toHaveBeenCalledWith("방 해산할 거임? 다들 칠한 시간도 같이 지워지고 되돌릴 수 없음");
  expect(deleteRoom).toHaveBeenCalledWith("r1");
  await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/"));
});

test("cancelling the confirm keeps the room", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(false);
  const user = userEvent.setup();
  render(<RoomSettingsForm room={room} />);
  await user.click(screen.getByRole("button", { name: "방 해산하기" }));
  expect(deleteRoom).not.toHaveBeenCalled();
  expect(nav.replace).not.toHaveBeenCalled();
});

test("a failed disband says so and stays", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  vi.mocked(deleteRoom).mockRejectedValue(new Error("x"));
  const user = userEvent.setup();
  render(<RoomSettingsForm room={room} />);
  await user.click(screen.getByRole("button", { name: "방 해산하기" }));
  expect(await screen.findByText("해산 못 함. 다시 해보셈")).toBeInTheDocument();
  expect(nav.replace).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "방 해산하기" })).toBeEnabled();
});
