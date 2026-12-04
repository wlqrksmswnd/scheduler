import { describe, expect, test } from "vitest";
import {
  DURATION_OPTIONS,
  addDays,
  addMonths,
  durationLabel,
  isScheduleOver,
  lastPaintedDate,
  maxSelectableDate,
  normalizeSlots,
  rangeLabel,
  slotStartLabel,
  todayKST,
  weekdayKo,
} from "@/lib/slots";

describe("dates", () => {
  test("todayKST rolls over at KST midnight", () => {
    expect(todayKST(new Date("2026-12-03T15:30:00Z"))).toBe("2026-12-04");
    expect(todayKST(new Date("2026-12-03T14:59:00Z"))).toBe("2026-12-03");
  });
  test("addDays crosses month and year", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
  test("addMonths clamps to month end", () => {
    expect(addMonths("2026-12-31", 2)).toBe("2027-02-28");
  });
  test("maxSelectableDate is two months ahead", () => {
    expect(maxSelectableDate("2026-12-03")).toBe("2027-02-03");
  });
  test("weekdayKo", () => {
    expect(weekdayKo("2026-12-19")).toBe("토");
  });
});

describe("slot labels", () => {
  test("slotStartLabel", () => {
    expect(slotStartLabel(0)).toBe("10:00");
    expect(slotStartLabel(28)).toBe("00:00");
    expect(slotStartLabel(32)).toBe("02:00");
  });
  test("rangeLabel keeps after-midnight on the same evening", () => {
    expect(rangeLabel("2026-12-18", 22, 32)).toBe("12/18 (금) 21:00~02:00");
  });
  test("durationLabel", () => {
    expect(durationLabel(90)).toBe("1시간 30분");
    expect(durationLabel(180)).toBe("3시간");
    expect(durationLabel(30)).toBe("30분");
  });
  test("DURATION_OPTIONS spans 30..720 by 30", () => {
    expect(DURATION_OPTIONS[0]).toBe(30);
    expect(DURATION_OPTIONS.at(-1)).toBe(720);
    expect(DURATION_OPTIONS).toHaveLength(24);
  });
});

describe("normalizeSlots", () => {
  test("drops out-of-range dates and indices, dedupes and sorts", () => {
    expect(
      normalizeSlots(
        { "2026-12-02": [1], "2026-12-05": [3, 1, 1, 40, -1, 2.5], "2026-12-06": [], bad: [1] },
        "2026-12-03",
      ),
    ).toEqual({ "2026-12-05": [1, 3] });
  });
  test("drops dates beyond two months", () => {
    expect(normalizeSlots({ "2027-02-04": [0] }, "2026-12-03")).toEqual({});
  });
  test("non-object input becomes empty", () => {
    expect(normalizeSlots(null, "2026-12-03")).toEqual({});
  });
});

describe("schedule over", () => {
  test("the last date anyone painted", () => {
    expect(lastPaintedDate([{ "2026-12-19": [0] }, { "2026-12-24": [3], "2026-12-30": [] }, {}])).toBe("2026-12-24");
    expect(lastPaintedDate([{}, { "2026-12-19": [] }])).toBeNull();
    expect(lastPaintedDate([])).toBeNull();
  });

  test("over once every painted date is before today", () => {
    expect(isScheduleOver("2026-12-02", "2026-12-03")).toBe(true);
    expect(isScheduleOver("2026-12-03", "2026-12-03")).toBe(false);
    expect(isScheduleOver(null, "2026-12-03")).toBe(false);
  });
});
