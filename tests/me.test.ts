import { beforeEach, expect, test } from "vitest";
import { PAINT_COLORS, loadMe, pickPaintColor, saveMe } from "@/lib/me";

beforeEach(() => localStorage.clear());

test("paint colors are distinct highlighter hexes", () => {
  expect(PAINT_COLORS.length).toBeGreaterThanOrEqual(6);
  expect(new Set(PAINT_COLORS).size).toBe(PAINT_COLORS.length);
  for (const c of PAINT_COLORS) expect(c).toMatch(/^#[0-9a-f]{6}$/);
});

test("pickPaintColor picks by the random number", () => {
  expect(pickPaintColor(() => 0)).toBe(PAINT_COLORS[0]);
  expect(pickPaintColor(() => 0.9999)).toBe(PAINT_COLORS[PAINT_COLORS.length - 1]);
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
