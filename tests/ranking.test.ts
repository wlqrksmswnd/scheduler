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
