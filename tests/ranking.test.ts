import { describe, expect, test } from "vitest";
import { rankCandidates } from "@/lib/ranking";

const today = "2026-12-03";
const d = "2026-12-19";
const r = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);

const threeFriends = [
  { name: "철수", slots: { [d]: r(8, 16) } },
  { name: "영희", slots: { [d]: r(8, 16) } },
  { name: "민수", slots: { [d]: r(8, 12) } },
];

describe("rankCandidates", () => {
  test("ranks full overlap first, then partial with missing names", () => {
    expect(rankCandidates(threeFriends, null, today)).toEqual([
      { date: d, start: 8, end: 12, available: ["철수", "영희", "민수"], missing: [] },
      { date: d, start: 8, end: 16, available: ["철수", "영희"], missing: ["민수"] },
    ]);
  });

  test("drops candidates shorter than duration", () => {
    expect(rankCandidates(threeFriends, 180, today)).toEqual([
      { date: d, start: 8, end: 16, available: ["철수", "영희"], missing: ["민수"] },
    ]);
  });

  test("returns empty when nothing meets duration", () => {
    expect(rankCandidates(threeFriends, 720, today)).toEqual([]);
  });

  test("counts participant with no slots as missing everywhere", () => {
    expect(
      rankCandidates([{ name: "철수", slots: { [d]: r(0, 4) } }, { name: "지은", slots: {} }], null, today),
    ).toEqual([{ date: d, start: 0, end: 4, available: ["철수"], missing: ["지은"] }]);
  });

  test("ignores past dates", () => {
    expect(rankCandidates([{ name: "철수", slots: { "2026-12-01": r(0, 4) } }], null, today)).toEqual([]);
  });

  test("sorts by count then date then start", () => {
    const later = "2026-12-20";
    const result = rankCandidates(
      [
        { name: "철수", slots: { [later]: r(0, 2), [d]: r(10, 12) } },
        { name: "영희", slots: { [later]: r(0, 2), [d]: r(10, 12) } },
        { name: "민수", slots: {} },
      ],
      null,
      today,
    );
    expect(result.map((c) => [c.date, c.start])).toEqual([
      [d, 10],
      [later, 0],
    ]);
  });

  test("after-midnight slots stay on the same evening", () => {
    expect(
      rankCandidates(
        [
          { name: "철수", slots: { [d]: r(22, 32) } },
          { name: "영희", slots: { [d]: r(22, 32) } },
        ],
        null,
        today,
      ),
    ).toEqual([{ date: d, start: 22, end: 32, available: ["철수", "영희"], missing: [] }]);
  });

  test("no candidates when there are no participants", () => {
    expect(rankCandidates([], null, today)).toEqual([]);
  });
});

describe("rankCandidates finds groups formed by overlapping slots", () => {
  const people = [
    { name: "A", slots: { [d]: r(0, 4) } },
    { name: "B", slots: { [d]: r(0, 4) } },
    { name: "C", slots: { [d]: r(0, 2) } },
    { name: "D", slots: { [d]: r(2, 4) } },
  ];

  test("finds A+B window without duration", () => {
    expect(rankCandidates(people, null, today)).toContainEqual({
      date: d,
      start: 0,
      end: 4,
      available: ["A", "B"],
      missing: ["C", "D"],
    });
  });

  test("finds A+B window when duration excludes three-person windows", () => {
    expect(rankCandidates(people, 120, today)).toEqual([
      { date: d, start: 0, end: 4, available: ["A", "B"], missing: ["C", "D"] },
    ]);
  });

  test("matches brute force on random inputs", () => {
    let seed = 42;
    const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    for (let round = 0; round < 200; round++) {
      const n = 1 + Math.floor(rand() * 5);
      const ps = Array.from({ length: n }, (_, i) => ({
        name: `p${i}`,
        slots: { [d]: r(0, 12).filter(() => rand() < 0.6) },
      }));
      const minLen = 1 + Math.floor(rand() * 3);
      // 기준: 모든 구간 [s,e)의 교집합 중, 같은 날짜에서 구간과 인원 모두 더 넓은 후보가 없는 것
      const masks = r(0, 32).map((s) => ps.reduce((m, p, i) => (p.slots[d].includes(s) ? m | (1 << i) : m), 0));
      const all: { s: number; e: number; m: number }[] = [];
      for (let s = 0; s < 32; s++) {
        let m = -1;
        for (let e = s + 1; e <= 32; e++) {
          m &= masks[e - 1];
          if (m === 0) break;
          if (e - s >= minLen) all.push({ s, e, m });
        }
      }
      const maximal = all.filter(
        (a) => !all.some((b) => b !== a && b.s <= a.s && a.e <= b.e && (b.m & a.m) === a.m),
      );
      const expected = maximal.map((x) => `${x.s}-${x.e}-${x.m}`).sort();
      const got = rankCandidates(ps, minLen * 30, today)
        .map((c) => `${c.start}-${c.end}-${c.available.reduce((m, nm) => m | (1 << Number(nm.slice(1))), 0)}`)
        .sort();
      expect(got).toEqual(expected);
    }
  });
});
