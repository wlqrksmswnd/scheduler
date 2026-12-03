# 방장 계정 · 방 코드 · 플래너 디자인 적용 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the following and apply DESIGN.md to every screen in the same pass.
- Host accounts (ID, nickname and password) through Supabase Auth.
- A my-rooms list.
- Room settings that only the host can change.
- 6-character room codes.

The design pass covers the weekly planner + highlighter look, no emoji, hand-drawn SVG icons, the name "스케줄러" and the 음슴체 voice.

**Architecture:**
- **Auth:** Supabase Auth runs in the browser. Each username becomes a hidden fake email, and the session is kept in localStorage. Server rendering stays anonymous.
- **Permissions:** Host-only editing is enforced by RLS and column grants in a new migration. The UI only hides buttons.
- **Room codes:** The 6-character code replaces the nanoid room id and is also the URL path.
- **Design:** Lands as tokens in `globals.css`, a few UI primitives, and an icon set. Each screen task restyles the files it touches, and the last task restyles the leftovers.

**Tech Stack:** Next.js 16.5 (App Router, cacheComponents), React 19, Tailwind 4, supabase-js 2.120, Vitest 5 + Testing Library, next/font.

**Spec:**
- `docs/superpowers/specs/2026-12-03-host-accounts-design.md` is the primary spec.
- `DESIGN.md` is the design authority.
- The direction contract is in `.impeccable/surfaces/app-page-tsx.md`.
- The chosen sketch is `.impeccable/mocks/decision/model-pick.html`.
- The original spec, `docs/superpowers/specs/2026-12-03-friend-scheduler-design.md`, still governs anything the primary spec does not change.

**Branch:** continue on `feat/scheduler` (not merged yet).

## Global Constraints

- Read the relevant guide in `node_modules/next/dist/docs/` before writing any Next API code: next/font, redirect, searchParams, `useSearchParams` with Suspense. This Next has breaking changes (AGENTS.md).
- Before the first UI edit (Task 4), load the `impeccable` skill.
  - Run its `context` with `--target app/page.tsx`.
  - Read `reference/craft-floor.md`.
  - Its bans apply to every UI task after that.
- **Friends never log in.** `/r/[code]` and code entry work signed out.
- **Usernames** are lowercase letters, digits and `_`, 4–20 characters, after trim and lowercase: `^[a-z0-9_]{4,20}$`.
- **Nicknames** use `isValidName` / `normalizeName` from `lib/participants.ts`.
- **Passwords** must be at least 6 characters.
- **Fake email:** `${username}@${AUTH_EMAIL_DOMAIN}`, built in exactly one function. Never show it in the UI.
- **Room code alphabet:** `23456789ABCDEFGHJKMNPQRSTUVWXYZ`, length 6.
- **Code input cleanup:** trim, remove whitespace and `-`, then uppercase.
- **Host edits** cover title, description and duration_minutes only.
- **Colors:** use only the DESIGN.md tokens:

  | Token | Value |
  |---|---|
  | paper | `#faf7f2` |
  | memo | `#fffdf8` |
  | ink | `#3a3530` |
  | ink-soft | `#8a8278` |
  | rule | `#ece5d8` |
  | hl (yellow) | `#ffe14d` |
  | hl-pink | `#ff8fb1` |
  | hl-mint | `#7fd8be` |

  - No `zinc-*`, `violet-*`, `emerald-*` or `rose-*` classes remain in `app/` or `components/` when the plan is done.
  - No pure black.
  - Yellow appears only where something is painted or selected.
- **No emoji anywhere:** UI, metadata, README title, OG image.
- **No icon libraries.** Icons come only from `components/icons.tsx`.
- **Shadows:** only the offset `3px 3px 0 #3a3530`. No blur, gradients or glass.
- **Fonts:** display is Gowun Dodum (room title and brand only), body is Gothic A1, both through `next/font/google`. Numbers in times and counts use `tabular-nums`.
- **Copy:** use the copy table below verbatim. Tests assert these strings.

### Copy table (음슴체)

| Where | String |
|---|---|
| brand | `스케줄러` |
| main subtitle | `방 만들고 링크나 코드 보내면, 다 같이 되는 때를 찾아줌` |
| code field label / button | `방 코드` / `입장` |
| code errors | `코드는 6자리임` · `그런 방 없음` |
| signed-out hint | `방 만들려면 로그인 필요함` |
| auth links | `로그인` · `가입` · `로그아웃` |
| my rooms heading / empty | `내 방` · `아직 만든 방 없음. 첫 방 만들어 보셈` |
| my rooms item meta | `12/3 만듦` (KST date of created_at) |
| create button | `방 만들기` / busy `만드는 중…` |
| auth labels | `아이디` · `닉네임` · `비밀번호` |
| username hint | `영문 소문자, 숫자, _ 4~20자` |
| auth errors | `아이디는 영문 소문자, 숫자, _로 4~20자임` · `닉네임 적어주셈 (20자까지)` · `비밀번호는 6자 이상임` · `이미 있는 아이디임` · `아이디나 비밀번호가 틀림` · `잠깐 문제가 생김. 다시 해보셈` |
| auth buttons | `가입하기` / `가입하는 중…` · `로그인` / `로그인하는 중…` |
| auth cross-links | `계정 없으면 가입` · `이미 계정 있으면 로그인` |
| password toggle aria | `비밀번호 보기` / `비밀번호 숨기기` |
| room form labels | `방 제목` · `설명 (선택)` · `같이 놀 시간 (선택)` · `정하지 않음` |
| room form errors | `방 제목 적어주셈` · `이름 적어주셈 (20자까지)` · `되는 시간 하나 이상 칠해주셈` · `방 못 만듦. 다시 해보셈` |
| create section | `내 되는 시간` · label `내 이름` · placeholder `친구들이 알아볼 이름` |
| room header chip | `같이 놀 시간 3시간` (durationLabel) |
| tabs | `결과 {n}명` · `내 시간 칠하기` |
| name step | placeholder `전에 적은 이름 쓰면 이어서 고칠 수 있음` · button `칠하러 가기` · `다른 이름으로` · `{name}의 시간` |
| notices | `전에 칠한 거 불러옴` · `저장함` |
| save | `저장` / `저장하는 중…` · error `저장 못 함. 다시 해보셈` |
| delete | confirm `{name} 입력 지울 거임?` · error `못 지움. 다시 해보셈` · aria `{name} 삭제` |
| results empty | `아직 아무도 안 칠함` · `같이 놀 시간만큼 겹치는 때가 아직 없음` |
| result summary | `{k}/{t}명 전원 가능` · `{k}/{t}명 · {a, b} 안 됨` |
| more | `더 보기 ({n}개)` |
| heat grid heading | `날짜별로 겹친 정도` |
| participants heading | `참여한 사람` |
| share | heading `링크나 코드를 단톡방이나 DM에 보내면 됨` · `링크 복사` · `코드 복사` · `공유하기` · `복사함` · `길게 눌러서 복사하셈` · share text `{title} · 되는 시간 칠하면 됨` |
| share toggle | `공유하기` (closed state button) |
| owner button | `방 설정` |
| settings | heading `방 설정` · `저장` · back `방으로` |
| not found | `그런 방 없음` · `링크나 코드가 틀렸거나, 오래돼서 정리된 방일 수 있음` · `메인으로` |
| metadata | title `{room.title}` · description `{desc} · 되는 시간 칠하면 됨` or `되는 시간 칠하면 됨` · siteName `스케줄러` · not-found title `그런 방 없음` |
| root metadata | title `스케줄러` · description `친구들이랑 다 같이 되는 시간 찾아줌` |

## Review Focus

1. **Code typed loosely.** Codes like `k7m2qx`, ` K7M2-QX `, a pasted full link, or ambiguous letters (O, 0, I, 1, L) must enter the room, or show `코드는 6자리임` / `그런 방 없음`. They must never crash or 404 silently.
   - Tests: Task 1 (`normalizeRoomCode`, including a pasted URL ending in a code) and Task 6 (form).
2. **Code collision on create.** A primary-key conflict (`23505`) retries with a new code, up to 5 attempts, and does not surface an error. Test: Task 3.
3. **Open redirect.** `?next=//evil.com`, `?next=https://evil.com` and `?next=javascript:` all fall back to `/`. Tests: Task 2 and Task 5.
4. **Username case and spacing.** `MinSu ` at signup and `minsu` at login reach the same account, and the fake email is built from the normalized name. Tests: Task 2 and Task 5.
5. **Non-owner or expired session on settings.** A non-owner is redirected away. An update that RLS denies (0 rows or an error) shows `저장 못 함. 다시 해보셈` and never a false success. Test: Task 10.

---

### Task 1: 방 코드 유틸

**Files:**
- Create: `lib/roomCode.ts`
- Test: `tests/roomCode.test.ts`

**Interfaces:**
- Produces:
  - `ROOM_CODE_ALPHABET: string`
  - `generateRoomCode(): string`
  - `normalizeRoomCode(input: string): string`
  - `isRoomCode(s: string): boolean`

- [ ] **Step 1: Write failing tests**
  - `generateRoomCode()` returns a string matching `/^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/`. Check 200 samples, each matching.
  - `normalizeRoomCode` cases:
    - `" k7m2-qx "` → `"K7M2QX"`
    - `"k7 m2 qx"` → `"K7M2QX"`
    - `"https://x.vercel.app/r/k7m2qx"` → `"K7M2QX"` (when the input contains `/r/`, take what follows it, up to `?`, `#` or `/`)
  - `isRoomCode`:
    - `"K7M2QX"` → true
    - `"K7M2Q"` → false
    - `"K7M2Q0"` → false (0 is not in the alphabet)
    - `"k7m2qx"` → false (it expects normalized input)

- [ ] **Step 2: Run** `npx vitest run tests/roomCode.test.ts`. Expected: FAIL (module not found).

- [ ] **Step 3: Implement** using `customAlphabet` from `nanoid`.

- [ ] **Step 4: Run** the same command. Expected: PASS.

- [ ] **Step 5: Commit** `feat: room code generation and normalization`

### Task 2: 계정 유틸

**Files:**
- Create: `lib/account.ts`
- Test: `tests/account.test.ts`

**Interfaces:**
- Produces:
  - `AUTH_EMAIL_DOMAIN: string` (builder's value, e.g. `users.scheduler.app`)
  - `normalizeUsername(s: string): string` (trim + lowercase)
  - `isValidUsername(s: string): boolean` (applies to the normalized value)
  - `usernameToEmail(username: string): string` (normalizes internally)
  - `emailToUsername(email: string): string`
  - `isValidPassword(s: string): boolean` (length ≥ 6)
  - `safeNextPath(next: string | null | undefined): string`
  - `createdLabel(iso: string): string`, returning e.g. `"12/3 만듦"` using the KST calendar date

- [ ] **Step 1: Write failing tests**
  - `normalizeUsername(" MinSu ")` → `"minsu"`.
  - `isValidUsername`:
    - true for `"minsu"`, `"min_su99"`, `"abcd"`, and a 20-character name
    - false for `"abc"`, a 21-character name, `"min-su"`, `"민수abcd"`, `""`
  - `usernameToEmail(" MinSu ")` → `` `minsu@${AUTH_EMAIL_DOMAIN}` ``.
  - `emailToUsername(usernameToEmail("minsu"))` → `"minsu"`.
  - `isValidPassword("12345")` → false. `isValidPassword("123456")` → true.
  - `safeNextPath`:
    - `"/new"` → `"/new"`
    - `"/r/K7M2QX/settings"` → unchanged
    - `"//evil.com"` → `"/"`
    - `"https://evil.com"` → `"/"`
    - `"javascript:alert(1)"` → `"/"`
    - `null` → `"/"`
    - `""` → `"/"`
  - `createdLabel("2026-12-02T16:30:00Z")` → `"12/3 만듦"` (KST rolls over to the next day).

- [ ] **Step 2: Run** `npx vitest run tests/account.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement** in `lib/account.ts`. Use the same KST approach as `todayKST` in `lib/slots.ts`.

- [ ] **Step 4: Run** the same command. Expected: PASS.

- [ ] **Step 5: Commit** `feat: account helpers (username rules, fake email, safe redirect)`

### Task 3: DB 마이그레이션 · 세션 클라이언트 · repo · auth

**Files:**
- Create: `supabase/migrations/0002_host_accounts.sql`
- Create: `lib/auth.ts`
- Create: `lib/useAuth.ts`
- Modify: `lib/supabase.ts`
- Modify: `lib/repo.ts`
- Modify: `lib/types.ts`
- Modify: `.env.example` (no new vars expected; add a comment that Confirm email must be off)
- Test: `tests/repo.test.ts`
- Test: `tests/auth.test.ts`

**Interfaces:**
- Consumes:
  - `generateRoomCode`, `normalizeRoomCode`, `isRoomCode` (Task 1)
  - `usernameToEmail`, `emailToUsername`, `normalizeUsername` (Task 2)
- Produces:
  - `Room` gains `ownerId: string`.
  - `type Account = { id: string; username: string; nickname: string }`.
  - `type AuthState = { status: "loading" } | { status: "signedOut" } | { status: "signedIn"; user: Account }`.
  - `lib/auth.ts`:
    - `signUp(username, nickname, password): Promise<Account>`
    - `signIn(username, password): Promise<Account>`
    - `signOut(): Promise<void>`
    - `class AuthFailure extends Error { code: "taken" | "badCredentials" | "unknown" }`
  - `lib/useAuth.ts`: `useAuth(): AuthState`. It subscribes with `onAuthStateChange`, and the server snapshot is `loading`.
  - `lib/repo.ts`:
    - `createRoom(input, host)`: same signature. Throws `AuthFailure("unknown")` when there is no session. Retries on `23505` with a new code, up to 5 attempts.
    - `getRoom(code)`: normalizes the code. Returns null without querying when `!isRoomCode`.
    - `updateRoom(id: string, input: RoomInfo): Promise<Room>`: throws if no row comes back.
    - `listMyRooms(): Promise<Room[]>`: filters by the current user's `owner_id`, newest first.
  - `type RoomInfo = { title: string; description: string | null; durationMinutes: number | null }`, exported from `lib/types.ts`.

- [ ] **Step 1: Write `0002_host_accounts.sql`** exactly as follows. This is security-critical; the spec pins it.

```sql
-- 0002: 방장 계정과 방 코드. 배포 전이라 소유자 없는 기존 방은 지운다(참여자는 cascade).
delete from public.rooms;

alter table public.rooms
  add column owner_id uuid not null references auth.users (id) on delete cascade,
  add constraint rooms_id_is_code check (id ~ '^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$');
create index rooms_owner_created_idx on public.rooms (owner_id, created_at desc);

drop policy "rooms readable" on public.rooms;
drop policy "rooms creatable" on public.rooms;
create policy "rooms readable" on public.rooms for select to anon, authenticated using (true);
create policy "rooms creatable by owner" on public.rooms for insert to authenticated
  with check (owner_id = auth.uid());
create policy "rooms updatable by owner" on public.rooms for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
-- 방장도 id, owner_id, created_at은 못 바꾼다.
revoke update on public.rooms from anon, authenticated;
grant update (title, description, duration_minutes) on public.rooms to authenticated;

-- 로그인한 방장도 참여자로서 시간을 넣고 고친다.
drop policy "participants readable" on public.participants;
drop policy "participants insertable" on public.participants;
drop policy "participants updatable" on public.participants;
drop policy "participants deletable" on public.participants;
create policy "participants readable" on public.participants for select to anon, authenticated using (true);
create policy "participants insertable" on public.participants for insert to anon, authenticated with check (true);
create policy "participants updatable" on public.participants for update to anon, authenticated using (true) with check (true);
create policy "participants deletable" on public.participants for delete to anon, authenticated using (true);
```

- [ ] **Step 2: Write failing tests**

  `tests/repo.test.ts` mocks `@/lib/supabase` with a fake client: a chainable `from()` builder plus `auth.getSession`.
  - `createRoom retries on 23505`: the first insert errors with `{ code: "23505" }` and the second succeeds. Expect 2 inserts with different 6-character ids, both carrying `owner_id` = the session user id.
  - `createRoom gives up after 5 conflicts`: rejects.
  - `createRoom without session rejects with AuthFailure`.
  - `getRoom("k7m2qx")` queries with `eq("id", "K7M2QX")`.
  - `getRoom("nope")` returns null and never calls `from`.
  - `updateRoom` returning no row (`data: null`) rejects.
  - `listMyRooms` filters `owner_id` and orders by `created_at` descending.

  `tests/auth.test.ts`:
  - `signUp(" MinSu ", " 민수 ", "123456")` calls `auth.signUp` with `{ email: usernameToEmail("minsu"), password: "123456", options: { data: { nickname: "민수" } } }` and returns `{ username: "minsu", nickname: "민수" }`.
  - An error with `code: "user_already_exists"` becomes `AuthFailure` with code `taken`.
  - `signIn` with error code `invalid_credentials` becomes `badCredentials`.
  - Any other error becomes `unknown`.

- [ ] **Step 3: Run** `npx vitest run tests/repo.test.ts tests/auth.test.ts`. Expected: FAIL.

- [ ] **Step 4: Implement**
  - `getSupabase()` sets `persistSession` and `autoRefreshToken` to true only when `typeof window !== "undefined"`, and sets `detectSessionInUrl: false`. The server stays anonymous.
  - The repo reads the owner from `auth.getSession()`.
  - Map `owner_id` ↔ `ownerId` in `toRoom`.
  - Update existing tests that build `Room` literals to include `ownerId`.

- [ ] **Step 5: Run** `npm test`. Expected: all tests PASS.

- [ ] **Step 6: Commit** `feat: host accounts data layer (migration 0002, auth, room codes in repo)`

### Task 4: 디자인 기반 (토큰, 폰트, 프리미티브, 아이콘)

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Create: `components/ui/Button.tsx`
- Create: `components/ui/TextField.tsx`
- Create: `components/ui/BrandTape.tsx`
- Create: `components/icons.tsx`
- Test: `tests/ui.test.tsx`

**Interfaces:**
- Produces:
  - Tailwind colors `paper`, `memo`, `ink`, `ink-soft`, `rule`, `hl`, `hl-pink`, `hl-mint`.
  - `shadow-sticker`.
  - Fonts `font-display` and `font-body` (body is the default).
  - A `.paper-grid` body background: 18px grid in `rule`.
  - `.hl-under`: a highlighter band from 55% height.
  - `Button({ variant?: "primary" | "secondary" | "quiet", ...button props })`:
    - primary: memo background, ink 1.5px border, sticker shadow that collapses on `:active`
    - secondary: memo background, ink border, no shadow
    - quiet: text with underline
    - None of them is yellow.
  - `TextField({ label, hint?, error?, ...input props })`: the label is associated with the input, and the error renders `role="alert"` with a pink underline.
  - `fieldClass: string` for selects.
  - `BrandTape()`: renders `스케줄러` on a mint band rotated -2deg, linked to `/`.
  - Icons, each `({ size?: number }) => JSX`:
    - `IconLink`, `IconCopy`, `IconShare`, `IconClose`, `IconCheck`, `IconSettings`, `IconChevronRight`, `IconEye`, `IconEyeOff`, `IconArrowLeft`
    - 24×24 viewBox, `stroke="currentColor"`, `strokeWidth={1.75}`, round caps and joins, `fill="none"`, `aria-hidden`.

- [ ] **Step 1: Write failing tests**
  - `TextField` with an error: `getByLabelText("아이디")` finds the input, and `getByRole("alert")` has the error text.
  - Every exported icon renders an `svg` with `aria-hidden="true"` and `stroke-width="1.75"`.
  - `BrandTape` renders a link named `스케줄러` with `href="/"`.

- [ ] **Step 2: Run** `npx vitest run tests/ui.test.tsx`. Expected: FAIL.

- [ ] **Step 3: Implement**
  - Tokens go in `@theme` in `globals.css`.
  - `layout.tsx` loads the fonts through `next/font/google`: Gowun Dodum 400, and Gothic A1 400/700/900 with a `korean` subset if offered, otherwise `latin`. Read the next/font docs first.
  - The body gets `bg-paper text-ink paper-grid font-body`.
  - Root metadata comes from the copy table.
  - Draw the icons by hand on the 24 grid: slightly loose pen lines, instantly readable.

- [ ] **Step 4: Run** `npm test && npm run lint`. Expected: PASS and clean.

- [ ] **Step 5: Commit** `feat(design): planner tokens, fonts, UI primitives and hand-drawn icons`

### Task 5: 가입 · 로그인 화면

**Files:**
- Create: `app/login/page.tsx`
- Create: `app/signup/page.tsx`
- Create: `components/LoginForm.tsx`
- Create: `components/SignupForm.tsx`
- Create: `components/PasswordField.tsx`
- Test: `tests/AuthForms.test.tsx`

**Interfaces:**
- Consumes:
  - `signUp`, `signIn`, `AuthFailure` (Task 3)
  - `isValidUsername`, `isValidPassword`, `safeNextPath` (Task 2)
  - `isValidName` (participants)
  - UI primitives (Task 4)
- Produces:
  - `SignupForm()` and `LoginForm()`. Each reads `next` with `useSearchParams` inside a Suspense boundary in its page, and calls `router.replace(safeNextPath(next))` on success.

- [ ] **Step 1: Write failing tests.** Mock `@/lib/auth` and `next/navigation`.
  - Signup validation, in order: an invalid username shows `아이디는 영문 소문자, 숫자, _로 4~20자임`; an empty nickname shows `닉네임 적어주셈 (20자까지)`; `"12345"` shows `비밀번호는 6자 이상임`. `signUp` is not called.
  - A valid signup calls `signUp("MinSu", "민수", "123456")`, since the lib normalizes, and replaces to `"/new"` when `next=/new`.
  - With `next=//evil.com` it replaces to `"/"`.
  - `AuthFailure("taken")` shows `이미 있는 아이디임`.
  - Login with `AuthFailure("badCredentials")` shows `아이디나 비밀번호가 틀림`.
  - `unknown` shows `잠깐 문제가 생김. 다시 해보셈`.
  - The password toggle button `비밀번호 보기` switches the input type to `text`.
  - Each page links to the other (`계정 없으면 가입` / `이미 계정 있으면 로그인`) and keeps `next`.

- [ ] **Step 2: Run** `npx vitest run tests/AuthForms.test.tsx`. Expected: FAIL.

- [ ] **Step 3: Implement**
  - Layout: `BrandTape`, a display heading, three fields, and a primary button pinned to the bottom like the save bar.
  - Inputs set `autoComplete` (`username`, `new-password` / `current-password`), `autoCapitalize="none"` and `spellCheck={false}` on the username.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Commit** `feat: signup and login screens`

### Task 6: 메인 화면 (코드 입장, 로그인 영역, 내 방)

**Files:**
- Modify: `app/page.tsx`
- Create: `components/RoomCodeForm.tsx`
- Create: `components/HomeAccount.tsx`
- Test: `tests/Home.test.tsx`

**Interfaces:**
- Consumes:
  - `normalizeRoomCode`, `isRoomCode` (Task 1)
  - `getRoom`, `listMyRooms` (Task 3)
  - `useAuth`, `signOut` (Task 3)
  - `createdLabel` (Task 2)
- Produces:
  - `RoomCodeForm()`.
  - `HomeAccount()`, which shows:
    - loading: skeleton
    - signed out: the hint plus `로그인` / `가입` links
    - signed in: the nickname, `로그아웃`, a `방 만들기` link to `/new`, and the `내 방` list or its empty state

- [ ] **Step 1: Write failing tests**
  - Code `"k7m2-qx"` where `getRoom` resolves a room: `push("/r/K7M2QX")`.
  - Code `"abc"`: shows `코드는 6자리임` and does not call `getRoom`.
  - Code `"K7M2QX"` where `getRoom` resolves null: shows `그런 방 없음`.
  - Signed out: shows `방 만들려면 로그인 필요함`, and the `로그인` link goes to `/login?next=/new`.
  - Signed in with two rooms: both titles show, each linking to `/r/{id}`, with the `createdLabel` meta. With zero rooms: shows `아직 만든 방 없음. 첫 방 만들어 보셈`.
  - `로그아웃` calls `signOut`.

- [ ] **Step 2: Run** `npx vitest run tests/Home.test.tsx`. Expected: FAIL.

- [ ] **Step 3: Implement**
  - `app/page.tsx` renders `BrandTape`, the subtitle, `RoomCodeForm`, then `HomeAccount`.
  - The code input uses `inputMode="text"`, `autoCapitalize="characters"` and `maxLength` 40, so a pasted link fits.
  - Room rows use `IconChevronRight`.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Commit** `feat: home with room code entry, account area and my rooms`

### Task 7: 방 만들기 화면 (`/new`)과 방 정보 입력 공용화

**Files:**
- Create: `app/new/page.tsx`
- Create: `components/NewRoom.tsx` (the auth gate)
- Create: `components/RoomInfoFields.tsx`
- Modify: `components/CreateRoomForm.tsx`
- Modify: `tests/CreateRoomForm.test.tsx`
- Test: `tests/NewRoom.test.tsx`

**Interfaces:**
- Consumes:
  - `useAuth` (Task 3)
  - `createRoom` (Task 3)
  - `RoomInfo` (Task 3)
- Produces:
  - `RoomInfoFields({ value: RoomInfoDraft, onChange })` with `type RoomInfoDraft = { title: string; description: string; duration: string }`.
  - `validateRoomInfo(d: RoomInfoDraft): { ok: true; info: RoomInfo } | { ok: false; error: string }`, exported from the same file. Error: `방 제목 적어주셈`.
  - `CreateRoomForm({ defaultName: string })`.

- [ ] **Step 1: Update and write tests**
  - `CreateRoomForm` tests switch to the new copy and render with `defaultName="민수"`. Expect the `내 이름` field to be prefilled with `민수`, and still editable.
  - New error strings: `방 제목 적어주셈`, `되는 시간 하나 이상 칠해주셈`, `이름 적어주셈 (20자까지)`, and on reject `방 못 만듦. 다시 해보셈`.
  - The success path still asserts `push("/r/abc?created=1")`.
  - `NewRoom`: signed out leads to `replace("/login?next=/new")`; signed in renders the form with the nickname prefilled; loading renders no form.

- [ ] **Step 2: Run** `npx vitest run tests/CreateRoomForm.test.tsx tests/NewRoom.test.tsx`. Expected: FAIL.

- [ ] **Step 3: Implement.** Restyle with the primitives. The section heading is `내 되는 시간`. The sticky bottom bar is on paper, with no blur.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Commit** `feat: /new create page behind login, shared room info fields`

### Task 8: 방 화면 · 공유 · 방장 버튼 · 코드 주소 정리

**Files:**
- Modify: `app/r/[id]/page.tsx`
- Modify: `app/r/[id]/not-found.tsx`
- Modify: `components/RoomView.tsx`
- Modify: `components/SharePanel.tsx`
- Modify: `lib/roomMetadata.ts`
- Modify: `tests/RoomView.test.tsx`
- Modify: `tests/SharePanel.test.tsx`
- Modify: `tests/metadata.test.ts`

**Interfaces:**
- Consumes:
  - `useAuth` (Task 3)
  - `normalizeRoomCode`, `isRoomCode` (Task 1)
  - icons and primitives (Task 4)
- Produces:
  - `SharePanel({ url: string; code: string; title: string })`.

- [ ] **Step 1: Update and write tests**
  - **Metadata:** title `연말 송년회`, no emoji, description `고기 먹자 · 되는 시간 칠하면 됨`, `openGraph.siteName` `스케줄러`.
  - **SharePanel:**
    - The code shows big.
    - `코드 복사` writes `K7M2QX` to the clipboard; `링크 복사` writes the url.
    - Both show `복사함`.
    - The manual fallback text is `길게 눌러서 복사하셈`.
  - **RoomView:**
    - Mock `@/lib/useAuth`.
    - The owner (`user.id === room.ownerId`) sees a link `방 설정` → `/r/r1/settings`. Others and signed-out users don't.
    - Tabs are `결과 {n}명` / `내 시간 칠하기`.
    - The new notice, error and confirm strings come from the copy table.
    - Existing behavior tests (realtime, refetch, delete) keep passing with the new strings.
  - **Not-found page** copy comes from the table.

- [ ] **Step 2: Run** `npx vitest run tests/RoomView.test.tsx tests/SharePanel.test.tsx tests/metadata.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement**
  - **Room page code handling:**
    - Normalize `id` with `normalizeRoomCode`.
    - If it is not a valid code, call `notFound()`.
    - If the normalized code differs from `id`, `redirect("/r/" + code)`.
    - Do the same in `generateMetadata`, using the normalized code.
  - **Header layout:** BrandTape, then the display title, then the description, then the duration chip.
  - **Tabs:** the selected tab carries the `.hl-under` band.
  - **Chips:** participant chips use `IconClose`. The share toggle uses `IconShare`.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Commit** `feat: room page with codes, owner settings entry and planner styling`

### Task 9: 결과 화면 (1순위 카드 + 덧칠 격자)

**Files:**
- Create: `lib/heat.ts`
- Create: `components/ResultsGrid.tsx`
- Modify: `components/ResultsList.tsx`
- Modify: `components/RoomView.tsx` (place the grid under the list)
- Modify: `tests/ResultsList.test.tsx`
- Test: `tests/heat.test.ts`

**Interfaces:**
- Produces:
  - `heatColumns(participants: Participant[], today: DateStr): { date: DateStr; counts: number[] }[]`
    - Includes only dates ≥ today on which at least one person painted.
    - Sorted by date.
    - `counts` has length `SLOT_COUNT`.
  - `ResultsGrid({ participants, today })`

- [ ] **Step 1: Write failing tests**
  - `heatColumns`:
    - Two people on `2026-12-19` at slots [0, 1] and [1]: counts[0] = 1, counts[1] = 2, all others 0.
    - A past date is excluded.
    - A date no one painted is absent.
    - Columns are sorted.
  - `ResultsList`:
    - The first candidate renders in a card with the count as the largest text (`5`, followed by `/5명 전원 가능`).
    - Ranks 2–3 show the numerals `2` and `3`, not medals.
    - The summary uses `안 됨`.
    - Empty states come from the copy table.
    - `더 보기 ({n}개)` still works.
    - No emoji character appears in the rendered output (`/\p{Extended_Pictographic}/u` does not match `container.textContent`).
  - `ResultsGrid` renders one column header per date (`12/19 금`).

- [ ] **Step 2: Run** `npx vitest run tests/heat.test.ts tests/ResultsList.test.tsx`. Expected: FAIL.

- [ ] **Step 3: Implement**
  - **Grid cells:** use `background: rgb(255 225 77 / α)` with `α = 0.15 + 0.75 * count / total` when `count > 0`, and memo otherwise.
  - **Full-attendance cells** add an ink 1.5px inset outline, so the darkest cells read as the answer.
  - **Labels:** time labels appear on the hour only, in tabular-nums. After-midnight rows use the same `다음 날` treatment as SlotPainter.
  - **Overflow:** many columns scroll horizontally while the time-label column stays pinned.
  - **Visibility:** hide the grid when there are 0 participants.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Commit** `feat(design): ranked result card and highlighter overlap grid`

### Task 10: 방 설정 화면

**Files:**
- Create: `app/r/[id]/settings/page.tsx`
- Create: `components/RoomSettingsForm.tsx`
- Test: `tests/RoomSettingsForm.test.tsx`

**Interfaces:**
- Consumes:
  - `getRoom`, `updateRoom` (Task 3)
  - `useAuth` (Task 3)
  - `RoomInfoFields`, `validateRoomInfo` (Task 7)
- Produces:
  - `RoomSettingsForm({ room: Room })`.

- [ ] **Step 1: Write failing tests**
  - Fields are prefilled from the room. An empty duration maps to `정하지 않음`.
  - A signed-out user or a non-owner gets `replace("/r/r1")` and the form is not shown.
  - Saving a changed title calls `updateRoom("r1", { title: "새 제목", description: "고기 먹자", durationMinutes: 180 })`, then `push("/r/r1")`.
  - When `updateRoom` rejects, the page shows `저장 못 함. 다시 해보셈` and does not navigate.
  - An empty title shows `방 제목 적어주셈`.
  - The `방으로` link goes to `/r/r1`.

- [ ] **Step 2: Run** `npx vitest run tests/RoomSettingsForm.test.tsx`. Expected: FAIL.

- [ ] **Step 3: Implement**
  - The page normalizes and redirects the code exactly like Task 8.
  - It loads the room on the server behind Suspense.
  - It calls `notFound()` for a missing room.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Commit** `feat: host-only room settings`

### Task 11: 칠하기 화면 스타일 · OG 이미지 · 문서

**Files:**
- Modify: `components/SlotPainter.tsx`
- Modify: `components/DatePicker.tsx`
- Modify: `components/AvailabilityEditor.tsx`
- Replace: `public/og.png`
- Modify: `README.md`
- Modify: `PRODUCT.md`
- Modify: `docs/superpowers/specs/2026-12-03-friend-scheduler-design.md`
- Test: `tests/AvailabilityEditor.test.tsx` (update strings only if any changed)
- Test: `tests/design-guard.test.ts`

- [ ] **Step 1: Write the failing guard test** in `tests/design-guard.test.ts`. It reads every file under `app/` and `components/` with `fs` and asserts:
  - no `\p{Extended_Pictographic}` characters
  - no `zinc-`, `violet-`, `emerald-` or `rose-` class names
  - no `#000`, `black` or `shadow-sm`/`shadow-md`/`shadow-lg`
  - no `backdrop-blur`

- [ ] **Step 2: Run** `npx vitest run tests/design-guard.test.ts`. Expected: FAIL. It lists the remaining files, at least the SlotPainter and DatePicker classes.

- [ ] **Step 3: Implement**
  - **Painting:** painted cells are a yellow highlighter band on memo. DatePicker's selected day is a yellow circle, and today gets an ink ring. Keep the existing aria labels (`12월 19일`, `12/19 21:00`) so tests hold.
  - **OG image:** a new 1200×630 `og.png` in the planner world: paper grid, the `스케줄러` tape, a large display line `다 같이 되는 시간 찾기`, and a few highlighter strokes. No emoji. Produce it from an HTML page through the impeccable `shot` command or the browser pane, and record where it came from in the commit message.
  - **README:** title `스케줄러` with no emoji. Add Supabase steps: run `0002_host_accounts.sql`, and turn off Authentication → Sign In / Providers → Email → Confirm email.
  - **PRODUCT.md:** "로그인 없음" becomes "친구는 로그인 없음, 방장만 계정".
  - **Old spec:** apply section 5.5 of the new spec.

- [ ] **Step 4: Run** `npm test && npm run lint && npm run build`. Expected: all pass, lint clean, build succeeds.

- [ ] **Step 5: Commit** `feat(design): highlighter painting, new OG image, docs for accounts`

### Task 12: 디자인 마감 리뷰와 DESIGN.md 갱신

**Files:**
- Modify: `DESIGN.md` (documented from the shipped code)
- Modify: any UI files the review flags

- [ ] **Step 1: Look at the screens.** Run `preview_start` with `web` and check `/`, `/login`, `/signup` and `/new` at 390px (mobile preset) and at desktop width.
  - Without `.env.local` the room pages can't load data. Note this as unverified and ask the user to check those pages after Supabase setup.
- [ ] **Step 2: Run the finish review.** Dispatch the `impeccable-finish-reviewer` agent with the direction contract (`.impeccable/surfaces/app-page-tsx.md`), the chosen sketch (`.impeccable/mocks/decision/model-pick.html`) and DESIGN.md.
  - Fix every material finding in one pass.
  - Then run `npm test && npm run lint && npm run build` again. Expected: green.
- [ ] **Step 3: Update DESIGN.md.** Dispatch `impeccable-documenter` to replace the seed DESIGN.md with one derived from the shipped tokens and components, which also removes the SEED marker.
- [ ] **Step 4: Commit** `docs(design): finish review fixes and DESIGN.md from shipped code`

## Manual checks for the user (after Supabase setup)

These can't be automated here. List them in the final message.
- **Migration:** run 0002 in Supabase and turn off Confirm email.
- **Accounts and rooms:** sign up, create a room, open it as a friend in a private window, edit the settings as the host, and confirm a friend can't reach `/settings`.
- **Codes:** enter the code from the main page, and test it in the KakaoTalk and Instagram in-app browsers.
