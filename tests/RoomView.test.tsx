import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RoomView } from "@/components/RoomView";
import { PAINT_COLORS, colorOf, loadMe, saveMe } from "@/lib/me";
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
const p = (id: string, name: string, slots = {}, color: Participant["color"] = null): Participant => ({
  id,
  roomId: "r1",
  name,
  slots,
  updatedAt: "",
  color,
});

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
  localStorage.clear();
});

async function enterName(user: ReturnType<typeof userEvent.setup>, name: string) {
  const dialog = await screen.findByRole("dialog", { name: "이름이 뭐임?" });
  await user.type(within(dialog).getByLabelText("내 이름"), name);
  await user.click(within(dialog).getByRole("button", { name: "들어가기" }));
}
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
    await enterName(user, " 민수 ");
    expect(screen.getByRole("tab", { name: "내 시간 칠하기" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("전에 쓴 거 불러옴")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "12/19 10:30" })).toHaveAttribute("aria-pressed", "true");
  });

  test("saves entry and shows results", async () => {
    vi.mocked(saveParticipant).mockResolvedValue(p("b", "지은", { "2026-12-19": [1] }));
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await enterName(user, "지은");
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 10:30" }));
    await user.click(screen.getByRole("button", { name: "저장하기" }));
    expect(saveParticipant).toHaveBeenCalledWith("r1", "지은", { "2026-12-19": [1] }, expect.stringMatching(/^#/));
    expect(await screen.findByRole("tab", { name: "결과 2명" })).toHaveAttribute("aria-selected", "true");
  });

  test("deletes participant after confirm", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    render(
      <RoomView room={room} initialParticipants={[p("a", "민수"), p("b", "지은", { "2026-12-19": [1] })]} justCreated={false} />,
    );
    expect(screen.getByRole("tab", { name: "결과 2명" })).toBeInTheDocument();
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
    act(() => emit({ type: "upsert", participant: p("b", "지은", { "2026-12-19": [1] }) }));
    expect(screen.getByRole("tab", { name: "결과 2명" })).toBeInTheDocument();
  });

  test("starts on input tab when nobody has joined", () => {
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    expect(screen.getByRole("tab", { name: "내 시간 칠하기" })).toHaveAttribute("aria-selected", "true");
  });

  test("refetches participants when the realtime subscription is ready", async () => {
    const painted = { "2026-12-19": [1] };
    vi.mocked(listParticipants).mockResolvedValue([p("a", "민수"), p("b", "지은", painted), p("c", "철수", painted)]);
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await act(async () => ready());
    expect(listParticipants).toHaveBeenCalledWith("r1");
    expect(screen.getByRole("tab", { name: "결과 3명" })).toBeInTheDocument();
  });

  test("refetches participants when the page becomes visible again", async () => {
    vi.mocked(listParticipants).mockResolvedValue([p("a", "민수"), p("b", "지은", { "2026-12-19": [1] })]);
    render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(screen.getByRole("tab", { name: "결과 2명" })).toBeInTheDocument();
  });

  test("save shows the saved notice", async () => {
    vi.mocked(saveParticipant).mockResolvedValue(p("b", "지은", { "2026-12-19": [1] }));
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    await enterName(user, "지은");
    expect(screen.getByText("지은의 시간")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 10:30" }));
    await user.click(screen.getByRole("button", { name: "저장하기" }));
    expect(await screen.findByText("저장함")).toBeInTheDocument();
  });

  test("save failure shows the error and pressing save again retries", async () => {
    vi.mocked(saveParticipant).mockRejectedValue(new Error("x"));
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    await enterName(user, "지은");
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 10:30" }));
    await user.click(screen.getByRole("button", { name: "저장하기" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("저장 못 함. 다시 해보셈");
    expect(screen.getByText("지은의 시간")).toBeInTheDocument();
    vi.mocked(saveParticipant).mockResolvedValue(p("b", "지은", { "2026-12-19": [1] }));
    await user.click(screen.getByRole("button", { name: "저장하기" }));
    expect(await screen.findByText("저장함")).toBeInTheDocument();
  });

  test("empty name error", async () => {
    const user = userEvent.setup();
    render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
    const dialog = await screen.findByRole("dialog", { name: "이름이 뭐임?" });
    await user.click(within(dialog).getByRole("button", { name: "들어가기" }));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("이름 적어주셈 (20자까지)");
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

  test("friends who haven't painted yet don't count, the host does", () => {
    render(
      <RoomView
        room={room}
        initialParticipants={[p("a", "민수"), p("b", "지은", { "2026-12-19": [1] }), p("c", "철수", { "2026-12-19": [] })]}
        justCreated={false}
      />,
    );
    expect(screen.getByRole("tab", { name: "결과 2명" })).toBeInTheDocument();
    // 아직 안 칠한 사람도 이름표는 남아 지울 수 있다.
    expect(screen.getByText("철수")).toBeInTheDocument();
    expect(screen.getByText("아직 안 칠함")).toBeInTheDocument();
  });

  describe("schedule over", () => {
    // 지금은 12/3 12:00 KST, 방 시간은 3시간
    test("once the top candidate's time has passed the room says 일정 종료", () => {
      render(
        <RoomView
          room={room}
          initialParticipants={[p("a", "민수", { "2026-12-02": [0, 1, 2, 3, 4, 5], "2026-12-20": [0, 1, 2, 3, 4, 5] }), p("b", "지은", { "2026-12-02": [0, 1, 2, 3, 4, 5] })]}
          justCreated={false}
        />,
      );
      expect(screen.getByText("일정 종료")).toBeInTheDocument();
    });

    test("not while the top candidate is still ahead, even later today", () => {
      render(
        <RoomView
          room={room}
          initialParticipants={[p("a", "민수", { "2026-12-01": [0, 1, 2, 3, 4, 5], "2026-12-03": [8, 9, 10, 11, 12, 13] }), p("b", "지은", { "2026-12-03": [8, 9, 10, 11, 12, 13] })]}
          justCreated={false}
        />,
      );
      expect(screen.queryByText("일정 종료")).toBeNull();
    });
  });

  describe("back buttons", () => {
    test("the room goes back to home", () => {
      render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
      expect(screen.getByRole("link", { name: "메인으로" })).toHaveAttribute("href", "/");
    });

    test("the input screen goes back to results and keeps what I painted", async () => {
      saveMe("r1", { name: "지은", color: PAINT_COLORS[0] });
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
      await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
      await user.click(screen.getByRole("button", { name: "12월 19일" }));
      await user.click(screen.getByRole("button", { name: "12/19 10:30" }));
      await user.click(screen.getByRole("button", { name: "결과로" }));
      expect(screen.getByRole("tab", { name: /결과/ })).toHaveAttribute("aria-selected", "true");
      await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
      expect(screen.getByRole("button", { name: "12/19 10:30" })).toHaveAttribute("aria-pressed", "true");
    });
  });

  describe("save button", () => {
    test("painting alone saves nothing; the button saves", async () => {
      vi.mocked(saveParticipant).mockResolvedValue(p("b", "지은", { "2026-12-19": [1, 2] }));
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      await enterName(user, "지은");
      await user.click(screen.getByRole("button", { name: "12월 19일" }));
      for (const t of ["10:30", "11:00"]) await user.click(screen.getByRole("button", { name: `12/19 ${t}` }));
      await new Promise((r) => setTimeout(r, 1000));
      expect(saveParticipant).not.toHaveBeenCalled();
      expect(screen.getByText("저장 안 한 거 있음")).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "저장하기" }));
      expect(saveParticipant).toHaveBeenCalledTimes(1);
      expect(saveParticipant).toHaveBeenCalledWith("r1", "지은", { "2026-12-19": [1, 2] }, expect.stringMatching(/^#/));
    });

    test("saving with nothing painted asks to paint first", async () => {
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      await enterName(user, "지은");
      await user.click(screen.getByRole("button", { name: "저장하기" }));
      expect(screen.getByRole("alert")).toHaveTextContent("시간부터 칠하셈");
      expect(saveParticipant).not.toHaveBeenCalled();
    });

    test("clearing my saved entry can still be saved", async () => {
      saveMe("r1", { name: "지은", color: PAINT_COLORS[0] });
      vi.mocked(saveParticipant).mockResolvedValue(p("b", "지은", {}, PAINT_COLORS[0]));
      const user = userEvent.setup();
      render(
        <RoomView room={room} initialParticipants={[p("a", "민수"), p("b", "지은", { "2026-12-19": [1] }, PAINT_COLORS[0])]} justCreated={false} />,
      );
      await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
      await user.click(screen.getByRole("button", { name: "12/19 10:30" }));
      await user.click(screen.getByRole("button", { name: "저장하기" }));
      expect(saveParticipant).toHaveBeenCalledWith("r1", "지은", {}, PAINT_COLORS[0]);
    });

    test("leaving with unsaved changes asks the browser to warn", async () => {
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      await enterName(user, "지은");
      const before = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(before);
      expect(before.defaultPrevented).toBe(false);
      await user.click(screen.getByRole("button", { name: "12월 19일" }));
      await user.click(screen.getByRole("button", { name: "12/19 10:30" }));
      const after = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(after);
      expect(after.defaultPrevented).toBe(true);
    });

    test("switching name with unsaved changes asks first and keeps them on cancel", async () => {
      saveMe("r1", { name: "지은", color: PAINT_COLORS[0] });
      const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      await user.click(await screen.findByRole("button", { name: "12월 19일" }));
      await user.click(screen.getByRole("button", { name: "12/19 10:30" }));
      await user.click(screen.getByRole("button", { name: "다른 이름으로" }));
      expect(confirm).toHaveBeenCalledWith("저장 안 한 거 버리고 이름 바꿀 거임?");
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(screen.getByRole("button", { name: "12/19 10:30" })).toHaveAttribute("aria-pressed", "true");
      expect(saveParticipant).not.toHaveBeenCalled();
    });
  });

  describe("name modal and paint color", () => {
    test("the page behind the name modal is inert", async () => {
      render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
      await screen.findByRole("dialog", { name: "이름이 뭐임?" });
      expect(screen.getByRole("heading", { name: "연말 송년회", hidden: true }).closest("[inert]")).not.toBeNull();
    });

    test("the page is usable again after the modal closes", async () => {
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
      const dialog = await screen.findByRole("dialog", { name: "이름이 뭐임?" });
      await user.click(within(dialog).getByRole("button", { name: "구경만 하기" }));
      expect(screen.getByRole("heading", { name: "연말 송년회" }).closest("[inert]")).toBeNull();
    });

    test("the resume tip is a hint under the field, not a placeholder", async () => {
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      const dialog = await screen.findByRole("dialog", { name: "이름이 뭐임?" });
      const input = within(dialog).getByLabelText("내 이름");
      expect(input).not.toHaveAttribute("placeholder");
      expect(input).toHaveAccessibleDescription("전에 적은 이름 쓰면 이어서 고칠 수 있음");
    });

    test("each participant chip shows their color", () => {
      render(
        <RoomView
          room={room}
          initialParticipants={[p("a", "민수", {}, PAINT_COLORS[1]), p("b", "지은", {}, PAINT_COLORS[4])]}
          justCreated={false}
        />,
      );
      expect(screen.getByTestId("color-민수").style.backgroundColor).toBe("rgb(255, 179, 92)");
      expect(screen.getByTestId("color-지은").style.backgroundColor).toBe("rgb(140, 203, 255)");
    });

    test("saving sends my color", async () => {
      saveMe("r1", { name: "지은", color: PAINT_COLORS[5] });
      vi.mocked(saveParticipant).mockResolvedValue(p("b", "지은", { "2026-12-19": [1] }, PAINT_COLORS[5]));
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      await user.click(await screen.findByRole("button", { name: "12월 19일" }));
      await user.click(screen.getByRole("button", { name: "12/19 10:30" }));
      await user.click(screen.getByRole("button", { name: "저장하기" }));
      expect(saveParticipant).toHaveBeenCalledWith("r1", "지은", { "2026-12-19": [1] }, PAINT_COLORS[5]);
    });

    test("an existing name takes that person's saved color", async () => {
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[p("a", "민수", {}, PAINT_COLORS[2])]} justCreated={false} />);
      await enterName(user, "민수");
      expect(loadMe("r1")).toEqual({ name: "민수", color: PAINT_COLORS[2] });
    });

    test("a new person gets a color nobody in the room has", async () => {
      vi.spyOn(Math, "random").mockReturnValue(0);
      const user = userEvent.setup();
      const taken = PAINT_COLORS.slice(0, 19);
      const others = taken.map((c, i) => p(`p${i}`, `사람${i}`, { "2026-12-19": [1] }, c));
      render(<RoomView room={room} initialParticipants={others} justCreated={false} />);
      await enterName(user, "지은");
      // 19명이 이미 색을 가져갔으면 남은 한 색을 받는다.
      expect(loadMe("r1")?.color).toBe(PAINT_COLORS[19]);
    });

    test("signed-out visitor is asked for a name first and gets a random color", async () => {
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
      await enterName(user, "지은");
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(screen.getByText("지은의 시간")).toBeInTheDocument();
      const me = loadMe("r1");
      expect(me?.name).toBe("지은");
      // 방에 있는 민수 색과는 다른 색
      expect(PAINT_COLORS).toContain(me?.color);
      expect(me?.color).not.toBe(colorOf(p("a", "민수")));
    });

    test("painting uses my color", async () => {
      saveMe("r1", { name: "지은", color: PAINT_COLORS[4] });
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      await user.click(await screen.findByRole("button", { name: "12월 19일" }));
      const painter = screen.getByTestId("slot-painter");
      expect(painter.style.getPropertyValue("--paint")).toBe(PAINT_COLORS[4]);
    });

    test("a remembered name skips the modal", async () => {
      saveMe("r1", { name: "지은", color: PAINT_COLORS[1] });
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      expect(await screen.findByText("지은의 시간")).toBeInTheDocument();
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("signed-in users paint under their nickname without the modal", async () => {
      authState.value = { status: "signedIn", user: { id: "u9", username: "jieun", nickname: "지은" } };
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      expect(await screen.findByText("지은의 시간")).toBeInTheDocument();
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(loadMe("r1")?.name).toBe("지은");
    });

    test("no modal while auth is loading", () => {
      authState.value = { status: "loading" };
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("just looking closes the modal and the input tab offers it again", async () => {
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[p("a", "민수")]} justCreated={false} />);
      const dialog = await screen.findByRole("dialog", { name: "이름이 뭐임?" });
      await user.click(within(dialog).getByRole("button", { name: "구경만 하기" }));
      expect(screen.queryByRole("dialog")).toBeNull();
      await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
      await user.click(screen.getByRole("button", { name: "이름 적고 칠하기" }));
      expect(screen.getByRole("dialog", { name: "이름이 뭐임?" })).toBeInTheDocument();
    });

    test("another name reopens the modal and picks a new color", async () => {
      saveMe("r1", { name: "지은", color: PAINT_COLORS[0] });
      vi.spyOn(Math, "random").mockReturnValue(0.99);
      const user = userEvent.setup();
      render(<RoomView room={room} initialParticipants={[]} justCreated={false} />);
      await user.click(await screen.findByRole("button", { name: "다른 이름으로" }));
      await enterName(user, "철수");
      expect(screen.getByText("철수의 시간")).toBeInTheDocument();
      expect(loadMe("r1")).toEqual({ name: "철수", color: PAINT_COLORS[19] });
    });
  });
});
