# 스케줄러

친구들끼리 약속 잡을 때 쓰는 일정 조율 웹앱이에요. 방장이 가입해서 방을 만들고 링크나 6자리 코드를 보내면, 친구들은 로그인 없이 되는 시간을 칠하고, 다 같이(또는 가장 많이) 되는 시간을 순위로 보여줘요.

- 설계: `docs/superpowers/specs/2026-12-03-friend-scheduler-design.md`
- 구현 계획: `docs/superpowers/plans/2026-12-03-friend-scheduler.md`

## 기술 스택

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Supabase (Postgres + Realtime) · Vitest · Vercel

## 로컬 실행

1. `npm install`
2. `.env.example`을 `.env.local`로 복사하고 값을 채워요 (아래 Supabase 설정 참고).
3. `npm run dev` → http://localhost:3000
4. 테스트: `npm test`

## Supabase 설정

1. https://supabase.com 에서 프로젝트를 만들어요. 리전은 Northeast Asia (Seoul)를 추천해요.
2. SQL Editor에서 `supabase/migrations/0001_init.sql`, `0002_host_accounts.sql`, `0003_participant_color.sql`, `0004_twenty_colors.sql`, `0005_room_delete.sql`을 차례로 붙여넣고 실행해요.
   - 0002는 기존 방을 모두 지워요(방장 없는 방이 남지 않게). 배포 전에만 돌린다고 보고 만든 마이그레이션이에요.
3. Authentication → Sign In / Providers → Email에서 **Confirm email을 꺼요.** 방장 가입은 아이디를 가짜 이메일로 바꿔 쓰므로, 켜 두면 가입 직후 로그인이 안 돼요.
4. Project Settings → API에서 값을 복사해 `.env.local`에 넣어요.
   - `NEXT_PUBLIC_SUPABASE_URL`: Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: anon public 키
   - `SUPABASE_SERVICE_ROLE_KEY`: service_role 키. 서버 전용이라 절대 공개하면 안 돼요.

## Vercel 배포

1. 이 저장소를 Vercel에서 Import해요.
2. Environment Variables에 다음 5개를 넣어요.
   - `.env.example`의 Supabase 값 3개
   - `CRON_SECRET`: 임의의 긴 문자열
   - `NEXT_PUBLIC_SITE_URL`: 배포된 주소 (예: `https://내앱.vercel.app`)
3. 배포하면 `vercel.json`의 Cron이 매일 KST 03:00에 `/api/keepalive`를 호출해요.
   - Supabase 무료 DB가 일시정지되지 않게 깨워요.
   - 만든 지 120일이 지난 방을 지워요.

## 배포 후 확인할 것 (실제 폰 + 카카오톡)

- [ ] 링크를 단톡방에 보내면 미리보기에 방 제목과 설명이 뜬다
- [ ] 카톡 인앱 브라우저에서 첫 화면이 바로 뜬다
- [ ] 시간 칸을 손가락으로 문질러 칠할 수 있고, 왼쪽 시간 라벨을 잡으면 스크롤된다
- [ ] "링크 복사", "코드 복사"가 되거나, 실패하면 길게 눌러 복사할 수 있는 칸이 나온다
- [ ] 가입하고 방을 만든 뒤, 시크릿 창에서 친구로 들어가 시간을 칠할 수 있다
- [ ] 방장만 "방 설정"이 보이고, 친구가 `/r/코드/settings`를 열면 방 화면으로 돌아간다
- [ ] 메인에서 방 코드를 소문자나 하이픈 섞어 넣어도 들어가진다 (카톡·인스타 인앱 브라우저)
- [ ] 폰 두 대로 같은 방을 열고 한쪽에서 저장하면 다른 쪽 결과가 바로 바뀐다
- [ ] 방장이 방 설정에서 "방 해산하기"를 누르면 방이 지워지고, 친구가 링크를 열면 "그런 방 없음"이 나온다
- [ ] 21:00~02:00처럼 자정을 넘는 시간이 한 줄로 표시된다
- [ ] 브라우저로 `/api/keepalive`를 열면 401이 나온다
