-- 한 방 최대 20명이 모두 다른 형광펜을 받도록 색을 20개로 늘린다.
-- 목록은 lib/paintColors.ts의 PAINT_COLORS와 같다. 0003을 안 돌렸어도 이것만 돌리면 된다.
alter table public.participants add column if not exists color text;

alter table public.participants drop constraint if exists participants_color_check;
alter table public.participants add constraint participants_color_check check (
  color is null or color in (
    '#ffe14d', '#ffb35c', '#b8e46a', '#7fd8be', '#8ccbff', '#c6b0ff', '#faa6b0',
    '#fc7182', '#f87f02', '#b3a90f', '#5dd41c', '#33c082', '#19fdb0', '#9cfbfe',
    '#1db8ce', '#77a2fc', '#c77efd', '#ffcafe', '#cc8cbd', '#ff63ce'
  )
);

notify pgrst, 'reload schema';
