import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RoomView } from "@/components/RoomView";
import { deleteParticipant, listParticipants, saveParticipant, subscribeParticipants } from "@/lib/repo";
import type { Participant, ParticipantChange, Room } from "@/lib/types";

const authState = vi.hoisted(() => ({ value: { status: "signedOut" } as import("@/lib/types").AuthState }));
vi.mock("@/lib/useAuth", () => ({ useAuth: () => authState.value }));
vi.mock("@/lib/repo", () => ({
  saveParticipant: vi.fn(),
  deleteParticipant: vi.fn(),
  subscribeParticipants: vi.fn(),
  listParticipants: vi.fn(),
}));

const room: Room = { id: "r1", title: "연말 송년회", description: "고기 먹자", durationMinutes: 180, createdAt: "", ownerId: "owner1" };
const p = (id: string, name: string, slots = {}): Participant => ({ id, roomId: "r1", name, slots, updatedAt: "" });

let emit: (c: ParticipantChange) => void = () => {};
let ready: () => void = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-03T03:00:00Z"));
  vi.mocked(subscribeParticipants).mockImplementation((_id, cb, onReady) => {
    emit = cb;
    ready = onReady ?? (() => {});
    return () => {};
  });
  vi.mocked(listParticipants).mockReset().mockResolvedValue([]);
  vi.mocked(deleteParticipant).mockReset().mockResolvedValue(undefined);
  vi.mocked(saveParticipant).mockReset();
  authState.value = { status: "signedOut" };
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("RoomView", () => {
  test("shows room header", () => {
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    expect(screen.getByRole("heading", { name: "연말 송년회" })).toBeInTheDocument();
    expect(screen.getByText("고기 먹자")).toBeInTheDocument();
    expect(screen.getByText("같이 놀 시간 3시간")).toBeInTheDocument();
  });

  test("loads existing entry by normalized name", async () => {
    const user = userEvent.setup();
    render(
      <RoomView room={room} initialParticipants={[p("a", "민수", { "2026-12-19": [1] })]} justCreated={false} />,
    );
    await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
    await user.type(screen.getByLabelText("내 이름"), " 민수 ");
    await user.click(screen.getByRole("button", { name: "칠하러 가기" }));
    expect(screen.getByText("전에 쓴 거 불러옴")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "12/19 10:30" })).toHaveAttribute("aria-pressed", "true");
  });

  test("saves entry and shows results", async () => {
    vi.mocked(saveParticipant).mockResolvedValue(p("b", "지은", {}));
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
    await user.type(screen.getByLabelText("내 이름"), "지은");
    await user.click(screen.getByRole("button", { name: "칠하러 가기" }));
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(saveParticipant).toHaveBeenCalledWith("r1", "지은", {});
    expect(await screen.findByRole("tab", { name: "결과 2명" })).toHaveAttribute("aria-selected", "true");
  });

  test("deletes participant after confirm", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[p("a", "민수"), p("b", "지은")]} justCreated={false} />);
    await user.click(screen.getByRole("button", { name: "민수 삭제" }));
    expect(window.confirm).toHaveBeenCalledWith("민수 입력 지울 거임?");
    expect(deleteParticipant).toHaveBeenCalledWith("a");
    expect(await screen.findByRole("tab", { name: "결과 1명" })).toBeInTheDocument();
  });

  test("does not delete when confirm is cancelled", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await user.click(screen.getByRole("button", { name: "민수 삭제" }));
    expect(deleteParticipant).not.toHaveBeenCalled();
  });

  test("applies realtime change", () => {
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    act(() => emit({ type: "upsert", participant: p("b", "지은") }));
    expect(screen.getByRole("tab", { name: "결과 2명" })).toBeInTheDocument();
  });

  test("starts on input tab when nobody has joined", () => {
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    expect(screen.getByRole("tab", { name: "내 시간 칠하기" })).toHaveAttribute("aria-selected", "true");
  });

  test("refetches participants when the realtime subscription is ready", async () => {
    vi.mocked(listParticipants).mockResolvedValue([p("a", "민수"), p("b", "지은"), p("c", "철수")]);
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await act(async () => ready());
    expect(listParticipants).toHaveBeenCalledWith("r1");
    expect(screen.getByRole("tab", { name: "결과 3명" })).toBeInTheDocument();
  });

  test("refetches participants when the page becomes visible again", async () => {
    vi.mocked(listParticipants).mockResolvedValue([p("a", "민수"), p("b", "지은")]);
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(screen.getByRole("tab", { name: "결과 2명" })).toBeInTheDocument();
  });

  test("save shows the saved notice", async () => {
    vi.mocked(saveParticipant).mockResolvedValue(p("b", "지은", {}));
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    await user.type(screen.getByLabelText("내 이름"), "지은");
    await user.click(screen.getByRole("button", { name: "칠하러 가기" }));
    expect(screen.getByText("지은의 시간")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(await screen.findByText("저장함")).toBeInTheDocument();
  });

  test("save failure shows the retry error", async () => {
    vi.mocked(saveParticipant).mockRejectedValue(new Error("x"));
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    await user.type(screen.getByLabelText("내 이름"), "지은");
    await user.click(screen.getByRole("button", { name: "칠하러 가기" }));
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("저장 못 함. 다시 해보셈");
  });

  test("empty name error", async () => {
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    await user.click(screen.getByRole("button", { name: "칠하러 가기" }));
    expect(screen.getByRole("alert")).toHaveTextContent("이름 적어주셈 (20자까지)");
  });

  test("delete failure alerts", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.spyOn(window, "alert").mockImplementation(() => {});
    vi.mocked(deleteParticipant).mockRejectedValue(new Error("x"));
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await user.click(screen.getByRole("button", { name: "민수 삭제" }));
    expect(window.alert).toHaveBeenCalledWith("못 지움. 다시 해보셈");
  });

  test("owner sees the settings link", () => {
    authState.value = { status: "signedIn", user: { id: "owner1", username: "minsu", nickname: "민수" } };
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    expect(screen.getByRole("link", { name: "방 설정" })).toHaveAttribute("href", "/r/r1/settings");
  });

  test("other signed-in users and signed-out friends don't", () => {
    authState.value = { status: "signedIn", user: { id: "someone", username: "jieun", nickname: "지은" } };
    const { unmount } = render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    expect(screen.queryByRole("link", { name: "방 설정" })).toBeNull();
    unmount();
    authState.value = { status: "signedOut" };
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    expect(screen.queryByRole("link", { name: "방 설정" })).toBeNull();
  });

  test("share toggle opens the share panel", async () => {
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await user.click(screen.getByRole("button", { name: "공유하기" }));
    expect(screen.getByText("링크나 코드를 단톡방이나 DM에 보내면 됨")).toBeInTheDocument();
  });
});
