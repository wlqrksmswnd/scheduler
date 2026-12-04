-- 0005: 방장이 방을 해산(삭제)할 수 있게 한다. 참여자는 cascade로 같이 지워진다.
drop policy if exists "rooms deletable by owner" on public.rooms;
create policy "rooms deletable by owner" on public.rooms for delete to authenticated
  using (owner_id = auth.uid());
grant delete on public.rooms to authenticated;
