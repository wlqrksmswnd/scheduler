"use client";

import { useState } from "react";
import { maxSelectableDate } from "@/lib/slots";
import type { DateStr } from "@/lib/types";
import { IconChevronRight } from "./icons";

const WEEKDAY_HEADERS = ["일", "월", "화", "수", "목", "금", "토"];

type Props = {
  today: DateStr;
  selected: DateStr[];
  onToggle: (date: DateStr) => void;
  /** 고른 날짜 동그라미 색. 없으면 노랑 */
  color?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function DatePicker({ today, selected, onToggle, color }: Props) {
  const max = maxSelectableDate(today);
  const [ty, tm] = today.split("-").map(Number);
  const [my, mm] = max.split("-").map(Number);
  const [view, setView] = useState({ y: ty, m: tm }); // m: 1..12

  const monthIndex = (y: number, m: number) => y * 12 + m;
  const canPrev = monthIndex(view.y, view.m) > monthIndex(ty, tm);
  const canNext = monthIndex(view.y, view.m) < monthIndex(my, mm);
  const shift = (delta: number) => {
    const idx = monthIndex(view.y, view.m) - 1 + delta;
    setView({ y: Math.floor(idx / 12), m: (idx % 12) + 1 });
  };

  const firstWeekday = new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
  const selectedSet = new Set(selected);

  return (
    <div className="rounded-lg border-[1.5px] border-ink bg-memo p-3">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="이전 달"
          disabled={!canPrev}
          onClick={() => shift(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink active:bg-rule disabled:opacity-25"
        >
          <span className="rotate-180">
            <IconChevronRight size={20} />
          </span>
        </button>
        <span className="font-bold tabular-nums">
          {view.y}년 {view.m}월
        </span>
        <button
          type="button"
          aria-label="다음 달"
          disabled={!canNext}
          onClick={() => shift(1)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink active:bg-rule disabled:opacity-25"
        >
          <IconChevronRight size={20} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-ink-soft">
        {WEEKDAY_HEADERS.map((w, i) => (
          <span key={w} className={i === 0 || i === 6 ? "font-bold text-ink" : undefined}>
            {w}
          </span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: firstWeekday }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const date = `${view.y}-${pad(view.m)}-${pad(day)}`;
          const disabled = date < today || date > max;
          const isSelected = selectedSet.has(date);
          return (
            <button
              key={date}
              type="button"
              aria-label={`${view.m}월 ${day}일`}
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() => onToggle(date)}
              style={isSelected && color ? { backgroundColor: color } : undefined}
              className={`aspect-square rounded-full text-sm tabular-nums transition-colors ${
                isSelected
                  ? "bg-hl font-bold text-ink"
                  : disabled
                    ? "text-ink-soft/40"
                    : "text-ink active:bg-rule"
              } ${date === today ? "ring-[1.5px] ring-ink ring-inset" : ""}`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
