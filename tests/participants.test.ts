import { describe, expect, test } from "vitest";
import { applyChange, countedParticipants, hasRecorded, isValidName, normalizeName } from "@/lib/participants";
import type { Participant } from "@/lib/types";

const p = (id: string, roomId = "r1", name = id): Participant => ({ id, roomId, name, slots: {}, updatedAt: "", color: null });

describe("names", () => {
  test("normalizeName trims and collapses spaces", () => {
    expect(normalizeName("  민수  ")).toBe("민수");
    expect(normalizeName("김  민수")).toBe("김 민수");
  });
  test("isValidName rejects blank and too long", () => {
    expect(isValidName("   ")).toBe(false);
    expect(isValidName("가".repeat(21))).toBe(false);
    expect(isValidName(" " + "가".repeat(20) + " ")).toBe(true);
  });
});

describe("applyChange", () => {
  test("appends new participant", () => {
    expect(applyChange([p("a")], { type: "upsert", participant: p("b") }, "r1").map((x) => x.id)).toEqual(["a", "b"]);
  });
  test("replaces existing participant in place", () => {
    const out = applyChange([p("a"), p("b")], { type: "upsert", participant: { ...p("a"), name: "새이름" } }, "r1");
    expect(out.map((x) => x.name)).toEqual(["새이름", "b"]);
  });
  test("ignores upserts from other rooms", () => {
    expect(applyChange([p("a")], { type: "upsert", participant: p("x", "r2") }, "r1")).toEqual([p("a")]);
  });
  test("removes deleted participant", () => {
    expect(applyChange([p("a"), p("b")], { type: "delete", id: "a" }, "r1").map((x) => x.id)).toEqual(["b"]);
  });
  test("ignores deletes of unknown ids", () => {
    expect(applyChange([p("a")], { type: "delete", id: "zzz" }, "r1")).toEqual([p("a")]);
  });
});

describe("who counts toward 결과 n명", () => {
  const withSlots = (id: string, slots: Participant["slots"]) => ({ ...p(id), slots });

  test("hasRecorded needs at least one painted slot", () => {
    expect(hasRecorded(p("a"))).toBe(false);
    expect(hasRecorded(withSlots("a", { "2026-12-19": [] }))).toBe(false);
    expect(hasRecorded(withSlots("a", { "2026-12-19": [3] }))).toBe(true);
  });

  test("the host (first one in) always counts, others once they paint", () => {
    const host = p("host");
    const painted = withSlots("b", { "2026-12-19": [3] });
    const empty = withSlots("c", { "2026-12-19": [] });
    expect(countedParticipants([host, painted, empty]).map((x) => x.id)).toEqual(["host", "b"]);
  });

  test("empty room", () => {
    expect(countedParticipants([])).toEqual([]);
  });
});
