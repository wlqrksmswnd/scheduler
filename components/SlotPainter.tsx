"use client";

import { useRef } from "react";
import { paintBetween } from "@/lib/paint";
import { SLOT_COUNT, dateLabel, slotStartLabel } from "@/lib/slots";
import type { DateStr } from "@/lib/types";

type Props = {
  date: DateStr;
  slots: number[];
  onChange: (slots: number[]) => void;
  /** 내 형광펜 색 */
  color?: string;
};

const AFTER_MIDNIGHT = 28; // 00:00
const SLOT_INDICES = Array.from({ length: SLOT_COUNT }, (_, i) => i);

function shortDate(date: DateStr) {
  const [, m, d] = date.split("-").map(Number);
  return `${m}/${d}`;
}

export function SlotPainter({ date, slots, onChange, color }: Props) {
  const selected = new Set(slots);
  // 드래그 중 상태: 칠하기/지우기 모드와 진행 중인 집합
  const drag = useRef<{ paint: boolean; set: Set<number>; pointerId: number; last: number } | null>(null);

  const emit = (set: Set<number>) => onChange([...set].sort((a, b) => a - b));

  const apply = (index: number) => {
    const d = drag.current;
    if (!d) return;
    const before = d.set.size;
    paintBetween(d.set, d.last, index, d.paint);
    d.last = index;
    if (d.set.size !== before) emit(d.set);
  };

  const slotFromPoint = (x: number, y: number): number | null => {
    const el = document.elementFromPoint?.(x, y)?.closest<HTMLElement>("[data-slot]");
    return el ? Number(el.dataset.slot) : null;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>, index: number) => {
    if (e.button !== 0) return;
    drag.current = { paint: !selected.has(index), set: new Set(selected), pointerId: e.pointerId, last: index };
    apply(index);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.pointerId !== e.pointerId) return;
    const index = slotFromPoint(e.clientX, e.clientY);
    if (index !== null) apply(index);
  };

  const endDrag = () => {
    drag.current = null;
  };

  const onClick = (e: React.MouseEvent, index: number) => {
    // 포인터 탭은 pointerdown에서 이미 처리했다. detail === 0은 키보드로 누른 경우다.
    if (e.detail !== 0) return;
    const set = new Set(selected);
    if (set.has(index)) set.delete(index);
    else set.add(index);
    emit(set);
  };

  return (
    <div data-testid="slot-painter" style={color ? ({ "--paint": color } as React.CSSProperties) : undefined}>
      <p className="mb-2 text-sm">
        <span className="font-bold tabular-nums">{dateLabel(date)}</span>
        <span className="text-ink-soft"> · 손가락으로 문질러서 칠하면 됨. 스크롤은 왼쪽 시간 줄 잡고</span>
      </p>
      <div className="flex select-none">
        {/* 라벨 열: 여기를 잡고 스크롤한다. 칠하는 칸과 다른 띠로 보이게 여백선을 긋는다. */}
        <div className="mr-2 w-12 shrink-0 border-r-[1.5px] border-dashed border-ink-soft/60">
          {SLOT_INDICES.map((i) => (
            <div key={i} className="relative h-7">
              {i === AFTER_MIDNIGHT && (
                <span className="absolute top-[9px] right-2 text-[10px] font-bold text-ink">다음 날</span>
              )}
              {i % 2 === 0 && (
                <span
                  className={`absolute right-2 text-xs tabular-nums text-ink-soft ${i === 0 ? "top-0" : "top-0 -translate-y-1/2"}`}
                >
                  {slotStartLabel(i)}
                </span>
              )}
            </div>
          ))}
          <div className="relative h-0">
            <span className="absolute right-2 -translate-y-1/2 text-xs tabular-nums text-ink-soft">02:00</span>
          </div>
        </div>
        <div
          className="flex-1 touch-none overflow-hidden rounded-lg border-[1.5px] border-ink bg-memo"
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
        >
          {SLOT_INDICES.map((i) => {
            const on = selected.has(i);
            // 이어 칠한 구간의 처음과 끝은 형광펜 끝처럼 둥글고 살짝 비스듬하다.
            const capTop = on && !selected.has(i - 1);
            const capBottom = on && !selected.has(i + 1);
            return (
              <button
                key={i}
                type="button"
                data-slot={i}
                aria-label={`${shortDate(date)} ${slotStartLabel(i)}`}
                aria-pressed={on}
                onPointerDown={(e) => {
                  e.currentTarget.releasePointerCapture?.(e.pointerId);
                  onPointerDown(e, i);
                }}
                onClick={(e) => onClick(e, i)}
                className={`relative block h-7 w-full ${i % 2 === 1 ? "border-b border-rule" : "border-b border-dashed border-rule/60"} ${
                  i === AFTER_MIDNIGHT ? "border-t-[1.5px] border-dashed border-t-ink-soft" : ""
                }`}
              >
                {on && (
                  <span
                    aria-hidden
                    className={`hl-stroke pointer-events-none absolute inset-x-[6%] ${capTop ? "top-[3px] hl-cap-top" : "-top-px"} ${
                      capBottom ? "bottom-[3px] hl-cap-bottom" : "-bottom-px"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
