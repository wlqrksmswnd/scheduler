// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from "vitest";
import { GET } from "@/app/api/keepalive/route";
import { createServiceClient } from "@/lib/supabase";

vi.mock("@/lib/supabase", () => ({ createServiceClient: vi.fn() }));

const limit = vi.fn();
const lt = vi.fn();
const from = vi.fn(() => ({
  select: () => ({ limit }),
  delete: () => ({ lt: (...args: unknown[]) => ({ select: () => lt(...args) }) }),
}));

beforeEach(() => {
  process.env.CRON_SECRET = "s3cret";
  vi.mocked(createServiceClient).mockReturnValue({ from } as never);
  from.mockClear();
  limit.mockReset().mockResolvedValue({ data: [{ id: "x" }], error: null });
  lt.mockReset().mockResolvedValue({ data: [{ id: "old1" }, { id: "old2" }], error: null });
});

const req = (auth?: string) =>
  new Request("http://localhost/api/keepalive", { headers: auth ? { authorization: auth } : {} });

describe("GET /api/keepalive", () => {
  test("rejects missing secret", async () => {
    const res = await GET(req());
    expect(res.status).toBe(401);
    expect(from).not.toHaveBeenCalled();
  });

  test("rejects wrong secret", async () => {
    const res = await GET(req("Bearer nope"));
    expect(res.status).toBe(401);
    expect(from).not.toHaveBeenCalled();
  });

  test("pings db and deletes rooms older than 120 days", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-03T00:00:00Z"));
    const res = await GET(req("Bearer s3cret"));
    vi.useRealTimers();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, deleted: 2 });
    expect(limit).toHaveBeenCalledWith(1);
    expect(lt).toHaveBeenCalledWith("created_at", "2026-08-05T00:00:00.000Z");
  });
});
