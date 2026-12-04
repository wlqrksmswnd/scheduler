/**
 * 방장이 방을 만들고, 친구가 링크로 들어와 시간을 칠해 저장하고, 방장이 결과를 보는 흐름.
 * 실제 컴포넌트를 쓰고, DB와 실시간 구독만 메모리 안의 가짜로 바꾼다.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AuthState, Participant, ParticipantChange, Room, RoomInfo, Slots } from "@/lib/types";

const db = vi.hoisted(() => ({
  rooms: [] as Room[],
  participants: [] as Participant[],
  listeners: [] as { roomId: string; cb: (c: ParticipantChange) => void }[],
  seq: 0,
}));
const auth = vi.hoisted(() => ({ value: { status: "signedOut" } as AuthState }));
const push = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn() }) }));
vi.mock("@/lib/useAuth", () => ({ useAuth: () => auth.value }));
vi.mock("@/lib/repo", () => {
  const broadcast = (roomId: string, c: ParticipantChange) =>
    db.listeners.filter((l) => l.roomId === roomId).forEach((l) => l.cb(c));
  const saveParticipant = async (roomId: string, name: string, slots: Slots, color?: string) => {
    const at = db.participants.findIndex((p) => p.roomId === roomId && p.name === name);
    const prev = at >= 0 ? db.participants[at] : null;
    const row: Participant = {
      id: prev?.id ?? `p${++db.seq}`,
      roomId,
      name,
      slots,
      updatedAt: new Date().toISOString(),
      color: color ?? prev?.color ?? null,
    };
    if (at >= 0) db.participants[at] = row;
    else db.participants.push(row);
    broadcast(roomId, { type: "upsert", participant: row });
    return row;
  };
  return {
    createRoom: async (info: RoomInfo, host: { name: string; slots: Slots; color?: string }) => {
      const room: Room = { id: "K7M2QX", ...info, createdAt: "", ownerId: "host-id" };
      db.rooms.push(room);
      return { room, host: await saveParticipant(room.id, host.name, host.slots, host.color) };
    },
    saveParticipant,
    listParticipants: async (roomId: string) => db.participants.filter((p) => p.roomId === roomId),
    deleteParticipant: async () => {},
    subscribeParticipants: (roomId: string, cb: (c: ParticipantChange) => void) => {
      const l = { roomId, cb };
      db.listeners.push(l);
      return () => {
        db.listeners = db.listeners.filter((x) => x !== l);
      };
    },
  };
});

import { CreateRoomForm } from "@/components/CreateRoomForm";
import { RoomView } from "@/components/RoomView";
import { PAINT_COLORS } from "@/lib/me";

const host: AuthState = { status: "signedIn", user: { id: "host-id", username: "minsu", nickname: "민수" } };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-03T03:00:00Z"));
  db.rooms = [];
  db.participants = [];
  db.listeners = [];
  db.seq = 0;
  push.mockReset();
  localStorage.clear();
});
afterEach(() => vi.useRealTimers());

/** 다른 폰에서 여는 것처럼: 화면을 내리고 브라우저 저장소를 비운다. */
function switchDevice(next: AuthState) {
  cleanup();
  localStorage.clear();
  auth.value = next;
}

async function openRoom(justCreated = false) {
  const room = db.rooms[0];
  const initial = db.participants.filter((p) => p.roomId === room.id);
  render(<RoomView room={room} initialParticipants={initial} justCreated={justCreated} />);
}

async function hostCreatesRoom(user: ReturnType<typeof userEvent.setup>) {
  auth.value = host;
  render(<CreateRoomForm defaultName="민수" />);
  await user.type(screen.getByLabelText("방 제목"), "연말 송년회");
  await user.click(screen.getByRole("button", { name: "12월 19일" }));
  for (const t of ["19:00", "19:30", "20:00", "20:30"]) await user.click(screen.getByRole("button", { name: `12/19 ${t}` }));
  await user.click(screen.getByRole("button", { name: "방 만들기" }));
  await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/r/K7M2QX?created=1"));
}

describe("create → friend joins → records → host sees it", () => {
  test("the whole flow", async () => {
    const user = userEvent.setup();
    await hostCreatesRoom(user);

    // 방장은 방으로 넘어가면 공유 패널과 결과 1명을 본다. 이름 모달은 없다.
    cleanup();
    await openRoom(true);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("tab", { name: "결과 1명" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("링크나 코드를 단톡방이나 DM에 보내면 됨")).toBeInTheDocument();
    const hostColor = db.participants[0].color;
    expect(PAINT_COLORS).toContain(hostColor);

    // 친구: 다른 폰, 로그인 안 함. 들어오자마자 이름부터 묻는다.
    switchDevice({ status: "signedOut" });
    await openRoom();
    const dialog = await screen.findByRole("dialog", { name: "이름이 뭐임?" });
    await user.type(within(dialog).getByLabelText("내 이름"), "지은");
    await user.click(within(dialog).getByRole("button", { name: "들어가기" }));
    expect(screen.getByText("지은의 시간")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    for (const t of ["20:00", "20:30", "21:00"]) await user.click(screen.getByRole("button", { name: `12/19 ${t}` }));
    await user.click(screen.getByRole("button", { name: "저장하기" }));

    expect(await screen.findByText("저장함")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "결과 2명" })).toHaveAttribute("aria-selected", "true");
    // 겹치는 20:00~21:00이 1순위, 두 사람 다 됨
    const top = screen.getByTestId("top-candidate");
    expect(top).toHaveTextContent("12/19 (토) 20:00~21:00");
    expect(top).toHaveTextContent("/2명 전원 가능");

    const friend = db.participants.find((p) => p.name === "지은")!;
    expect(friend.slots).toEqual({ "2026-12-19": [20, 21, 22] });
    expect(PAINT_COLORS).toContain(friend.color);
    expect(friend.color).not.toBe(hostColor);

    // 방장 화면: 친구가 실시간으로 보이고 색 동그라미도 친구 색이다.
    switchDevice(host);
    await openRoom();
    expect(screen.getByRole("tab", { name: "결과 2명" })).toBeInTheDocument();
    expect(screen.getByTestId("color-지은").style.backgroundColor).not.toBe("");
    expect(screen.getByTestId("color-민수").style.backgroundColor).not.toBe(
      screen.getByTestId("color-지은").style.backgroundColor,
    );
  });

  test("the host's own entry keeps its color when they edit it from the room", async () => {
    const user = userEvent.setup();
    await hostCreatesRoom(user);
    const hostColor = db.participants[0].color;

    // 같은 폰에서 방으로 들어와 내 시간을 고친다.
    cleanup();
    await openRoom(true);
    await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
    expect(screen.getByText("민수의 시간")).toBeInTheDocument();
    expect(screen.getByText("전에 쓴 거 불러옴")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "12/19 19:00" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "저장하기" }));
    expect(await screen.findByText("저장함")).toBeInTheDocument();
    expect(db.participants).toHaveLength(1);
    expect(db.participants[0].color).toBe(hostColor);
  });

  test("the host on another device keeps their color too", async () => {
    const user = userEvent.setup();
    await hostCreatesRoom(user);
    const hostColor = db.participants[0].color;

    switchDevice(host);
    await openRoom();
    await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
    expect(screen.getByText("민수의 시간")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "저장하기" }));
    expect(await screen.findByText("저장함")).toBeInTheDocument();
    expect(db.participants[0].color).toBe(hostColor);
  });

  test("a friend coming back later continues their own entry", async () => {
    const user = userEvent.setup();
    await hostCreatesRoom(user);

    switchDevice({ status: "signedOut" });
    await openRoom();
    const dialog = await screen.findByRole("dialog", { name: "이름이 뭐임?" });
    await user.type(within(dialog).getByLabelText("내 이름"), "지은");
    await user.click(within(dialog).getByRole("button", { name: "들어가기" }));
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 20:00" }));
    await user.click(screen.getByRole("button", { name: "저장하기" }));
    await screen.findByText("저장함");
    const color = db.participants.find((p) => p.name === "지은")!.color;

    // 같은 폰으로 다음 날 다시 들어온다. 모달 없이 이어서 고친다.
    cleanup();
    await openRoom();
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
    expect(screen.getByRole("button", { name: "12/19 20:00" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "12/19 20:30" }));
    await user.click(screen.getByRole("button", { name: "저장하기" }));
    await screen.findByText("저장함");
    const again = db.participants.filter((p) => p.name === "지은");
    expect(again).toHaveLength(1);
    expect(again[0].slots).toEqual({ "2026-12-19": [20, 21] });
    expect(again[0].color).toBe(color);
  });

  test("while a friend paints, another friend's save shows up without wiping the draft", async () => {
    const user = userEvent.setup();
    await hostCreatesRoom(user);

    switchDevice({ status: "signedOut" });
    await openRoom();
    const dialog = await screen.findByRole("dialog", { name: "이름이 뭐임?" });
    await user.type(within(dialog).getByLabelText("내 이름"), "지은");
    await user.click(within(dialog).getByRole("button", { name: "들어가기" }));
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 20:00" }));

    // 그사이 다른 친구가 저장한다.
    await act(async () => {
      const { saveParticipant } = await import("@/lib/repo");
      await saveParticipant("K7M2QX", "철수", { "2026-12-19": [20] }, PAINT_COLORS[5]);
    });
    expect(screen.getByRole("tab", { name: "결과 2명" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "12/19 20:00" })).toHaveAttribute("aria-pressed", "true");
  });

  test("'저장함' goes away once I change something again without saving", async () => {
    const user = userEvent.setup();
    await hostCreatesRoom(user);
    switchDevice({ status: "signedOut" });
    await openRoom();
    const dialog = await screen.findByRole("dialog", { name: "이름이 뭐임?" });
    await user.type(within(dialog).getByLabelText("내 이름"), "지은");
    await user.click(within(dialog).getByRole("button", { name: "들어가기" }));
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 20:00" }));
    await user.click(screen.getByRole("button", { name: "저장하기" }));
    expect(await screen.findByText("저장함")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "내 시간 칠하기" }));
    await user.click(screen.getByRole("button", { name: "12/19 20:30" }));
    await user.click(screen.getByRole("tab", { name: /결과/ }));
    expect(screen.queryByText("저장함")).toBeNull();
  });
});
