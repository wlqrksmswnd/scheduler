"use client";

import { useState } from "react";
import { dateLabel } from "@/lib/slots";
import type { DateStr, Slots } from "@/lib/types";
import { DatePicker } from "./DatePicker";
import { IconCheck } from "./icons";
import { SlotPainter } from "./SlotPainter";

type Props = {
  value: Slots;
  onChange: (slots: Slots) => void;
  today: DateStr;
  /** 내 형광펜 색. 칠한 칸과 지금 칠하는 날짜 칩에 쓴다 */
  color?: string;
};

export function AvailabilityEditor({ value, onChange, today, color }: Props) {
  const dates = Object.keys(value).sort();
  const [active, setActive] = useState<DateStr | null>(null);
  const current = active && value[active] ? active : (dates[0] ?? null);

  const toggleDate = (date: DateStr) => {
    if (date in value) {
      const next = { ...value };
      delete next[date];
      onChange(next);
    } else {
      onChange({ ...value, [date]: [] });
      setActive(date);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="mb-2 text-sm font-bold">1. 되는 날짜 다 고르기</h3>
        <DatePicker today={today} selected={dates} onToggle={toggleDate} color={color} />
      </div>
      {current && (
        <div>
          <h3 className="mb-2 text-sm font-bold">2. 날짜마다 되는 시간 칠하기</h3>
          <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {dates.map((d) => {
              const filled = value[d].length > 0;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setActive(d)}
                  aria-pressed={d === current}
                  style={d === current && color ? { backgroundColor: color } : undefined}
                  className={`flex shrink-0 items-center gap-1 rounded-full border-[1.5px] px-3 py-1.5 text-sm tabular-nums ${
                    d === current
                      ? "border-ink bg-hl font-bold text-ink"
                      : "border-ink bg-memo text-ink"
                  }`}
                >
                  {dateLabel(d)}
                  {filled && d !== current && <IconCheck size={14} />}
                </button>
              );
            })}
          </div>
          <SlotPainter
            key={current}
            date={current}
            slots={value[current]}
            color={color}
            onChange={(slots) => onChange({ ...value, [current]: slots })}
          />
        </div>
      )}
    </div>
  );
}
