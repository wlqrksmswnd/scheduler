/**
 * 시간 칠할 때 쓰는 형광펜 색. 한 방 최대 20명이 모두 다른 색을 받는다.
 * 어느 두 색도 OKLab 거리 0.09 이상 떨어져 있고, 흑연 글자와 4.5:1 대비를 넘는다(tests/me.test.ts).
 * 앞의 6색은 처음부터 쓰던 색이라 순서를 바꾸지 않는다. DB check 제약(0004)과 같은 목록이다.
 */
export const PAINT_COLORS = [
  "#ffe14d", // 노랑
  "#ffb35c", // 주황
  "#b8e46a", // 연두
  "#7fd8be", // 민트
  "#8ccbff", // 하늘
  "#c6b0ff", // 라벤더
  "#faa6b0", // 연분홍
  "#fc7182", // 다홍
  "#f87f02", // 귤
  "#b3a90f", // 겨자
  "#5dd41c", // 초록
  "#33c082", // 에메랄드
  "#19fdb0", // 형광 민트
  "#9cfbfe", // 아쿠아
  "#1db8ce", // 청록
  "#77a2fc", // 파랑
  "#c77efd", // 보라
  "#ffcafe", // 벚꽃
  "#cc8cbd", // 자두
  "#ff63ce", // 형광 분홍
] as const;

export type PaintColor = (typeof PAINT_COLORS)[number];

export function isPaintColor(value: unknown): value is PaintColor {
  return PAINT_COLORS.some((c) => c === value);
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

function oklab(hex: string): [number, number, number] {
  const [r, g, b] = channels(hex).map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** 눈으로 느끼는 색 차이(OKLab 거리). 0.02쯤이 겨우 구분되고 0.09면 나란히 놓고 확실히 다르다. */
export function colorDistance(a: string, b: string): number {
  const [x, y] = [oklab(a), oklab(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** 흑연(ink) 글자와의 명암 대비 */
export function contrastWithInk(hex: string): number {
  const [a, b] = [luminance(hex), luminance("#3a3530")];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * 방에 들어온 사람의 형광펜을 고른다. 아직 아무도 안 쓴 색 중, 이미 있는 색들과 가장 멀리 떨어진 쪽에서 무작위로 고른다.
 * 그래서 사람이 적을수록 서로 확 다른 색을 받는다. 20색을 다 쓰면 아무거나 고른다.
 */
export function pickPaintColor(random: () => number = Math.random, taken: readonly string[] = []): PaintColor {
  const free = PAINT_COLORS.filter((c) => !taken.includes(c));
  const pool = free.length > 0 ? free : [...PAINT_COLORS];
  const others = taken.filter(isPaintColor);
  let choices: PaintColor[] = pool;
  if (others.length > 0 && free.length > 0) {
    const room = (c: string) => Math.min(...others.map((t) => colorDistance(c, t)));
    const best = Math.max(...pool.map(room));
    choices = pool.filter((c) => room(c) >= best * 0.85);
  }
  return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))];
}

/** 참여자의 색. 색을 저장하기 전에 칠한 사람은 id로 늘 같은 색을 정한다. */
export function colorOf(p: { id: string; color: string | null }): PaintColor {
  if (isPaintColor(p.color)) return p.color;
  let hash = 0;
  for (const ch of p.id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PAINT_COLORS[hash % PAINT_COLORS.length];
}
