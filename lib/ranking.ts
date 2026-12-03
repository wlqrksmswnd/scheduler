import { SLOT_COUNT } from "./slots";
import type { Candidate, DateStr, Participant } from "./types";

type Input = Pick<Participant, "name" | "slots">;

/**
 * 같이 되는 시간대 후보를 가능 인원 많은 순 → 날짜 → 시작 시각 순으로 돌려준다.
 * 인원(≤20)과 칸(32)이 작아 전수 계산한다.
 */
export function rankCandidates(
  participants: Input[],
  durationMinutes: number | null,
  today: DateStr,
): Candidate[] {
  const minLen = durationMinutes ? durationMinutes / 30 : 1;

  const dates = new Set<DateStr>();
  for (const p of participants) {
    for (const [date, idx] of Object.entries(p.slots)) {
      if (date >= today && idx.length > 0) dates.add(date);
    }
  }

  // 사람 인덱스 집합을 비트마스크로 다룬다 (n ≤ 20 가정이지만 31명까지 안전).
  type Raw = { date: DateStr; start: number; end: number; mask: number };
  const raws: Raw[] = [];

  for (const date of dates) {
    const avail: number[] = new Array(SLOT_COUNT).fill(0);
    participants.forEach((p, pi) => {
      for (const s of p.slots[date] ?? []) avail[s] |= 1 << pi;
    });

    // 시작 칸마다 끝을 늘려 가며 가능 인원의 교집합을 유지한다. 다음 칸에서 인원이 줄어들거나
    // 하루가 끝나는 지점의 구간만 후보로 둔다. 그 밖의 구간은 같은 인원으로 더 긴 구간에 포함된다.
    for (let s = 0; s < SLOT_COUNT; s++) {
      let mask = avail[s];
      for (let e = s + 1; mask !== 0; e++) {
        const next = e < SLOT_COUNT ? mask & avail[e] : 0;
        if (next !== mask && e - s >= minLen) raws.push({ date, start: s, end: e, mask });
        if (e >= SLOT_COUNT) break;
        mask = next;
      }
    }
  }

  const kept = raws.filter(
    (a) =>
      !raws.some(
        (b) =>
          b !== a &&
          b.date === a.date &&
          b.start <= a.start &&
          a.end <= b.end &&
          (b.mask & a.mask) === a.mask,
      ),
  );

  const count = (m: number) => participants.filter((_, i) => m & (1 << i)).length;
  kept.sort(
    (a, b) =>
      count(b.mask) - count(a.mask) ||
      (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) ||
      a.start - b.start,
  );

  return kept.map(({ date, start, end, mask }) => ({
    date,
    start,
    end,
    available: participants.filter((_, i) => mask & (1 << i)).map((p) => p.name),
    missing: participants.filter((_, i) => !(mask & (1 << i))).map((p) => p.name),
  }));
}
