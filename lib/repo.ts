import { AuthFailure } from "./auth";
import { isPaintColor } from "./paintColors";
import { normalizeName } from "./participants";
import { generateRoomCode, isRoomCode, normalizeRoomCode } from "./roomCode";
import { topCandidateEnd } from "./scheduleOver";
import { normalizeSlots, todayKST } from "./slots";
import { getSupabase } from "./supabase";
import type { MyRoom, Participant, ParticipantChange, Room, RoomInfo, Slots } from "./types";

type RoomRow = {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number | null;
  created_at: string;
  owner_id: string;
};

type ParticipantRow = {
  id: string;
  room_id: string;
  name: string;
  slots: unknown;
  updated_at: string;
  color?: string | null;
};

const toRoom = (r: RoomRow): Room => ({
  id: r.id,
  title: r.title,
  description: r.description,
  durationMinutes: r.duration_minutes,
  createdAt: r.created_at,
  ownerId: r.owner_id,
});

const CREATE_ATTEMPTS = 5;

const roomInfoRow = (input: RoomInfo) => ({
  title: input.title.trim(),
  description: input.description?.trim() || null,
  duration_minutes: input.durationMinutes,
});

async function currentUserId(): Promise<string | null> {
  const { data } = await getSupabase().auth.getSession();
  return data.session?.user.id ?? null;
}

// 저장된 슬롯은 그대로 읽는다. 지난 날짜는 화면 쪽(normalizeSlots, rankCandidates)에서 거른다.
const toParticipant = (r: ParticipantRow): Participant => ({
  id: r.id,
  roomId: r.room_id,
  name: r.name,
  slots: (r.slots && typeof r.slots === "object" ? r.slots : {}) as Slots,
  updatedAt: r.updated_at,
  color: isPaintColor(r.color) ? r.color : null,
});

/** 로그인한 방장만 만든다. 코드가 이미 있는 방과 겹치면 새 코드로 다시 시도한다. */
export async function createRoom(
  input: RoomInfo,
  host: { name: string; slots: Slots; color?: string },
): Promise<{ room: Room; host: Participant }> {
  const ownerId = await currentUserId();
  if (!ownerId) throw new AuthFailure("unknown");
  let room: Room | null = null;
  for (let attempt = 1; !room; attempt++) {
    const { data, error } = await getSupabase()
      .from("rooms")
      .insert({ id: generateRoomCode(), owner_id: ownerId, ...roomInfoRow(input) })
      .select()
      .single();
    if (!error) room = toRoom(data as RoomRow);
    else if (error.code !== "23505" || attempt >= CREATE_ATTEMPTS) throw error;
  }
  const hostParticipant = await saveParticipant(room.id, host.name, host.slots, host.color);
  return { room, host: hostParticipant };
}

/** 손으로 친 코드도 받는다. 코드 모양이 아니면 조회하지 않고 null이다. */
export async function getRoom(code: string): Promise<Room | null> {
  const id = normalizeRoomCode(code);
  if (!isRoomCode(id)) return null;
  const { data, error } = await getSupabase().from("rooms").select().eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toRoom(data as RoomRow) : null;
}

/** 방장만 된다. RLS가 막으면 행이 안 돌아오므로 실패로 본다. */
export async function updateRoom(id: string, input: RoomInfo): Promise<Room> {
  const { data, error } = await getSupabase()
    .from("rooms")
    .update(roomInfoRow(input))
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("방 정보를 고치지 못함");
  return toRoom(data as RoomRow);
}

/** 로그인한 사람이 만든 방, 최근 것부터. 일정이 끝났는지 보려고 칠한 시간도 같이 받아 1순위가 끝나는 시각을 구한다. */
export async function listMyRooms(): Promise<MyRoom[]> {
  const ownerId = await currentUserId();
  if (!ownerId) return [];
  const { data, error } = await getSupabase()
    .from("rooms")
    .select("*, participants(slots, created_at)")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  type Row = RoomRow & { participants?: { slots: unknown; created_at: string }[] };
  return (data as Row[]).map((r) => {
    // 방장이 맨 앞에 오도록 들어온 순서로 줄 세운다.
    const people = [...(r.participants ?? [])]
      .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0))
      .map((p, i) => ({
        name: String(i),
        slots: (p.slots && typeof p.slots === "object" ? p.slots : {}) as Slots,
      }));
    return { ...toRoom(r), scheduleEnd: topCandidateEnd(people, r.duration_minutes) };
  });
}

/** 방 해산. 방장만 된다. 참여자는 DB에서 같이 지워진다(cascade). RLS가 막으면 지운 행이 없으므로 실패로 본다. */
export async function deleteRoom(id: string): Promise<void> {
  const { data, error } = await getSupabase().from("rooms").delete().eq("id", id).select("id");
  if (error) throw error;
  if (!data || (data as unknown[]).length === 0) throw new Error("방을 지우지 못함");
}

export async function listParticipants(roomId: string): Promise<Participant[]> {
  const { data, error } = await getSupabase()
    .from("participants")
    .select()
    .eq("room_id", roomId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data as ParticipantRow[]).map(toParticipant);
}

export async function saveParticipant(
  roomId: string,
  name: string,
  slots: Slots,
  color?: string,
): Promise<Participant> {
  const row = {
    room_id: roomId,
    name: normalizeName(name),
    slots: normalizeSlots(slots, todayKST(new Date())),
    updated_at: new Date().toISOString(),
  };
  const upsert = (values: Record<string, unknown>) =>
    getSupabase().from("participants").upsert(values, { onConflict: "room_id,name" }).select().single();
  let { data, error } = await upsert(color ? { ...row, color } : row);
  // 마이그레이션 전이라 color 열이 없거나(0003) 새 색을 옛 제약이 막으면(0004) 색 없이라도 저장한다.
  if (error && color && isColorRejected(error)) ({ data, error } = await upsert(row));
  if (error) throw error;
  return toParticipant(data as ParticipantRow);
}

function isColorRejected(error: { code?: string; message?: string }): boolean {
  const message = error.message ?? "";
  if (error.code === "PGRST204") return true;
  if (error.code === "42703") return /color/.test(message);
  if (error.code === "23514") return /participants_color_check/.test(message);
  return false;
}

export async function deleteParticipant(id: string): Promise<void> {
  const { error } = await getSupabase().from("participants").delete().eq("id", id);
  if (error) throw error;
}

/**
 * 참여자 변경을 실시간으로 받는다. Realtime은 놓친 이벤트를 다시 보내주지 않으므로,
 * 구독이 (재)연결될 때마다 onReady를 불러 호출한 쪽이 목록을 새로 읽게 한다.
 */
export function subscribeParticipants(
  roomId: string,
  onChange: (c: ParticipantChange) => void,
  onReady?: () => void,
): () => void {
  const supabase = getSupabase();
  const upsert = (payload: { new: unknown }) =>
    onChange({ type: "upsert", participant: toParticipant(payload.new as ParticipantRow) });
  const channel = supabase
    .channel(`room-${roomId}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "participants", filter: `room_id=eq.${roomId}` }, upsert)
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "participants", filter: `room_id=eq.${roomId}` }, upsert)
    // DELETE 이벤트는 필터가 걸리지 않는다. 모르는 id는 applyChange가 무시한다.
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "participants" }, (payload) => {
      const id = (payload.old as { id?: string }).id;
      if (id) onChange({ type: "delete", id });
    })
    .subscribe((status) => {
      if (status === "SUBSCRIBED") onReady?.();
    });
  return () => {
    void supabase.removeChannel(channel);
  };
}
