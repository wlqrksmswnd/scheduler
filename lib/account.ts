import { todayKST } from "./slots";

/** 아이디를 Supabase Auth 이메일로 바꿀 때 쓰는 고정 도메인. 화면에는 보이지 않는다. */
/** 가입 직후 로그인 화면에 아이디를 미리 채워 두는 sessionStorage 키 */
export const JOINED_USERNAME_KEY = "scheduler:joined-username";

export const AUTH_EMAIL_DOMAIN = "users.scheduler.app";

const USERNAME_RE = /^[a-z0-9_]{4,20}$/;
const PASSWORD_MIN = 6;

export function normalizeUsername(s: string): string {
  return s.trim().toLowerCase();
}

/** 정리된 아이디에 적용한다. */
export function isValidUsername(s: string): boolean {
  return USERNAME_RE.test(s);
}

/** 아이디 → 가짜 이메일 변환은 이 함수 하나에서만 한다. */
export function usernameToEmail(username: string): string {
  return `${normalizeUsername(username)}@${AUTH_EMAIL_DOMAIN}`;
}

export function emailToUsername(email: string): string {
  const at = email.lastIndexOf("@");
  return at === -1 ? email : email.slice(0, at);
}

export function isValidPassword(s: string): boolean {
  return s.length >= PASSWORD_MIN;
}

/**
 * 로그인 뒤 돌아갈 곳. 이 사이트 안의 경로만 따르고, 아니면 메인으로 보낸다.
 * URL 파서는 탭과 줄바꿈을 지우므로("/\t/evil.com" → "//evil.com") 브라우저와 같은 방식으로 풀어서 본다.
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/")) return "/";
  const base = "http://same.invalid";
  try {
    const url = new URL(next, base);
    if (url.origin !== base) return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}

/** "12/3 만듦" (KST 날짜) */
export function createdLabel(iso: string): string {
  const [, m, d] = todayKST(new Date(iso)).split("-").map(Number);
  return `${m}/${d} 만듦`;
}
