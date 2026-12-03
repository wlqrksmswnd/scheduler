import { createServiceClient } from "@/lib/supabase";

/** 만든 지 이 일수가 지난 방은 지운다. 늦게 들어온 친구도 2개월 뒤까지 고를 수 있어 넉넉히 잡았다. */
const ROOM_TTL_DAYS = 120;

// Vercel Cron이 하루 한 번 호출한다. Supabase 무료 DB 일시정지를 막고 오래된 방을 정리한다.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const supabase = createServiceClient();

  const ping = await supabase.from("rooms").select("id").limit(1);
  if (ping.error) return Response.json({ ok: false, error: ping.error.message }, { status: 500 });

  const cutoff = new Date(Date.now() - ROOM_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const removed = await supabase.from("rooms").delete().lt("created_at", cutoff).select("id");
  if (removed.error) return Response.json({ ok: false, error: removed.error.message }, { status: 500 });

  return Response.json({ ok: true, deleted: removed.data?.length ?? 0 });
}
