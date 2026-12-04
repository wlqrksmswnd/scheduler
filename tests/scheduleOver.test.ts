import { expect, test } from "vitest";
import { isScheduleOver, topCandidateEnd } from "@/lib/scheduleOver";

const p = (name: string, slots: Record<string, number[]>) => ({ name, slots });

test("the end of the top candidate, counting past dates too", () => {
  // 둘 다 되는 12/19 11:00~11:30이 1순위
  const people = [p("민수", { "2026-12-19": [0, 1, 2] }), p("지은", { "2026-12-19": [2, 3] })];
  expect(topCandidateEnd(people, null)).toBe(Date.UTC(2026, 11, 19, 2, 30));
});

test("more people beat an earlier date", () => {
  const people = [p("민수", { "2026-12-01": [0], "2026-12-20": [4] }), p("지은", { "2026-12-20": [4] })];
  expect(topCandidateEnd(people, null)).toBe(Date.UTC(2026, 11, 20, 3, 30));
});

test("friends who haven't painted don't change it; nobody painted means no end", () => {
  expect(topCandidateEnd([p("민수", {}), p("지은", {})], null)).toBeNull();
  expect(topCandidateEnd([], null)).toBeNull();
});

test("over once that moment has passed", () => {
  const end = Date.UTC(2026, 11, 19, 2);
  expect(isScheduleOver(end, end - 1)).toBe(false);
  expect(isScheduleOver(end, end)).toBe(true);
  expect(isScheduleOver(null, end)).toBe(false);
});
