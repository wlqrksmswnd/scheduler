import { describe, expect, test } from "vitest";
import { paintBetween } from "@/lib/paint";

describe("paintBetween", () => {
  test("fills every slot between the last and current cell when painting", () => {
    expect([...paintBetween(new Set([1]), 4, 8, true)].sort((a, b) => a - b)).toEqual([1, 4, 5, 6, 7, 8]);
  });
  test("works upward and erases when not painting", () => {
    expect([...paintBetween(new Set([3, 4, 5, 6, 9]), 6, 4, false)].sort((a, b) => a - b)).toEqual([3, 9]);
  });
});
