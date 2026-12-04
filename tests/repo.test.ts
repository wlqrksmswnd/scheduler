import { beforeEach, describe, expect, test, vi } from "vitest";

type Call = { method: string; args: unknown[] };
type Query = { table: string; calls: Call[] };
type Result = { data: unknown; error: unknown };

const state = vi.hoisted(() => ({
  queries: [] as { table: string; calls: { method: string; args: unknown[] }[] }[],
  respond: ((): { data: unknown; error: unknown } => ({ data: null, error: null })) as (q: {
    table: string;
    calls: { method: string; args: unknown[] }[];
  }) => { data: unknown; error: unknown },
  session: null as null | { user: { id: string } },
}));

function makeBuilder(q: Query) {
  const builder: Record<string, unknown> = {};
  for (const m of ["insert", "select", "eq", "order", "update", "upsert", "delete"]) {
    builder[m] = (...args: unknown[]) => {
      q.calls.push({ method: m, args });
      return builder;
    };
  }
  const finish = (m: string) => () => {
    q.calls.push({ method: m, args: [] });
    return Promise.resolve(state.respond(q));
  };
  builder.single = finish("single");
  builder.maybeSingle = finish("maybeSingle");
  builder.then = (ok: (r: Result) => unknown, bad: (e: unknown) => unknown) =>
    Promise.resolve(state.respond(q)).then(ok, bad);
  return builder;
}

const from = vi.fn((table: string) => {
  const q: Query = { table, calls: [] };
  state.queries.push(q);
  return makeBuilder(q);
});

vi.mock("@/lib/supabase", () => ({
  getSupabase: () => ({
    from,
    auth: { getSession: async () => ({ data: { session: state.session }, error: null }) },
  }),
}));

import { createRoom, deleteRoom, getRoom, listMyRooms, saveParticipant, updateRoom } from "@/lib/repo";
import { AuthFailure } from "@/lib/auth";

const roomRow = (id = "K7M2QX") => ({
  id,
  title: "연말",
  description: null,
  duration_minutes: null,
  created_at: "2026-12-03T00:00:00Z",
  owner_id: "u1",
});
const participantRow = {
  id: "p1",
  room_id: "K7M2QX",
  name: "민수",
  slots: {},
  updated_at: "2026-12-03T00:00:00Z",
};

const inserts = () => state.queries.filter((q) => q.table === "rooms" && q.calls.some((c) => c.method === "insert"));
const insertedRow = (q: Query) => q.calls.find((c) => c.method === "insert")!.args[0] as Record<string, unknown>;

beforeEach(() => {
  state.queries = [];
  state.session = { user: { id: "u1" } };
  from.mockClear();
});

describe("createRoom", () => {
  const input = { title: "연말", description: null, durationMinutes: null };
  const host = { name: "민수", slots: {} };

  test("retries on 23505 with a new code", async () => {
    let n = 0;
    state.respond = (q) => {
      if (q.table === "participants") return { data: participantRow, error: null };
      n++;
      return n === 1 ? { data: null, error: { code: "23505" } } : { data: roomRow(), error: null };
    };
    const { room } = await createRoom(input, host);
    expect(room.ownerId).toBe("u1");
    const rows = inserts().map(insertedRow);
    expect(rows).toHaveLength(2);
    for (const r of rows) {
      expect(r.id).toMatch(/^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/);
      expect(r.owner_id).toBe("u1");
    }
    expect(rows[0].id).not.toBe(rows[1].id);
  });

  test("gives up after 5 conflicts", async () => {
    state.respond = () => ({ data: null, error: { code: "23505" } });
    await expect(createRoom(input, host)).rejects.toBeTruthy();
    expect(inserts()).toHaveLength(5);
  });

  test("other insert errors are not retried", async () => {
    state.respond = () => ({ data: null, error: { code: "42501" } });
    await expect(createRoom(input, host)).rejects.toBeTruthy();
    expect(inserts()).toHaveLength(1);
  });

  test("without session rejects with AuthFailure", async () => {
    state.session = null;
    await expect(createRoom(input, host)).rejects.toBeInstanceOf(AuthFailure);
    expect(from).not.toHaveBeenCalled();
  });
});

describe("getRoom", () => {
  test("normalizes the code before querying", async () => {
    state.respond = () => ({ data: roomRow(), error: null });
    const room = await getRoom("k7m2qx");
    expect(room?.id).toBe("K7M2QX");
    expect(state.queries[0].calls).toContainEqual({ method: "eq", args: ["id", "K7M2QX"] });
  });

  test("invalid code returns null without querying", async () => {
    expect(await getRoom("nope")).toBeNull();
    expect(from).not.toHaveBeenCalled();
  });
});

describe("updateRoom", () => {
  test("rejects when no row comes back", async () => {
    state.respond = () => ({ data: null, error: null });
    await expect(
      updateRoom("K7M2QX", { title: "새 제목", description: null, durationMinutes: 180 }),
    ).rejects.toBeTruthy();
  });

  test("updates only the room info columns", async () => {
    state.respond = () => ({ data: { ...roomRow(), title: "새 제목" }, error: null });
    const room = await updateRoom("K7M2QX", { title: " 새 제목 ", description: " ", durationMinutes: 180 });
    expect(room.title).toBe("새 제목");
    const upd = state.queries[0].calls.find((c) => c.method === "update")!.args[0];
    expect(upd).toEqual({ title: "새 제목", description: null, duration_minutes: 180 });
    expect(state.queries[0].calls).toContainEqual({ method: "eq", args: ["id", "K7M2QX"] });
  });
});

describe("listMyRooms", () => {
  test("filters by owner and orders newest first", async () => {
    state.respond = () => ({ data: [roomRow("AAAAAA"), roomRow("BBBBBB")], error: null });
    const rooms = await listMyRooms();
    expect(rooms.map((r) => r.id)).toEqual(["AAAAAA", "BBBBBB"]);
    const calls = state.queries[0].calls;
    expect(calls).toContainEqual({ method: "eq", args: ["owner_id", "u1"] });
    expect(calls).toContainEqual({ method: "order", args: ["created_at", { ascending: false }] });
  });

  test("brings when each room's top candidate ends", async () => {
    state.respond = () => ({
      data: [
        {
          ...roomRow("AAAAAA"),
          participants: [
            { slots: { "2026-12-19": [1, 2] }, created_at: "2026-12-03T00:00:02Z" },
            { slots: { "2026-12-19": [0, 1] }, created_at: "2026-12-03T00:00:01Z" },
          ],
        },
        { ...roomRow("BBBBBB"), participants: [] },
      ],
      error: null,
    });
    const rooms = await listMyRooms();
    // 둘 다 되는 12/19 10:30~11:00이 1순위
    expect(rooms.map((r) => r.scheduleEnd)).toEqual([Date.UTC(2026, 11, 19, 2), null]);
    expect(state.queries[0].calls).toContainEqual({ method: "select", args: ["*, participants(slots, created_at)"] });
  });

  test("signed out returns an empty list", async () => {
    state.session = null;
    expect(await listMyRooms()).toEqual([]);
    expect(from).not.toHaveBeenCalled();
  });
});

describe("participant color", () => {
  const upserted = () => state.queries[0].calls.find((c) => c.method === "upsert")!.args[0] as Record<string, unknown>;

  test("saves my color and reads it back", async () => {
    state.respond = () => ({ data: { ...participantRow, color: "#8ccbff" }, error: null });
    const saved = await saveParticipant("K7M2QX", "민수", {}, "#8ccbff");
    expect(upserted().color).toBe("#8ccbff");
    expect(saved.color).toBe("#8ccbff");
  });

  test("rows without a color read as null", async () => {
    state.respond = () => ({ data: participantRow, error: null });
    expect((await saveParticipant("K7M2QX", "민수", {})).color).toBeNull();
  });

  test("before migration 0003 it saves without the color", async () => {
    let n = 0;
    state.respond = () =>
      n++ === 0
        ? { data: null, error: { code: "PGRST204", message: "Could not find the 'color' column of 'participants' in the schema cache" } }
        : { data: participantRow, error: null };
    const saved = await saveParticipant("K7M2QX", "민수", {}, "#8ccbff");
    expect(saved.name).toBe("민수");
    const second = state.queries[1].calls.find((c) => c.method === "upsert")!.args[0] as Record<string, unknown>;
    expect(second).not.toHaveProperty("color");
  });

  test("before migration 0004 a new color is refused by the old check, so it saves without the color", async () => {
    let n = 0;
    state.respond = () =>
      n++ === 0
        ? { data: null, error: { code: "23514", message: 'new row for relation "participants" violates check constraint "participants_color_check"' } }
        : { data: participantRow, error: null };
    const saved = await saveParticipant("K7M2QX", "민수", {}, "#ff63ce");
    expect(saved.name).toBe("민수");
    const second = state.queries[1].calls.find((c) => c.method === "upsert")!.args[0] as Record<string, unknown>;
    expect(second).not.toHaveProperty("color");
  });

  test("other check violations are not retried", async () => {
    state.respond = () => ({ data: null, error: { code: "23514", message: 'violates check constraint "participants_name_check"' } });
    await expect(saveParticipant("K7M2QX", "민수", {}, "#ff63ce")).rejects.toMatchObject({ code: "23514" });
    expect(state.queries).toHaveLength(1);
  });

  test("createRoom saves the host with their color", async () => {
    state.respond = (q) => ({ data: q.table === "rooms" ? roomRow() : { ...participantRow, color: "#ffb35c" }, error: null });
    const { host } = await createRoom(
      { title: "연말", description: null, durationMinutes: null },
      { name: "민수", slots: {}, color: "#ffb35c" },
    );
    const p = state.queries.find((q) => q.table === "participants")!;
    expect((p.calls.find((c) => c.method === "upsert")!.args[0] as Record<string, unknown>).color).toBe("#ffb35c");
    expect(host.color).toBe("#ffb35c");
  });
});

describe("deleteRoom", () => {
  test("deletes the room by id", async () => {
    state.respond = () => ({ data: [{ id: "K7M2QX" }], error: null });
    await deleteRoom("K7M2QX");
    const calls = state.queries[0].calls;
    expect(state.queries[0].table).toBe("rooms");
    expect(calls).toContainEqual({ method: "delete", args: [] });
    expect(calls).toContainEqual({ method: "eq", args: ["id", "K7M2QX"] });
  });

  test("rejects when nothing was deleted (not the owner)", async () => {
    state.respond = () => ({ data: [], error: null });
    await expect(deleteRoom("K7M2QX")).rejects.toBeTruthy();
  });

  test("rejects on a database error", async () => {
    state.respond = () => ({ data: null, error: { code: "42501", message: "denied" } });
    await expect(deleteRoom("K7M2QX")).rejects.toBeTruthy();
  });
});
