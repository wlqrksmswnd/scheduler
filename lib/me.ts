import { useMemo, useSyncExternalStore } from "react";
import { isValidName, normalizeName } from "./participants";

/** 시간 칠할 때 쓰는 형광펜 색. 방에 들어온 사람마다 하나를 무작위로 집는다. */
export const PAINT_COLORS = [
  "#ffe14d", // 노랑
  "#ffb35c", // 주황
  "#b8e46a", // 연두
  "#7fd8be", // 민트
  "#8ccbff", // 하늘
  "#c6b0ff", // 라벤더
] as const;

export type PaintColor = (typeof PAINT_COLORS)[number];

/** 이 방에서 내가 쓰는 이름과 형광펜 색 */
export type Me = { name: string; color: PaintColor };

export function pickPaintColor(random: () => number = Math.random): PaintColor {
  const i = Math.min(PAINT_COLORS.length - 1, Math.floor(random() * PAINT_COLORS.length));
  return PAINT_COLORS[i];
}

const PREFIX = "scheduler:me:";
const key = (roomId: string) => `${PREFIX}${roomId}`;
const listeners = new Set<() => void>();

function readRaw(roomId: string): string | null {
  try {
    return localStorage.getItem(key(roomId));
  } catch {
    return null;
  }
}

export function parseMe(raw: string | null): Me | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as { name?: unknown; color?: unknown };
    if (typeof value.name !== "string" || !isValidName(value.name)) return null;
    const color = PAINT_COLORS.find((c) => c === value.color) ?? PAINT_COLORS[0];
    return { name: normalizeName(value.name), color };
  } catch {
    return null;
  }
}

export function loadMe(roomId: string): Me | null {
  return parseMe(readRaw(roomId));
}

export function saveMe(roomId: string, me: Me): void {
  try {
    localStorage.setItem(key(roomId), JSON.stringify(me));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key.startsWith(PREFIX)) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** 이 방에서 기억해 둔 나. 서버 렌더링 중에는 undefined, 기억한 게 없으면 null이다. */
export function useStoredMe(roomId: string): Me | null | undefined {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(roomId),
    () => undefined,
  );
  return useMemo(() => (raw === undefined ? undefined : parseMe(raw)), [raw]);
}
