/** 시간 칠할 때 쓰는 형광펜 색. 방에 들어온 사람마다 하나를 집는다. DB check 제약(0003)과 같은 목록이다. */
export const PAINT_COLORS = [
  "#ffe14d", // 노랑
  "#ffb35c", // 주황
  "#b8e46a", // 연두
  "#7fd8be", // 민트
  "#8ccbff", // 하늘
  "#c6b0ff", // 라벤더
] as const;

export type PaintColor = (typeof PAINT_COLORS)[number];

export function isPaintColor(value: unknown): value is PaintColor {
  return PAINT_COLORS.some((c) => c === value);
}

/** 방에 아직 없는 색을 먼저 고른다. 다 쓰였으면 아무거나. */
export function pickPaintColor(random: () => number = Math.random, taken: readonly string[] = []): PaintColor {
  const free = PAINT_COLORS.filter((c) => !taken.includes(c));
  const pool = free.length > 0 ? free : PAINT_COLORS;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}

/** 참여자의 색. 색을 저장하기 전에 칠한 사람은 id로 늘 같은 색을 정한다. */
export function colorOf(p: { id: string; color: string | null }): PaintColor {
  if (isPaintColor(p.color)) return p.color;
  let hash = 0;
  for (const ch of p.id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PAINT_COLORS[hash % PAINT_COLORS.length];
}
