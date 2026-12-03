import { nanoid } from "nanoid";
import { normalizeName } from "./participants";
import { normalizeSlots, todayKST } from "./slots";
import { getSupabase } from "./supabase";
import type { Participant, ParticipantChange, Room, Slots } from "./types";

type RoomRow = {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number | null;
  created_at: string;
};

type ParticipantRow = {
  id: string;
  room_id: string;
  name: string;
  slots: unknown;
  updated_at: string;
};

const toRoom = (r: RoomRow): Room => ({
  id: r.id,
  title: r.title,
  description: r.description,
  durationMinutes: r.duration_minutes,
  createdAt: r.created_at,
});

// 저장된 슬롯은 그대로 읽는다. 지난 날짜는 화면 쪽(normalizeSlots, rankCandidates)에서 거른다.
const toParticipant = (r: ParticipantRow): Participant => ({
  id: r.id,
  roomId: r.room_id,
  name: r.name,
  slots: (r.slots && typeof r.slots === "object" ? r.slots : {}) as Slots,
  updatedAt: r.updated_at,
});

export async function createRoom(
  input: { title: string; description: string | null; durationMinutes: number | null },
  host: { name: string; slots: Slots },
): Promise<{ room: Room; host: Participant }> {
  const { data, error } = await getSupabase()
    .from("rooms")
    .insert({
      id: nanoid(10),
      title: input.title.trim(),
      description: input.description?.trim() || null,
      duration_minutes: input.durationMinutes,
    })
    .select()
    .single();
  if (error) throw error;
  const room = toRoom(data as RoomRow);
  const hostParticipant = await saveParticipant(room.id, host.name, host.slots);
  return { room, host: hostParticipant };
}

export async function getRoom(id: string): Promise<Room | null> {
  const { data, error } = await getSupabase().from("rooms").select().eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toRoom(data as RoomRow) : null;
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

export async function saveParticipant(roomId: string, name: string, slots: Slots): Promise<Participant> {
  const { data, error } = await getSupabase()
    .from("participants")
    .upsert(
      {
        room_id: roomId,
        name: normalizeName(name),
        slots: normalizeSlots(slots, todayKST(new Date())),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "room_id,name" },
    )
    .select()
    .single();
  if (error) throw error;
  return toParticipant(data as ParticipantRow);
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
