type Env = Record<string, string | undefined>;

/** 링크 미리보기 이미지 등 절대 URL의 기준 주소. 환경변수를 빠뜨려도 Vercel 운영 도메인으로 대신한다. */
export function siteUrl(env: Env = process.env): string {
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL;
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
