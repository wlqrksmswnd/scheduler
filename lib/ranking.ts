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

    const seen = new Set<string>();
    for (const set of new Set(avail.filter((m) => m !== 0))) {
      let s = 0;
      while (s < SLOT_COUNT) {
        if ((avail[s] & set) !== set) {
          s++;
          continue;
        }
        let e = s;
        let mask = avail[s];
        while (e < SLOT_COUNT && (avail[e] & set) === set) {
          mask &= avail[e];
          e++;
        }
        const key = `${s}-${e}`;
        if (e - s >= minLen && !seen.has(key)) {
          seen.add(key);
          raws.push({ date, start: s, end: e, mask });
        }
        s = e;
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
