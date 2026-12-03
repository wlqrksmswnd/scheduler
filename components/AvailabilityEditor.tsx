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
};

export function AvailabilityEditor({ value, onChange, today }: Props) {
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
        <DatePicker today={today} selected={dates} onToggle={toggleDate} />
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
                  className={`flex shrink-0 items-center gap-1 rounded-full border-[1.5px] px-3 py-1.5 text-sm tabular-nums ${
                    d === current
                      ? "border-ink bg-hl font-bold text-ink"
                      : filled
                        ? "border-ink bg-memo text-ink"
                        : "border-rule bg-memo text-ink-soft"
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
            onChange={(slots) => onChange({ ...value, [current]: slots })}
          />
        </div>
      )}
    </div>
  );
}
