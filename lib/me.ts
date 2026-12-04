import { useMemo, useSyncExternalStore } from "react";
import { PAINT_COLORS, type PaintColor } from "./paintColors";
import { isValidName, normalizeName } from "./participants";

export {
  PAINT_COLORS,
  colorDistance,
  colorOf,
  contrastWithInk,
  isPaintColor,
  pickPaintColor,
  type PaintColor,
} from "./paintColors";

/** 이 방에서 내가 쓰는 이름과 형광펜 색 */
export type Me = { name: string; color: PaintColor };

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

/**
 * 이 기기에서 방마다 기억해 둔 이름을 모두 잊는다. 로그아웃할 때 쓴다.
 * 안 그러면 로그아웃한 뒤에도 방에 들어가면 방장 이름으로 칠하게 된다.
 */
export function forgetAllMe(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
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
