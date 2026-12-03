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
