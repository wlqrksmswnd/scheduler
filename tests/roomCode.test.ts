import { describe, expect, test } from "vitest";
import { ROOM_CODE_ALPHABET, generateRoomCode, isRoomCode, normalizeRoomCode } from "@/lib/roomCode";

describe("room codes", () => {
  test("alphabet leaves out look-alike characters", () => {
    expect(ROOM_CODE_ALPHABET).toBe("23456789ABCDEFGHJKMNPQRSTUVWXYZ");
  });

  test("generateRoomCode makes 6 characters from the alphabet", () => {
    for (let i = 0; i < 200; i++) {
      expect(generateRoomCode()).toMatch(/^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/);
    }
  });

  test.each([
    [" k7m2-qx ", "K7M2QX"],
    ["k7 m2 qx", "K7M2QX"],
    ["https://x.vercel.app/r/k7m2qx", "K7M2QX"],
    ["https://x.vercel.app/r/k7m2qx?created=1", "K7M2QX"],
    ["https://x.vercel.app/r/k7m2qx/settings", "K7M2QX"],
    ["https://x.vercel.app/r/k7m2qx#top", "K7M2QX"],
  ])("normalizeRoomCode(%j) → %s", (input, out) => {
    expect(normalizeRoomCode(input)).toBe(out);
  });

  test.each([
    ["K7M2QX", true],
    ["K7M2Q", false],
    ["K7M2Q0", false],
    ["k7m2qx", false],
    ["K7M2QXX", false],
  ])("isRoomCode(%s) → %s", (input, out) => {
    expect(isRoomCode(input)).toBe(out);
  });
});
