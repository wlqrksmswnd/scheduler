import type { Participant, ParticipantChange } from "./types";

export const NAME_MAX = 20;

export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function isValidName(raw: string): boolean {
  const name = normalizeName(raw);
  return name.length >= 1 && name.length <= NAME_MAX;
}

export function applyChange(list: Participant[], change: ParticipantChange, roomId: string): Participant[] {
  if (change.type === "delete") {
    return list.some((p) => p.id === change.id) ? list.filter((p) => p.id !== change.id) : list;
  }
  const next = change.participant;
  if (next.roomId !== roomId) return list;
  const i = list.findIndex((p) => p.id === next.id);
  if (i === -1) return [...list, next];
  const copy = list.slice();
  copy[i] = next;
  return copy;
}

/** 시간을 하나라도 칠했는가 */
export function hasRecorded(p: Pick<Participant, "slots">): boolean {
  return Object.values(p.slots).some((slots) => slots.length > 0);
}

/**
 * "결과 n명"에 세는 사람. 방장은 방을 만들며 맨 먼저 들어가므로 목록의 첫 사람이고, 바로 센다.
 * 나머지는 시간을 하나라도 칠해야 센다. 목록은 들어온 순서(created_at)다.
 */
export function countedParticipants<T extends Pick<Participant, "slots">>(list: T[]): T[] {
  return list.filter((p, i) => i === 0 || hasRecorded(p));
}
