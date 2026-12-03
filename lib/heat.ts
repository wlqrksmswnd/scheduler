import { SLOT_COUNT } from "./slots";
import type { DateStr, Participant } from "./types";

export type HeatColumn = { date: DateStr; counts: number[] };

/** 날짜마다 칸별로 몇 명이 칠했는지. 오늘 이후에 누가 칠한 날짜만, 날짜순으로. */
export function heatColumns(participants: Pick<Participant, "slots">[], today: DateStr): HeatColumn[] {
  const byDate = new Map<DateStr, number[]>();
  for (const p of participants) {
    for (const [date, idx] of Object.entries(p.slots)) {
      if (date < today || idx.length === 0) continue;
      let counts = byDate.get(date);
      if (!counts) byDate.set(date, (counts = new Array(SLOT_COUNT).fill(0)));
      for (const s of new Set(idx)) if (s >= 0 && s < SLOT_COUNT) counts[s]++;
    }
  }
  return [...byDate.entries()]
    .filter(([, counts]) => counts.some((n) => n > 0))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([date, counts]) => ({ date, counts }));
}
