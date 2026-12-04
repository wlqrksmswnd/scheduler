import { expect, test } from "vitest";
import { heatColumns } from "@/lib/heat";
import { SLOT_COUNT } from "@/lib/slots";
import type { Participant } from "@/lib/types";

const p = (name: string, slots: Participant["slots"]): Participant => ({
  id: name,
  roomId: "r1",
  name,
  slots,
  updatedAt: "",
  color: null,
});
const today = "2026-12-03";

test("counts overlapping people per slot", () => {
  const cols = heatColumns([p("a", { "2026-12-19": [0, 1] }), p("b", { "2026-12-19": [1] })], today);
  expect(cols).toHaveLength(1);
  expect(cols[0].date).toBe("2026-12-19");
  expect(cols[0].counts).toHaveLength(SLOT_COUNT);
  expect(cols[0].counts[0]).toBe(1);
  expect(cols[0].counts[1]).toBe(2);
  expect(cols[0].counts.slice(2).every((n) => n === 0)).toBe(true);
});

test("past dates are left out", () => {
  expect(heatColumns([p("a", { "2026-12-01": [0] })], today)).toEqual([]);
});

test("unpainted dates are absent and columns are sorted", () => {
  const cols = heatColumns(
    [p("a", { "2026-12-20": [3], "2026-12-05": [], "2026-12-04": [2] }), p("b", { "2026-12-10": [5] })],
    today,
  );
  expect(cols.map((c) => c.date)).toEqual(["2026-12-04", "2026-12-10", "2026-12-20"]);
});

test("a slot only one person painted remembers who", () => {
  const cols = heatColumns([p("a", { "2026-12-19": [0, 1] }), p("b", { "2026-12-19": [1, 2] })], today);
  expect(cols[0].only[0]).toBe("a");
  expect(cols[0].only[1]).toBeNull();
  expect(cols[0].only[2]).toBe("b");
  expect(cols[0].only[3]).toBeNull();
});
