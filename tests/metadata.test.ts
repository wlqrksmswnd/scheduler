import { describe, expect, test } from "vitest";
import { buildRoomMetadata } from "@/lib/roomMetadata";
import type { Room } from "@/lib/types";

const room = (description: string | null): Room => ({
  id: "abc",
  title: "연말 송년회",
  description,
  durationMinutes: null,
  createdAt: "",
  ownerId: "u1",
});

describe("buildRoomMetadata", () => {
  test("with description", () => {
    const m = buildRoomMetadata(room("고기 먹자"));
    expect(m.title).toBe("📅 연말 송년회");
    expect(m.description).toBe("고기 먹자 · 가능한 시간을 골라줘");
    expect(m.openGraph).toMatchObject({
      title: "📅 연말 송년회",
      description: "고기 먹자 · 가능한 시간을 골라줘",
      images: ["/og.png"],
    });
  });
  test("without description", () => {
    const m = buildRoomMetadata(room(null));
    expect(m.description).toBe("가능한 시간을 골라줘");
    expect(m.openGraph).toMatchObject({ description: "가능한 시간을 골라줘" });
  });
});
