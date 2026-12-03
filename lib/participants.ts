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
