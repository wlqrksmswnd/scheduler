import type { DateStr, Slots } from "./types";

export const SLOT_COUNT = 32;
/** 슬롯 0의 시작 시각(분). 10:00 */
const FIRST_SLOT_MINUTES = 600;
const SLOT_MINUTES = 30;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const DURATION_OPTIONS: number[] = Array.from({ length: 24 }, (_, i) => (i + 1) * 30);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parse(d: DateStr): Date {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day));
}

function format(date: Date): DateStr {
  return date.toISOString().slice(0, 10);
}

export function todayKST(now: Date): DateStr {
  return format(new Date(now.getTime() + KST_OFFSET_MS));
}

export function addDays(d: DateStr, n: number): DateStr {
  const date = parse(d);
  date.setUTCDate(date.getUTCDate() + n);
  return format(date);
}

export function addMonths(d: DateStr, n: number): DateStr {
  const date = parse(d);
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + n;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return format(new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay))));
}

export function maxSelectableDate(today: DateStr): DateStr {
  return addMonths(today, 2);
}

export function weekdayKo(d: DateStr): string {
  return WEEKDAYS[parse(d).getUTCDay()];
}

export function slotStartLabel(i: number): string {
  const minutes = (FIRST_SLOT_MINUTES + SLOT_MINUTES * i) % 1440;
  const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mm = String(minutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function dateLabel(d: DateStr): string {
  const date = parse(d);
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()} (${weekdayKo(d)})`;
}

export function rangeLabel(date: DateStr, start: number, end: number): string {
  return `${dateLabel(date)} ${slotStartLabel(start)}~${slotStartLabel(end)}`;
}

export function durationLabel(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m}분`;
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}

export function normalizeSlots(raw: unknown, today: DateStr): Slots {
  const result: Slots = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return result;
  const max = maxSelectableDate(today);
  for (const [date, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!DATE_RE.test(date) || date < today || date > max) continue;
    if (!Array.isArray(value)) continue;
    const indices = [
      ...new Set(value.filter((v): v is number => Number.isInteger(v) && v >= 0 && v < SLOT_COUNT)),
    ].sort((a, b) => a - b);
    if (indices.length > 0) result[date] = indices;
  }
  return result;
}

/** 누구든 칠한 날짜 중 가장 늦은 날. 아무도 칠하지 않았으면 null */
export function lastPaintedDate(list: Slots[]): DateStr | null {
  let last: DateStr | null = null;
  for (const slots of list) {
    for (const [date, idx] of Object.entries(slots)) {
      if (Array.isArray(idx) && idx.length > 0 && (last === null || date > last)) last = date;
    }
  }
  return last;
}

/** 칠한 날짜가 모두 오늘 전이면 일정이 끝난 방이다. 아무도 안 칠했으면 아직 아니다. */
export function isScheduleOver(lastDate: DateStr | null, today: DateStr): boolean {
  return lastDate !== null && lastDate < today;
}
