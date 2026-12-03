-- 참여자마다 형광펜 색을 저장해 다른 사람 화면에도 같은 색으로 보이게 한다.
-- 목록은 lib/paintColors.ts의 PAINT_COLORS와 같다. 색을 저장하기 전에 칠한 사람은 null로 둔다.
alter table public.participants
  add column if not exists color text
  check (color is null or color in ('#ffe14d', '#ffb35c', '#b8e46a', '#7fd8be', '#8ccbff', '#c6b0ff'));

-- API가 새 열을 바로 알아보게 스키마 캐시를 새로 읽는다.
notify pgrst, 'reload schema';
