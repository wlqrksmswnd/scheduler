import { beforeEach, describe, expect, test } from "vitest";
import { PAINT_COLORS, colorDistance, colorOf, contrastWithInk, forgetAllMe, loadMe, pickPaintColor, saveMe } from "@/lib/me";

beforeEach(() => localStorage.clear());

test("there are 20 distinct highlighter hexes, one per person in a full room", () => {
  expect(PAINT_COLORS).toHaveLength(20);
  expect(new Set(PAINT_COLORS).size).toBe(20);
  for (const c of PAINT_COLORS) expect(c).toMatch(/^#[0-9a-f]{6}$/);
});

test("the first six stay as they were, so colors already saved keep working", () => {
  expect(PAINT_COLORS.slice(0, 6)).toEqual(["#ffe14d", "#ffb35c", "#b8e46a", "#7fd8be", "#8ccbff", "#c6b0ff"]);
});

test("no two colors are too alike", () => {
  let closest = Infinity;
  for (let i = 0; i < PAINT_COLORS.length; i++)
    for (let j = i + 1; j < PAINT_COLORS.length; j++)
      closest = Math.min(closest, colorDistance(PAINT_COLORS[i], PAINT_COLORS[j]));
  expect(closest).toBeGreaterThanOrEqual(0.09);
});

test("ink stays readable on every color", () => {
  for (const c of PAINT_COLORS) expect(contrastWithInk(c), c).toBeGreaterThanOrEqual(4.5);
});

test("colorDistance is 0 for the same color and grows with difference", () => {
  expect(colorDistance("#ffe14d", "#ffe14d")).toBe(0);
  expect(colorDistance("#ffe14d", "#8ccbff")).toBeGreaterThan(colorDistance("#ffe14d", "#ffb35c"));
});

describe("pickPaintColor", () => {
  test("an empty room can get any color", () => {
    expect(PAINT_COLORS).toContain(pickPaintColor(() => 0));
    expect(PAINT_COLORS).toContain(pickPaintColor(() => 0.9999));
    expect(pickPaintColor(() => 0)).not.toBe(pickPaintColor(() => 0.9999));
  });

  test("never repeats a color while some are free", () => {
    const taken: string[] = [];
    for (let i = 0; i < 20; i++) {
      const c = pickPaintColor(Math.random, taken);
      expect(taken).not.toContain(c);
      taken.push(c);
    }
  });

  test("picks one of the colors farthest from those already in the room", () => {
    const taken = ["#ffe14d", "#b8e46a", "#ffb35c"];
    const nearestTaken = (c: string) => Math.min(...taken.map((t) => colorDistance(c, t)));
    const best = Math.max(...PAINT_COLORS.filter((c) => !taken.includes(c)).map(nearestTaken));
    for (const r of [0, 0.3, 0.6, 0.9999]) {
      expect(nearestTaken(pickPaintColor(() => r, taken))).toBeGreaterThanOrEqual(best * 0.85);
    }
  });

  test("a full room still gets a color", () => {
    expect(PAINT_COLORS).toContain(pickPaintColor(() => 0.5, [...PAINT_COLORS]));
  });
});

test("me is remembered per room", () => {
  saveMe("r1", { name: "지은", color: PAINT_COLORS[2] });
  expect(loadMe("r1")).toEqual({ name: "지은", color: PAINT_COLORS[2] });
  expect(loadMe("r2")).toBeNull();
});

test("broken or foreign stored values are ignored", () => {
  localStorage.setItem("scheduler:me:r1", "{nope");
  expect(loadMe("r1")).toBeNull();
  localStorage.setItem("scheduler:me:r1", JSON.stringify({ name: "", color: PAINT_COLORS[0] }));
  expect(loadMe("r1")).toBeNull();
  localStorage.setItem("scheduler:me:r1", JSON.stringify({ name: "지은", color: "red" }));
  expect(loadMe("r1")).toEqual({ name: "지은", color: PAINT_COLORS[0] });
});

test("colorOf uses the saved color, else a stable one from the id", () => {
  expect(colorOf({ id: "p1", color: PAINT_COLORS[2] })).toBe(PAINT_COLORS[2]);
  const a = colorOf({ id: "old-row", color: null });
  expect(PAINT_COLORS).toContain(a);
  expect(colorOf({ id: "old-row", color: null })).toBe(a);
});

test("migration 0004 allows exactly the palette", async () => {
  const { readFileSync } = await import("node:fs");
  const sql = readFileSync("supabase/migrations/0004_twenty_colors.sql", "utf8");
  const inSql = [...sql.matchAll(/'(#[0-9a-f]{6})'/g)].map((m) => m[1]);
  expect(inSql).toEqual([...PAINT_COLORS]);
});

describe("forgetAllMe", () => {
  test("forgets my name in every room and leaves other storage alone", () => {
    saveMe("AAAAAA", { name: "민수", color: PAINT_COLORS[0] });
    saveMe("BBBBBB", { name: "민수", color: PAINT_COLORS[1] });
    localStorage.setItem("something-else", "1");
    forgetAllMe();
    expect(loadMe("AAAAAA")).toBeNull();
    expect(loadMe("BBBBBB")).toBeNull();
    expect(localStorage.getItem("something-else")).toBe("1");
  });
});
