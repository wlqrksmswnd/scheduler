"use client";

import { useState } from "react";
import { maxSelectableDate } from "@/lib/slots";
import type { DateStr } from "@/lib/types";

const WEEKDAY_HEADERS = ["일", "월", "화", "수", "목", "금", "토"];

type Props = {
  today: DateStr;
  selected: DateStr[];
  onToggle: (date: DateStr) => void;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function DatePicker({ today, selected, onToggle }: Props) {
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
    <div className="rounded-2xl border border-zinc-200 p-3">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="이전 달"
          disabled={!canPrev}
          onClick={() => shift(-1)}
          className="h-9 w-9 rounded-full text-lg text-zinc-600 disabled:opacity-25"
        >
          ‹
        </button>
        <span className="font-semibold">
          {view.y}년 {view.m}월
        </span>
        <button
          type="button"
          aria-label="다음 달"
          disabled={!canNext}
          onClick={() => shift(1)}
          className="h-9 w-9 rounded-full text-lg text-zinc-600 disabled:opacity-25"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-zinc-400">
        {WEEKDAY_HEADERS.map((w, i) => (
          <span key={w} className={i === 0 ? "text-rose-400" : i === 6 ? "text-sky-500" : undefined}>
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
              className={`aspect-square rounded-full text-sm transition-colors ${
                isSelected
                  ? "bg-violet-600 font-semibold text-white"
                  : disabled
                    ? "text-zinc-300"
                    : "text-zinc-800 active:bg-violet-100"
              } ${date === today && !isSelected ? "ring-1 ring-violet-300" : ""}`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
