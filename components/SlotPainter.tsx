"use client";

import { useRef } from "react";
import { SLOT_COUNT, dateLabel, slotStartLabel } from "@/lib/slots";
import type { DateStr } from "@/lib/types";

type Props = {
  date: DateStr;
  slots: number[];
  onChange: (slots: number[]) => void;
};

const AFTER_MIDNIGHT = 28; // 00:00
const SLOT_INDICES = Array.from({ length: SLOT_COUNT }, (_, i) => i);

function shortDate(date: DateStr) {
  const [, m, d] = date.split("-").map(Number);
  return `${m}/${d}`;
}

export function SlotPainter({ date, slots, onChange }: Props) {
  const selected = new Set(slots);
  // 드래그 중 상태: 칠하기/지우기 모드와 진행 중인 집합
  const drag = useRef<{ paint: boolean; set: Set<number>; pointerId: number } | null>(null);

  const emit = (set: Set<number>) => onChange([...set].sort((a, b) => a - b));

  const apply = (index: number) => {
    const d = drag.current;
    if (!d) return;
    const has = d.set.has(index);
    if (d.paint === has) return;
    if (d.paint) d.set.add(index);
    else d.set.delete(index);
    emit(d.set);
  };

  const slotFromPoint = (x: number, y: number): number | null => {
    const el = document.elementFromPoint?.(x, y)?.closest<HTMLElement>("[data-slot]");
    return el ? Number(el.dataset.slot) : null;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>, index: number) => {
    if (e.button !== 0) return;
    drag.current = { paint: !selected.has(index), set: new Set(selected), pointerId: e.pointerId };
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
    <div>
      <p className="mb-2 text-sm text-zinc-500">
        {dateLabel(date)} · 되는 시간을 손가락으로 문질러 칠해 주세요
      </p>
      <div className="flex select-none">
        {/* 라벨 열: 여기를 잡고 스크롤한다 */}
        <div className="w-14 shrink-0">
          {SLOT_INDICES.map((i) => (
            <div key={i} className="relative h-7">
              {i === AFTER_MIDNIGHT && (
                <span className="absolute -top-2 left-0 text-[10px] font-medium text-violet-500">다음 날</span>
              )}
              {i % 2 === 0 && (
                <span className="absolute top-0 right-2 -translate-y-1/2 text-xs tabular-nums text-zinc-400">
                  {i === 0 ? "" : slotStartLabel(i)}
                </span>
              )}
            </div>
          ))}
        </div>
        <div
          className="flex-1 touch-none overflow-hidden rounded-xl border border-zinc-200"
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
        >
          {SLOT_INDICES.map((i) => {
            const on = selected.has(i);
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
                className={`block h-7 w-full ${i % 2 === 1 ? "border-b border-zinc-200" : "border-b border-dashed border-zinc-100"} ${
                  i === AFTER_MIDNIGHT ? "border-t-2 border-t-violet-200" : ""
                } ${on ? "bg-violet-500" : "bg-white"}`}
              />
            );
          })}
        </div>
      </div>
      <p className="mt-1 text-right text-xs text-zinc-400">~ 02:00</p>
    </div>
  );
}
