-- 친구 약속 스케줄러 초기 스키마
create table public.rooms (
  id text primary key,
  title text not null check (char_length(title) between 1 and 40),
  description text check (description is null or char_length(description) <= 100),
  duration_minutes int check (
    duration_minutes is null
    or (duration_minutes between 30 and 720 and duration_minutes % 30 = 0)
  ),
  created_at timestamptz not null default now()
);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.rooms (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  slots jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (room_id, name)
);

create index participants_room_id_idx on public.participants (room_id);

-- 로그인 없는 신뢰 모델: 링크를 아는 사람은 방을 읽고, 참여자를 추가·수정·삭제할 수 있다.
alter table public.rooms enable row level security;
alter table public.participants enable row level security;

create policy "rooms readable" on public.rooms for select to anon using (true);
create policy "rooms creatable" on public.rooms for insert to anon with check (true);

create policy "participants readable" on public.participants for select to anon using (true);
create policy "participants insertable" on public.participants for insert to anon with check (true);
create policy "participants updatable" on public.participants for update to anon using (true) with check (true);
create policy "participants deletable" on public.participants for delete to anon using (true);

-- 실시간 갱신. DELETE 이벤트에 id가 담기도록 replica identity full.
alter table public.participants replica identity full;
alter publication supabase_realtime add table public.participants;
