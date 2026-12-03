import type { User } from "@supabase/supabase-js";
import { emailToUsername, isValidUsername, normalizeUsername, usernameToEmail } from "./account";
import { normalizeName } from "./participants";
import { getSupabase } from "./supabase";
import type { Account } from "./types";

export type AuthFailureCode = "taken" | "badCredentials" | "unknown";

export class AuthFailure extends Error {
  constructor(public code: AuthFailureCode) {
    super(code);
    this.name = "AuthFailure";
  }
}

export function toAccount(user: Pick<User, "id" | "email" | "user_metadata">): Account {
  const nickname = user.user_metadata?.nickname;
  const username = emailToUsername(user.email ?? "");
  return { id: user.id, username, nickname: typeof nickname === "string" && nickname ? nickname : username };
}

const codeOf = (error: unknown) => (error as { code?: string } | null)?.code;

async function guard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw e instanceof AuthFailure ? e : new AuthFailure("unknown");
  }
}

export function signUp(username: string, nickname: string, password: string): Promise<Account> {
  return guard(async () => {
    const { data, error } = await getSupabase().auth.signUp({
      email: usernameToEmail(username),
      password,
      options: { data: { nickname: normalizeName(nickname) } },
    });
    if (error) {
      const code = codeOf(error);
      throw new AuthFailure(code === "user_already_exists" || code === "email_exists" ? "taken" : "unknown");
    }
    // 세션이 없으면 관리 화면의 Confirm email이 켜져 있는 것이다. 바로 로그인된 상태가 돼야 한다.
    if (!data.user || !data.session) throw new AuthFailure("unknown");
    return toAccount(data.user);
  });
}

export function signIn(username: string, password: string): Promise<Account> {
  return guard(async () => {
    // 아이디 규칙에 안 맞으면 그런 계정은 없다. 이메일 형식 오류로 엉뚱한 안내가 나가지 않게 먼저 거른다.
    if (!isValidUsername(normalizeUsername(username))) throw new AuthFailure("badCredentials");
    const { data, error } = await getSupabase().auth.signInWithPassword({
      email: usernameToEmail(username),
      password,
    });
    if (error) throw new AuthFailure(codeOf(error) === "invalid_credentials" ? "badCredentials" : "unknown");
    if (!data.user) throw new AuthFailure("unknown");
    return toAccount(data.user);
  });
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut();
  if (error) throw error;
}
