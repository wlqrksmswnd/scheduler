# 친구 약속 스케줄러 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 방을 만들고 링크를 공유하면, 친구들이 가능한 시간을 칠하고, 다 같이(또는 가장 많이) 되는 시간대를 순위로 보여주는 모바일 우선 웹앱을 만든다.

**Architecture:** Next.js App Router 앱이고, 브라우저가 Supabase(Postgres + Realtime)에 anon 키로 직접 읽고 쓴다(로그인 없음, RLS로 허용 범위를 정함). 핵심 로직인 슬롯/날짜 계산, 순위 계산, 실시간 변경 반영은 순수 TS 모듈로 분리해 Vitest로 테스트한다. 방 페이지는 서버 컴포넌트에서 `generateMetadata`로 방마다 다른 OG 태그를 만든다. 운영 작업(DB 깨우기, 오래된 방 정리)은 Vercel Cron이 하루 한 번 호출하는 라우트 하나에서 처리한다.

**Tech Stack:** Next.js 15 (App Router, TypeScript), React 19, Tailwind CSS 4, @supabase/supabase-js 2, nanoid, Vitest + @testing-library/react + jsdom, Vercel(Hobby), Supabase(Free).

**Spec:** `docs/superpowers/specs/2026-12-03-friend-scheduler-design.md`

## Global Constraints

- 모바일 우선. 기준 화면은 카카오톡 인앱 브라우저(폭 360~430px)이고, 데스크톱은 깨지지 않을 정도면 된다.
- UI 문구는 모두 한국어로 쓰고, 모든 날짜와 시각은 KST 기준이다. 시간대 변환은 하지 않는다.
- 로그인이나 회원가입을 만들지 않는다. 참여자는 이름으로만 식별한다.
- 슬롯은 30분 단위다. 하루에 칠할 수 있는 범위는 10:00부터 다음 날 02:00까지 **32칸**(인덱스 0~31)이다. 인덱스 i는 그 날짜의 10:00 + 30·i분에 시작한다. 28~31번(00:00~02:00)은 다음 날 새벽이지만 그 날짜의 연장으로 표시한다.
- 고를 수 있는 날짜는 오늘(KST)부터 2개월 뒤 같은 날까지(포함)다.
- 같이 놀 시간은 `null`(정하지 않음)이거나 30~720분 사이의 30의 배수다.
- 결과는 가능 인원이 많은 순, 같으면 날짜가 빠른 순, 그다음 시작 시각이 빠른 순으로 정렬한다.
- 방 ID는 `nanoid(10)`으로 만든다.
- 길이 제한(설계자 판단): 제목은 1~40자, 설명은 0~100자, 이름은 1~20자다. 이름은 앞뒤 공백을 지우고, 안쪽 연속 공백은 하나로 줄인 뒤 비교한다.
- 무료 요금제(Vercel Hobby, Supabase Free) 한도 안에서 운영한다. Cron은 하루 한 번만 돌린다.

## Review Focus

1. **이름 공백 차이:** "민수"와 "민수 "로 들어오면 같은 사람으로 보고 기존 입력을 불러와야 한다. (Task 4의 `normalizeName` 테스트)
2. **아무 시간도 안 칠한 참여자:** 저장할 수 있어야 하고, 전체 인원에 들어가서 모든 후보에 "불가"로 표시돼야 한다. (Task 3 테스트)
3. **같이 놀 시간보다 긴 겹침이 하나도 없을 때:** 오류 없이 빈 목록을 돌려주고, 화면에는 "조건에 맞는 시간이 아직 없어요"가 떠야 한다. (Task 3, Task 7 테스트)
4. **카톡 인앱 브라우저에서 클립보드 복사가 실패할 때:** 링크 텍스트가 선택된 상태로 보여서 길게 눌러 직접 복사할 수 있어야 한다. (Task 6 테스트)
5. **다른 사람이 보고 있는 중에 참여자가 삭제·수정될 때:** 결과가 실시간으로 갱신돼야 한다. 다른 방의 삭제 이벤트가 들어와도 무시해야 한다. (Task 4의 `applyChange` 테스트)

---

## File Structure

```
app/
  layout.tsx                 # 공통 레이아웃, 기본 메타데이터, 모바일 viewport
  globals.css                # Tailwind
  page.tsx                   # 방 만들기 화면 (CreateRoomForm 렌더)
  r/[id]/page.tsx            # 방 서버 페이지: getRoom, generateMetadata, notFound
  r/[id]/not-found.tsx       # 없는 방
  api/keepalive/route.ts     # Cron: DB 깨우기 + 오래된 방 정리
components/
  AvailabilityEditor.tsx     # DatePicker + SlotPainter 조합 (value/onChange)
  DatePicker.tsx             # 월 달력, 여러 날짜 선택
  SlotPainter.tsx            # 한 날짜의 32칸 칠하기
  CreateRoomForm.tsx         # 방 정보 + 방장 이름 + 방장 시간 → 생성
  SharePanel.tsx             # 링크 복사 / 공유
  RoomView.tsx               # 방 클라이언트 화면: 탭, 입력, 참여자 목록, 결과
  ResultsList.tsx            # 순위 결과 표시
lib/
  types.ts                   # Room, Slots, Participant, Candidate, ParticipantChange
  slots.ts                   # 날짜/슬롯 계산, 라벨, normalizeSlots
  ranking.ts                 # rankCandidates
  participants.ts            # normalizeName, isValidName, applyChange
  supabase.ts                # 브라우저/서버 공용 anon 클라이언트, 서비스 롤 클라이언트
  repo.ts                    # Supabase 읽기/쓰기/구독 함수
supabase/migrations/0001_init.sql
public/og.png                # 고정 OG 이미지 (1200x630)
vercel.json                  # cron 설정
tests/…                      # lib 단위 테스트, 컴포넌트 테스트
```

---

### Task 1: 프로젝트 뼈대

**Files:**
- Create: Next.js 프로젝트 전체 뼈대, `vitest.config.ts`, `tests/setup.ts`, `.env.example`, `.gitignore`
- Test: `tests/smoke.test.ts`

**Interfaces:**
- Produces: `npm test`(vitest run), `npm run dev`, `npm run build`. 경로 별칭 `@/*`는 루트를 가리킨다.

- [ ] **Step 1:** 이 폴더에서 `git init`을 하고, 지금 있는 `docs/`를 첫 커밋으로 남긴다.
- [ ] **Step 2:** 현재 폴더에 `npx create-next-app@latest . --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*" --use-npm`을 실행한다. `docs/`가 있어서 거부되면, 임시 폴더에 만든 뒤 파일을 옮긴다.
- [ ] **Step 3:** 패키지를 설치한다.
  - `npm i @supabase/supabase-js nanoid`
  - `npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`
  - `package.json`에 `"test": "vitest run"`을 추가한다.
  - `vitest.config.ts`는 jsdom 환경, `@` 별칭, `tests/setup.ts`(jest-dom import)를 쓰도록 설정한다.
- [ ] **Step 4:** `.env.example`을 만든다. 키는 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`이고, 값은 모두 비워둔다.
- [ ] **Step 5:** `tests/smoke.test.ts`에 `expect(1 + 1).toBe(2)`를 쓴다. `npm test`가 PASS하고 `npm run build`가 성공하는지 확인한다.
- [ ] **Step 6:** `app/layout.tsx`를 수정한다.
  - `lang="ko"`
  - `viewport`에 `width=device-width, initial-scale=1`
  - 기본 `metadata.title`은 `"약속 잡기"`
  - `metadataBase`는 `NEXT_PUBLIC_SITE_URL`
  - create-next-app 기본 랜딩 내용은 지운다.
- [ ] **Step 7:** 커밋한다: `chore: scaffold Next.js app with Vitest`

---

### Task 2: 날짜·슬롯 유틸리티

**Files:**
- Create: `lib/types.ts`, `lib/slots.ts`
- Test: `tests/slots.test.ts`

**Interfaces:**
- Produces (`lib/types.ts`):
  ```ts
  export type DateStr = string; // "YYYY-MM-DD" (KST 달력 날짜)
  export type Slots = Record<DateStr, number[]>; // 정렬·중복제거된 0..31
  export type Room = { id: string; title: string; description: string | null; durationMinutes: number | null; createdAt: string };
  export type Participant = { id: string; roomId: string; name: string; slots: Slots; updatedAt: string };
  export type Candidate = { date: DateStr; start: number; end: number; available: string[]; missing: string[] }; // end는 미포함
  export type ParticipantChange = { type: "upsert"; participant: Participant } | { type: "delete"; id: string };
  ```
- Produces (`lib/slots.ts`):
  - `SLOT_COUNT = 32`
  - `DURATION_OPTIONS: number[]` = 30, 60, …, 720
  - `todayKST(now: Date): DateStr`
  - `addDays(d: DateStr, n: number): DateStr`
  - `addMonths(d: DateStr, n: number): DateStr` — 말일은 보정한다. 예: 12-31 + 2개월은 02-28.
  - `maxSelectableDate(today: DateStr): DateStr` = `addMonths(today, 2)`
  - `weekdayKo(d: DateStr): string` — "일".."토"
  - `slotStartLabel(i: number): string` — "HH:MM"
  - `rangeLabel(date: DateStr, start: number, end: number): string`
  - `durationLabel(min: number): string`
  - `normalizeSlots(raw: unknown, today: DateStr): Slots`

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  ```ts
  expect(todayKST(new Date("2026-12-03T15:30:00Z"))).toBe("2026-12-04"); // KST 00:30
  expect(todayKST(new Date("2026-12-03T14:59:00Z"))).toBe("2026-12-03");
  expect(addMonths("2026-12-31", 2)).toBe("2027-02-28");
  expect(maxSelectableDate("2026-12-03")).toBe("2027-02-03");
  expect(weekdayKo("2026-12-19")).toBe("토");
  expect(slotStartLabel(0)).toBe("10:00");
  expect(slotStartLabel(28)).toBe("00:00");
  expect(slotStartLabel(32)).toBe("02:00");
  expect(rangeLabel("2026-12-18", 22, 32)).toBe("12/18 (금) 21:00~02:00");
  expect(durationLabel(90)).toBe("1시간 30분");
  expect(durationLabel(180)).toBe("3시간");
  expect(durationLabel(30)).toBe("30분");
  expect(DURATION_OPTIONS[0]).toBe(30);
  expect(DURATION_OPTIONS.at(-1)).toBe(720);
  expect(DURATION_OPTIONS).toHaveLength(24);
  // normalizeSlots: 범위 밖 날짜·인덱스, 정수가 아닌 값, 중복, 빈 날짜를 버리고 정렬한다
  expect(normalizeSlots({ "2026-12-02": [1], "2026-12-05": [3, 1, 1, 40, -1, 2.5], "2026-12-06": [], "bad": [1] }, "2026-12-03"))
    .toEqual({ "2026-12-05": [1, 3] });
  expect(normalizeSlots({ "2027-02-04": [0] }, "2026-12-03")).toEqual({}); // 2개월 초과
  expect(normalizeSlots(null, "2026-12-03")).toEqual({});
  ```
- [ ] **Step 2:** `npm test -- slots`를 실행한다. 모듈이 없어서 FAIL해야 한다.
- [ ] **Step 3:** 구현한다. 날짜 계산은 `Date.UTC`로 "YYYY-MM-DD" 문자열끼리 처리하고 외부 라이브러리는 쓰지 않는다. `todayKST`는 `now + 9시간`의 UTC 날짜다. 슬롯 i의 시작은 `(600 + 30*i) % 1440`분이다.
- [ ] **Step 4:** `npm test -- slots`가 PASS하는지 확인한다.
- [ ] **Step 5:** 커밋한다: `feat: date and slot utilities`

---

### Task 3: 결과 순위 계산

**Files:**
- Create: `lib/ranking.ts`
- Test: `tests/ranking.test.ts`

**Interfaces:**
- Consumes: Task 2의 `Participant`, `Candidate`, `DateStr`, `SLOT_COUNT`
- Produces: `rankCandidates(participants: Pick<Participant, "name" | "slots">[], durationMinutes: number | null, today: DateStr): Candidate[]`

**알고리즘** (시그니처만으로 정해지지 않으므로 여기서 정한다):
1. `minLen = durationMinutes ? durationMinutes / 30 : 1`로 둔다. `today`보다 이전 날짜는 버린다.
2. 날짜마다 각 슬롯의 가능 인원 집합 `A[s]`를 구한다.
3. 그 날짜에 나타나는 서로 다른 비어 있지 않은 집합 S마다, `S ⊆ A[s]`가 연속되는 최대 구간 `[start, end)`를 찾는다. 길이가 `minLen` 이상이면 후보로 둔다. 후보의 `available`은 구간 전체의 교집합(⊇ S)이다. `(date, start, end)`가 같은 후보는 하나만 남긴다.
4. **지배당한 후보를 뺀다.** 같은 날짜에 구간이 A를 포함하고(`B.start ≤ A.start`이고 `A.end ≤ B.end`) 가능 인원도 A를 포함하는(`B.available ⊇ A.available`) 다른 후보 B가 있으면 A를 지운다.
5. 정렬 순서: `available.length` 내림차순 → `date` 오름차순 → `start` 오름차순.
6. `available`과 `missing`의 이름 순서는 입력한 `participants`의 순서를 따른다. `missing`은 전체 참여자에서 `available`을 뺀 나머지이고, 시간을 하나도 안 칠한 참여자도 여기에 들어간다.

- [ ] **Step 1: 실패하는 테스트를 쓴다.** `const d = "2026-12-19"; today = "2026-12-03";`로 두고, 슬롯 헬퍼 `r(a, b)`는 `[a, b)` 범위의 인덱스 배열을 만든다.
  - **`ranks full overlap first, then partial with missing names`**
    - 입력:
      - 철수 `{[d]: r(8, 16)}`
      - 영희 `{[d]: r(8, 16)}`
      - 민수 `{[d]: r(8, 12)}`
    - 기대값:
      - `[{date: d, start: 8, end: 12, available: ["철수","영희","민수"], missing: []}, {date: d, start: 8, end: 16, available: ["철수","영희"], missing: ["민수"]}]`
  - **`drops candidates shorter than duration`**
    - 위와 같은 입력에 `durationMinutes = 180`(6칸)이다.
    - 기대값: 2명 구간 `[8, 16)` 하나만 남는다.
  - **`returns empty when nothing meets duration`**
    - 위와 같은 입력에 `durationMinutes = 720`이다.
    - 기대값: `[]`
  - **`counts participant with no slots as missing everywhere`**
    - 입력: 철수 `{[d]: r(0, 4)}`, 지은 `{}`
    - 기대값: `[{… start: 0, end: 4, available: ["철수"], missing: ["지은"]}]`
  - **`ignores past dates`**
    - 입력: 철수 `{"2026-12-01": r(0, 4)}`
    - 기대값: `[]`
  - **`sorts by count then date then start`**
    - 입력: 두 날짜에 2명짜리 후보를 섞어서 넣는다.
    - 기대값: 날짜가 빠른 후보가 먼저 나온다.
  - **`after-midnight slots stay on the same evening`**
    - 입력: 철수, 영희 모두 `{[d]: r(22, 32)}`
    - 기대값: `start: 22, end: 32` 후보 하나
  - **`no candidates when there are no participants`**
    - 기대값: `rankCandidates([], null, today)`가 `[]`
- [ ] **Step 2:** `npm test -- ranking`을 실행한다. FAIL해야 한다.
- [ ] **Step 3:** 위 알고리즘대로 `rankCandidates`를 구현한다. 인원이 20명 이하이고 칸이 32개뿐이니 단순하게 전수 계산해도 된다.
- [ ] **Step 4:** `npm test -- ranking`이 PASS하는지 확인한다.
- [ ] **Step 5:** 커밋한다: `feat: rank common time candidates`

---

### Task 4: Supabase 스키마와 데이터 계층

**Files:**
- Create: `supabase/migrations/0001_init.sql`, `lib/supabase.ts`, `lib/repo.ts`, `lib/participants.ts`
- Test: `tests/participants.test.ts`

**Interfaces:**
- Consumes: Task 2의 타입과 `normalizeSlots`, `todayKST`
- Produces (`lib/participants.ts`):
  - `normalizeName(raw: string): string`
  - `isValidName(raw: string): boolean` — 정규화한 뒤 1~20자
  - `applyChange(list: Participant[], change: ParticipantChange, roomId: string): Participant[]`
- Produces (`lib/repo.ts`, 모두 `lib/supabase.ts`의 anon 클라이언트를 쓴다):
  - `createRoom(input: { title: string; description: string | null; durationMinutes: number | null }, host: { name: string; slots: Slots }): Promise<{ room: Room; host: Participant }>`
  - `getRoom(id: string): Promise<Room | null>`
  - `listParticipants(roomId: string): Promise<Participant[]>` — `created_at` 오름차순
  - `saveParticipant(roomId: string, name: string, slots: Slots): Promise<Participant>` — `(room_id, name)`로 upsert. 이름은 정규화하고, 슬롯은 `normalizeSlots`를 거친다.
  - `deleteParticipant(id: string): Promise<void>`
  - `subscribeParticipants(roomId: string, onChange: (c: ParticipantChange) => void): () => void`
- Produces (`lib/supabase.ts`):
  - `supabase` (anon)
  - `createServiceClient()` — 서버 전용, `SUPABASE_SERVICE_ROLE_KEY` 사용

**스키마** (`0001_init.sql`):
- `rooms`
  - `id text primary key`
  - `title text not null check (char_length(title) between 1 and 40)`
  - `description text check (description is null or char_length(description) <= 100)`
  - `duration_minutes int check (duration_minutes is null or (duration_minutes between 30 and 720 and duration_minutes % 30 = 0))`
  - `created_at timestamptz not null default now()`
- `participants`
  - `id uuid primary key default gen_random_uuid()`
  - `room_id text not null references rooms on delete cascade`
  - `name text not null check (char_length(name) between 1 and 20)`
  - `slots jsonb not null default '{}'`
  - `created_at`, `updated_at timestamptz not null default now()`
  - `unique (room_id, name)`
- RLS를 켜고 정책을 둔다.
  - `rooms`: anon에게 select, insert만 허용한다.
  - `participants`: anon에게 select, insert, update, delete를 허용한다. 설계에서 받아들인 신뢰 모델이다.
- 실시간 설정:
  - `alter publication supabase_realtime add table participants;`
  - `alter table participants replica identity full;`
  - Realtime의 DELETE 이벤트는 room 필터가 걸리지 않는다. 그래서 `subscribeParticipants`는 INSERT/UPDATE만 `room_id=eq.<id>`로 필터하고, DELETE는 필터 없이 받는다.

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  ```ts
  expect(normalizeName("  민수  ")).toBe("민수");
  expect(normalizeName("김  민수")).toBe("김 민수");
  expect(isValidName("   ")).toBe(false);
  expect(isValidName("가".repeat(21))).toBe(false);
  // applyChange
  const p = (id, roomId = "r1", name = id) => ({ id, roomId, name, slots: {}, updatedAt: "" });
  expect(applyChange([p("a")], { type: "upsert", participant: p("b") }, "r1").map(x => x.id)).toEqual(["a", "b"]);
  expect(applyChange([p("a")], { type: "upsert", participant: { ...p("a"), name: "새이름" } }, "r1")[0].name).toBe("새이름"); // 같은 위치에서 교체
  expect(applyChange([p("a")], { type: "upsert", participant: p("x", "r2") }, "r1")).toEqual([p("a")]); // 다른 방은 무시
  expect(applyChange([p("a"), p("b")], { type: "delete", id: "a" }, "r1").map(x => x.id)).toEqual(["b"]);
  expect(applyChange([p("a")], { type: "delete", id: "zzz" }, "r1")).toEqual([p("a")]); // 모르는 id는 그대로
  ```
- [ ] **Step 2:** `npm test -- participants`를 실행한다. FAIL해야 한다.
- [ ] **Step 3:** `lib/participants.ts`를 구현한다.
- [ ] **Step 4:** `npm test -- participants`가 PASS하는지 확인한다.
- [ ] **Step 5:** `0001_init.sql`, `lib/supabase.ts`, `lib/repo.ts`를 작성한다.
  - DB의 snake_case를 TS의 camelCase로 바꾸는 함수는 repo 안에 둔다.
  - `createRoom`은 rooms를 insert한 뒤 `saveParticipant`를 호출한다. 방 ID는 `nanoid(10)`으로 만든다.
- [ ] **Step 6: 사람이 해야 하는 단계 (사용자에게 요청한다)**
  1. Supabase 프로젝트를 만든다. 리전은 Northeast Asia (Seoul)를 고른다.
  2. SQL Editor에서 `0001_init.sql`을 실행한다.
  3. URL, anon 키, service role 키를 `.env.local`에 넣는다. 실행하는 쪽은 키 값을 직접 다루지 않는다.
- [ ] **Step 7:** `npm run build`가 성공하는지 확인한다.
- [ ] **Step 8:** 커밋한다: `feat: Supabase schema and data layer`

---

### Task 5: 가능한 시간 입력 컴포넌트

**Files:**
- Create: `components/DatePicker.tsx`, `components/SlotPainter.tsx`, `components/AvailabilityEditor.tsx`
- Test: `tests/AvailabilityEditor.test.tsx`

**Interfaces:**
- Consumes: Task 2의 `Slots`, `DateStr`, `SLOT_COUNT`, `maxSelectableDate`, `slotStartLabel`, `weekdayKo`, `addMonths`
- Produces:
  - `<AvailabilityEditor value={Slots} onChange={(s: Slots) => void} today={DateStr} />`
  - `DatePicker`와 `SlotPainter`는 내부에서만 쓴다.

**동작:**
- **DatePicker**
  - 월 단위 달력이고 이전/다음 달 버튼이 있다.
  - `today`~`maxSelectableDate(today)` 밖의 날짜는 `disabled`다.
  - 날짜를 누르면 선택이 켜지고 꺼진다. 선택을 끄면 그 날짜의 슬롯도 지워진다.
  - 날짜를 켜면 `value[date] = []`로 들어간다. 빈 배열은 "골랐지만 아직 안 칠함"을 뜻한다.
  - 저장할 때 빈 날짜는 `normalizeSlots`가 버린다.
- **SlotPainter**
  - 선택한 날짜들을 칩으로 늘어놓아 오가고, 현재 날짜의 32칸을 세로로 보여준다.
  - 왼쪽에는 시각 라벨 열을 두고, `00:00` 앞에 "다음 날" 구분선을 넣는다.
  - 칸 열에는 `touch-action: none`을 주고 pointer 이벤트로 칠한다.
    - 첫 칸의 상태로 칠할지 지울지가 정해진다.
    - pointermove에서는 `document.elementFromPoint`로 지나간 칸을 찾는다.
  - 스크롤은 라벨 열과 칸 열 바깥의 여백을 잡고 한다. 카톡 인앱 브라우저에서 스크롤과 충돌하지 않게 하려는 것이다.
  - 각 칸은 `<button aria-label="12/19 21:00" aria-pressed>`라서 탭(클릭)으로도 켜고 끌 수 있다.

- [ ] **Step 1: 실패하는 테스트를 쓴다.** `today = "2026-12-03"`로 렌더하고, `onChange` 목을 쓴다.
  - `selecting a date adds it`
    - 19일을 클릭하면 `{ "2026-12-19": [] }`가 호출된다.
  - `dates outside range are disabled`
    - 2일 버튼이 disabled다.
    - 다음 달로 두 번 넘기면 2027-02-04가 disabled다.
  - `tapping a slot toggles it`
    - `value={{ "2026-12-19": [] }}`에서 "12/19 21:00" 칸을 클릭하면 `{ "2026-12-19": [22] }`가 된다.
    - 다시 렌더한 뒤 같은 칸을 클릭하면 `[]`가 된다.
  - `deselecting a date removes its slots`
    - `value={{ "2026-12-19": [1, 2] }}`에서 19일을 클릭하면 `{}`가 된다.
- [ ] **Step 2:** `npm test -- AvailabilityEditor`를 실행한다. FAIL해야 한다.
- [ ] **Step 3:** 세 컴포넌트를 구현한다. 드래그 칠하기는 jsdom에서 테스트하지 않고, Task 9에서 실제 폰으로 확인한다.
- [ ] **Step 4:** `npm test -- AvailabilityEditor`가 PASS하는지 확인한다.
- [ ] **Step 5:** 커밋한다: `feat: availability editor`

---

### Task 6: 방 만들기 화면과 공유 패널

**Files:**
- Create: `components/CreateRoomForm.tsx`, `components/SharePanel.tsx`
- Modify: `app/page.tsx`
- Test: `tests/CreateRoomForm.test.tsx`, `tests/SharePanel.test.tsx`

**Interfaces:**
- Consumes:
  - `createRoom` (Task 4)
  - `AvailabilityEditor` (Task 5)
  - `DURATION_OPTIONS`, `durationLabel`, `todayKST`, `normalizeSlots` (Task 2)
  - `isValidName` (Task 4)
- Produces:
  - `<SharePanel url={string} title={string} />` — Task 7에서도 쓴다.
  - 방 생성에 성공하면 `/r/{id}?created=1`로 이동한다.

**화면 순서:**
1. 제목, 설명, 같이 놀 시간을 입력한다. 같이 놀 시간 셀렉트의 첫 항목은 "정하지 않음"(`null`)이다.
2. 방장 이름을 입력한다.
3. `AvailabilityEditor`로 시간을 입력한다.
4. "방 만들기" 버튼을 누른다.

**검증:**
- 제목이 비어 있으면 "방 제목을 적어주세요"를 띄운다.
- 이름이 유효하지 않으면 "이름을 적어주세요 (20자 이내)"를 띄운다.
- 칠한 슬롯이 하나도 없으면 "가능한 시간을 하나 이상 칠해주세요"를 띄운다.
- 제출하는 동안 버튼을 비활성화한다.
- 실패하면 "방을 만들지 못했어요. 다시 시도해 주세요"를 띄운다.

**SharePanel:**
- "링크 복사" 버튼은 `navigator.clipboard.writeText`를 쓴다.
  - 성공하면 "복사했어요!"를 띄운다.
  - 예외가 나거나 클립보드가 없으면 URL이 담긴 readonly `<input>`을 보여주고 전체 선택한 뒤, "길게 눌러 복사해 주세요"를 띄운다.
- `navigator.share`가 있으면 "공유하기" 버튼도 보여준다.

- [ ] **Step 1: 실패하는 테스트를 쓴다.** `vi.mock("@/lib/repo")`와 `vi.mock("next/navigation")`(`useRouter().push` 목)을 쓴다.
  - `requires title`
    - 제목 없이 제출하면 해당 문구가 뜨고 `createRoom`은 호출되지 않는다.
  - `requires at least one painted slot`
    - 제목과 이름만 넣고 제출하면 해당 문구가 뜬다.
  - `creates room and navigates`
    - 입력값: 제목 "연말 송년회", 설명 "고기 먹자", 3시간, 이름 " 민수 ", 12/19 21:00 한 칸
    - `createRoom`이 다음 인자로 호출된다.
      - `{ title: "연말 송년회", description: "고기 먹자", durationMinutes: 180 }`
      - `{ name: "민수", slots: { "2026-12-19": [22] } }`
    - `push("/r/abc?created=1")`가 호출된다.
    - 오늘 날짜는 `vi.setSystemTime(new Date("2026-12-03T03:00:00Z"))`로 고정한다.
  - `empty description becomes null`
  - SharePanel `falls back to selectable input when clipboard fails`
    - `writeText`가 reject하면 URL 값을 가진 textbox와 "길게 눌러 복사해 주세요"가 보인다.
- [ ] **Step 2:** `npm test -- CreateRoomForm SharePanel`을 실행한다. FAIL해야 한다.
- [ ] **Step 3:** 구현한다. `app/page.tsx`는 짧은 소개 한 줄과 `<CreateRoomForm />`만 렌더한다.
- [ ] **Step 4:** 같은 테스트가 PASS하는지 확인한다.
- [ ] **Step 5:** 커밋한다: `feat: create room page and share panel`

---

### Task 7: 방 화면 (입력, 참여자, 결과, 실시간, OG)

**Files:**
- Create: `app/r/[id]/page.tsx`, `app/r/[id]/not-found.tsx`, `components/RoomView.tsx`, `components/ResultsList.tsx`, `public/og.png`
- Test: `tests/RoomView.test.tsx`, `tests/ResultsList.test.tsx`, `tests/metadata.test.ts`

**Interfaces:**
- Consumes:
  - `getRoom`, `listParticipants`, `saveParticipant`, `deleteParticipant`, `subscribeParticipants` (Task 4)
  - `applyChange`, `normalizeName`, `isValidName` (Task 4)
  - `rankCandidates` (Task 3)
  - `rangeLabel`, `durationLabel`, `todayKST`, `normalizeSlots` (Task 2)
  - `AvailabilityEditor` (Task 5)
  - `SharePanel` (Task 6)
- Produces:
  - `generateMetadata({ params })` — `app/r/[id]/page.tsx`에서 export한다.
  - `buildRoomMetadata(room: Room): Metadata` — 같은 파일에서 export한다. 테스트용이다.
  - `<RoomView room={Room} initialParticipants={Participant[]} justCreated={boolean} />`
  - `<ResultsList candidates={Candidate[]} total={number} />`

**OG 메타데이터:**
- title: `📅 ${room.title}`
- description: 설명이 있으면 `${room.description} · 가능한 시간을 골라줘`, 없으면 `가능한 시간을 골라줘`
- `openGraph`에도 같은 title과 description을 넣고, `images: ["/og.png"]`로 한다.
- `public/og.png`는 1200x630 고정 이미지다. 앱 이름과 달력 모티프로 간단히 만든다. 방 제목은 이미지가 아니라 텍스트 태그로 전달된다(설계자 판단).

**RoomView:**
- **상단:** 제목, 설명, "같이 놀 시간: 3시간"(정해져 있을 때만)을 보여준다. `justCreated`면 `SharePanel`을 맨 위에 펼쳐서 보여주고, 아니면 "링크 공유" 버튼으로 연다.
- **탭:** "결과 (N명 참여)"와 "내 시간 입력"이 있다. 처음 열린 탭은 `justCreated`면 결과, 참여자가 0명이면 입력, 그 외에는 결과다.
- **입력 탭:**
  1. 이름을 적고 "시작"을 누른다.
  2. 같은 정규화 이름의 참여자가 있으면 "기존 입력을 불러왔어요"를 띄우고, 그 사람의 슬롯을 `normalizeSlots`로 정리해서 편집기에 넣는다.
  3. "저장"을 누르면 `saveParticipant`를 호출하고, 성공하면 "저장했어요"를 띄운 뒤 결과 탭으로 이동한다. 빈 슬롯도 저장할 수 있다(Review Focus 2).
- **참여자 목록:** 결과 탭 아래에 둔다. 이름마다 삭제 버튼이 있다.
  - 누르면 `confirm("${name}님의 입력을 지울까요?")`를 띄운다.
  - 확인하면 `deleteParticipant`를 호출한다.
- **실시간:** 마운트할 때 `subscribeParticipants`를 구독하고, 받은 변경을 `applyChange`로 상태에 반영한다. 언마운트할 때 구독을 해제한다. 저장하거나 삭제한 직후에도 로컬 상태에 같은 `applyChange`를 적용한다(낙관적 반영).
- **결과:** `rankCandidates(participants, room.durationMinutes, todayKST(new Date()))`

**ResultsList:**
- 상위 3개는 🥇🥈🥉 큰 카드로 보여준다. 나머지는 "더 보기 (N개)"로 접는다.
- 각 행에는 다음을 표시한다.
  - `rangeLabel`
  - 전원이 가능하면 "N/N명 전원 가능"
  - 아니면 "k/N명 · 이름, 이름 불가"
- 후보가 0개일 때:
  - 참여자가 있으면 "조건에 맞는 시간이 아직 없어요"
  - 참여자가 없으면 "아직 아무도 입력하지 않았어요"

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `buildRoomMetadata`
    - 설명이 있는 경우와 없는 경우 각각 title과 description 문자열이 위에서 정한 값과 정확히 같다.
  - `ResultsList` 렌더 결과
    - `"12/19 (토) 14:00~18:00"`, `"5/5명 전원 가능"`, `"4/5명 · 민수 불가"`가 보인다.
    - 후보가 4개면 "더 보기 (1개)"가 보인다.
    - 빈 목록이고 `total = 2`면 "조건에 맞는 시간이 아직 없어요"가 보인다.
  - RoomView `loads existing entry by normalized name`
    - 참여자 "민수"가 있을 때 " 민수 "로 시작하면 "기존 입력을 불러왔어요"가 뜬다.
  - RoomView `deletes participant after confirm`
    - `window.confirm`이 true를 돌려주면 `deleteParticipant(id)`가 호출되고, 목록에서 사라진다.
  - RoomView `applies realtime change`
    - 목 `subscribeParticipants`가 넘겨받은 콜백으로 upsert를 보내면 "결과 (2명 참여)"가 보인다.
- [ ] **Step 2:** `npm test -- RoomView ResultsList metadata`를 실행한다. FAIL해야 한다.
- [ ] **Step 3:** 서버 페이지를 구현한다.
  - `getRoom(params.id)`를 호출하고, 결과가 없으면 `notFound()`를 부른다.
  - `listParticipants`로 초기 참여자를 가져온다.
  - `searchParams.created === "1"`이면 `justCreated`로 넘긴다.
  - `not-found.tsx`는 "방을 찾을 수 없어요"와 "새 방 만들기" 링크를 보여준다.
- [ ] **Step 4:** `RoomView`와 `ResultsList`를 구현한다.
- [ ] **Step 5:** 같은 테스트가 PASS하는지 확인한다.
- [ ] **Step 6:** `npm test` 전체와 `npm run build`가 성공하는지 확인한다.
- [ ] **Step 7:** 커밋한다: `feat: room page with results, realtime and OG tags`

---

### Task 8: DB 깨우기와 오래된 방 정리 (Cron)

**Files:**
- Create: `app/api/keepalive/route.ts`, `vercel.json`
- Test: `tests/keepalive.test.ts`

**Interfaces:**
- Consumes: `createServiceClient` (Task 4)
- Produces: `GET /api/keepalive`

**동작:**
- `Authorization` 헤더가 `Bearer ${process.env.CRON_SECRET}`이 아니면 401을 돌려준다.
- 인증이 맞으면 다음을 처리한다.
  1. `rooms`에서 `id`를 1개 select한다. DB를 깨우는 요청이다.
  2. `created_at < now() - 120일`인 rooms를 delete한다. 참여자는 cascade로 함께 지워진다.
     - 120일로 잡은 이유: 방을 만든 뒤 늦게 들어온 친구도 2개월 뒤까지 고를 수 있으니, 그보다 넉넉하게 잡았다(설계자 판단).
  3. `{ ok: true, deleted: n }`을 돌려준다.
- `vercel.json`: `{ "crons": [{ "path": "/api/keepalive", "schedule": "0 18 * * *" }] }` — 매일 KST 03:00

- [ ] **Step 1: 실패하는 테스트를 쓴다.** `vi.mock("@/lib/supabase")`를 쓴다.
  - 헤더가 없거나 틀리면 401이고, DB는 호출되지 않는다.
  - 헤더가 맞으면 200이고, select와 delete가 호출되며, `deleted` 값이 담긴다.
- [ ] **Step 2:** `npm test -- keepalive`를 실행한다. FAIL해야 한다.
- [ ] **Step 3:** 구현한다.
- [ ] **Step 4:** `npm test -- keepalive`가 PASS하는지 확인한다.
- [ ] **Step 5:** 커밋한다: `feat: daily keepalive and old room cleanup`

---

### Task 9: 배포와 실제 폰 확인

**Files:**
- Create: `README.md` (설정·배포 방법 요약)

- [ ] **Step 1: 사람이 해야 하는 단계 (사용자에게 요청한다)**
  1. GitHub 저장소를 만들어 push한다.
  2. Vercel에서 저장소를 Import한다.
  3. 환경변수 5개를 넣는다. `NEXT_PUBLIC_SITE_URL`은 배포된 도메인이고, `CRON_SECRET`은 임의의 긴 문자열이다.
- [ ] **Step 2:** 배포된 URL에서 다음을 확인한다.
  - 방을 만들면 링크가 나오고, 결과 탭에 방장 일정이 보인다.
- [ ] **Step 3: 실제 폰 카카오톡에서 확인한다 (사용자와 함께)**
  1. 링크를 단톡방에 보내면 미리보기에 "📅 제목"과 설명이 뜬다.
  2. 인앱 브라우저로 열면 첫 화면이 바로 뜬다.
  3. 칸을 손가락으로 문질러 칠할 수 있고, 라벨 열을 잡으면 스크롤된다.
  4. 링크 복사가 되거나, 실패하면 대체 입력칸이 나온다.
  5. 폰 두 대로 같은 방을 열고, 한쪽에서 저장하면 다른 쪽 결과가 바뀐다.
  6. 21:00~02:00 구간이 "21:00~02:00"으로 한 줄에 표시된다.
- [ ] **Step 4:** 브라우저에서 `/api/keepalive`를 호출하면 401이 나오는지 확인한다(시크릿이 없으므로).
- [ ] **Step 5:** 커밋한다: `docs: setup and deploy guide`
