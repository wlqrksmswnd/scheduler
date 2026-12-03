"use client";

import { useState } from "react";
import { dateLabel } from "@/lib/slots";
import type { DateStr, Slots } from "@/lib/types";
import { DatePicker } from "./DatePicker";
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
        <h3 className="mb-2 text-sm font-semibold text-zinc-700">1. 되는 날짜를 모두 골라 주세요</h3>
        <DatePicker today={today} selected={dates} onToggle={toggleDate} />
      </div>
      {current && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-zinc-700">2. 날짜마다 되는 시간을 칠해 주세요</h3>
          <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {dates.map((d) => {
              const filled = value[d].length > 0;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setActive(d)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${
                    d === current
                      ? "border-violet-600 bg-violet-600 text-white"
                      : filled
                        ? "border-violet-300 bg-violet-50 text-violet-700"
                        : "border-zinc-300 text-zinc-600"
                  }`}
                >
                  {dateLabel(d)}
                  {filled && d !== current ? " ✓" : ""}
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
