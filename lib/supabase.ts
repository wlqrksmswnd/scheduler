import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

let anonClient: SupabaseClient | null = null;

/** 브라우저와 서버에서 함께 쓰는 anon 클라이언트 */
export function getSupabase(): SupabaseClient {
  if (!anonClient) {
    if (!url || !anonKey) throw new Error("Supabase 환경변수(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)가 없어요.");
    anonClient = createClient(url, anonKey, { auth: { persistSession: false } });
  }
  return anonClient;
}

/** 서버 전용. Cron 작업에서만 쓴다. */
export function createServiceClient(): SupabaseClient {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!url || !serviceKey) throw new Error("Supabase 서비스 키 환경변수가 없어요.");
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}
