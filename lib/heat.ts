import { SLOT_COUNT } from "./slots";
import type { DateStr, Participant } from "./types";

/** counts는 칸마다 칠한 사람 수, only는 한 사람만 칠한 칸이면 그 사람 id(아니면 null) */
export type HeatColumn = { date: DateStr; counts: number[]; only: (string | null)[] };

/** 날짜마다 칸별로 몇 명이 칠했는지. 오늘 이후에 누가 칠한 날짜만, 날짜순으로. */
export function heatColumns(participants: Pick<Participant, "id" | "slots">[], today: DateStr): HeatColumn[] {
  const byDate = new Map<DateStr, { counts: number[]; who: (string | null)[] }>();
  for (const p of participants) {
    for (const [date, idx] of Object.entries(p.slots)) {
      if (date < today || idx.length === 0) continue;
      let col = byDate.get(date);
      if (!col) byDate.set(date, (col = { counts: new Array(SLOT_COUNT).fill(0), who: new Array(SLOT_COUNT).fill(null) }));
      for (const s of new Set(idx)) {
        if (s < 0 || s >= SLOT_COUNT) continue;
        col.counts[s]++;
        col.who[s] = p.id;
      }
    }
  }
  return [...byDate.entries()]
    .filter(([, { counts }]) => counts.some((n) => n > 0))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([date, { counts, who }]) => ({ date, counts, only: who.map((id, i) => (counts[i] === 1 ? id : null)) }));
}
