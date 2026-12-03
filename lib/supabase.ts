import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

let anonClient: SupabaseClient | null = null;

/**
 * 브라우저와 서버에서 함께 쓰는 클라이언트. 브라우저에서는 방장 로그인 세션을 localStorage에 두고,
 * 서버에서는 세션 없이 anon으로만 읽는다.
 */
export function getSupabase(): SupabaseClient {
  if (!anonClient) {
    if (!url || !anonKey) throw new Error("Supabase 환경변수(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)가 없음.");
    const inBrowser = typeof window !== "undefined";
    anonClient = createClient(url, anonKey, {
      auth: { persistSession: inBrowser, autoRefreshToken: inBrowser, detectSessionInUrl: false },
    });
  }
  return anonClient;
}

/** 서버 전용. Cron 작업에서만 쓴다. */
export function createServiceClient(): SupabaseClient {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!url || !serviceKey) throw new Error("Supabase 서비스 키 환경변수가 없음.");
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}
