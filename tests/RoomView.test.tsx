import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RoomView } from "@/components/RoomView";
import { deleteParticipant, listParticipants, saveParticipant, subscribeParticipants } from "@/lib/repo";
import type { Participant, ParticipantChange, Room } from "@/lib/types";

vi.mock("@/lib/repo", () => ({
  saveParticipant: vi.fn(),
  deleteParticipant: vi.fn(),
  subscribeParticipants: vi.fn(),
  listParticipants: vi.fn(),
}));

const room: Room = { id: "r1", title: "연말 송년회", description: "고기 먹자", durationMinutes: 180, createdAt: "" };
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
    expect(screen.getByText("같이 놀 시간: 3시간")).toBeInTheDocument();
  });

  test("loads existing entry by normalized name", async () => {
    const user = userEvent.setup();
    render(
      <RoomView room={room} initialParticipants={[p("a", "민수", { "2026-12-19": [1] })]} justCreated={false} />,
    );
    await user.click(screen.getByRole("tab", { name: "내 시간 입력" }));
    await user.type(screen.getByLabelText("내 이름"), " 민수 ");
    await user.click(screen.getByRole("button", { name: "시작" }));
    expect(screen.getByText("기존 입력을 불러왔어요")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "12/19 10:30" })).toHaveAttribute("aria-pressed", "true");
  });

  test("saves entry and shows results", async () => {
    vi.mocked(saveParticipant).mockResolvedValue(p("b", "지은", {}));
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await user.click(screen.getByRole("tab", { name: "내 시간 입력" }));
    await user.type(screen.getByLabelText("내 이름"), "지은");
    await user.click(screen.getByRole("button", { name: "시작" }));
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(saveParticipant).toHaveBeenCalledWith("r1", "지은", {});
    expect(await screen.findByRole("tab", { name: "결과 (2명 참여)" })).toHaveAttribute("aria-selected", "true");
  });

  test("deletes participant after confirm", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[p("a", "민수"), p("b", "지은")]} justCreated={false} />);
    await user.click(screen.getByRole("button", { name: "민수 삭제" }));
    expect(window.confirm).toHaveBeenCalledWith("민수님의 입력을 지울까요?");
    expect(deleteParticipant).toHaveBeenCalledWith("a");
    expect(await screen.findByRole("tab", { name: "결과 (1명 참여)" })).toBeInTheDocument();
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
    expect(screen.getByRole("tab", { name: "결과 (2명 참여)" })).toBeInTheDocument();
  });

  test("starts on input tab when nobody has joined", () => {
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    expect(screen.getByRole("tab", { name: "내 시간 입력" })).toHaveAttribute("aria-selected", "true");
  });

  test("refetches participants when the realtime subscription is ready", async () => {
    vi.mocked(listParticipants).mockResolvedValue([p("a", "민수"), p("b", "지은"), p("c", "철수")]);
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await act(async () => ready());
    expect(listParticipants).toHaveBeenCalledWith("r1");
    expect(screen.getByRole("tab", { name: "결과 (3명 참여)" })).toBeInTheDocument();
  });

  test("refetches participants when the page becomes visible again", async () => {
    vi.mocked(listParticipants).mockResolvedValue([p("a", "민수"), p("b", "지은")]);
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(screen.getByRole("tab", { name: "결과 (2명 참여)" })).toBeInTheDocument();
  });
});
