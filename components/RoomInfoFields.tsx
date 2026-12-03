"use client";

import { useId } from "react";
import { DURATION_OPTIONS, durationLabel } from "@/lib/slots";
import type { RoomInfo } from "@/lib/types";
import { IconChevronRight } from "./icons";
import { TextField, fieldClass, labelClass } from "./ui/TextField";

/** 입력 중인 방 정보. duration은 셀렉트 값이라 문자열이고 ""이면 정하지 않음이다. */
export type RoomInfoDraft = { title: string; description: string; duration: string };

export function roomInfoDraft(info: RoomInfo): RoomInfoDraft {
  return {
    title: info.title,
    description: info.description ?? "",
    duration: info.durationMinutes ? String(info.durationMinutes) : "",
  };
}

export function validateRoomInfo(d: RoomInfoDraft): { ok: true; info: RoomInfo } | { ok: false; error: string } {
  const title = d.title.trim();
  if (!title) return { ok: false, error: "방 제목 적어주셈" };
  return {
    ok: true,
    info: {
      title,
      description: d.description.trim() || null,
      durationMinutes: d.duration ? Number(d.duration) : null,
    },
  };
}

/** 방 만들기와 방 설정이 같이 쓰는 칸들 */
export function RoomInfoFields({ value, onChange }: { value: RoomInfoDraft; onChange: (d: RoomInfoDraft) => void }) {
  const durationId = useId();
  const set = (patch: Partial<RoomInfoDraft>) => onChange({ ...value, ...patch });
  return (
    <div className="flex flex-col gap-4">
      <TextField
        label="방 제목"
        value={value.title}
        maxLength={40}
        placeholder="예: 연말 송년회"
        onChange={(e) => set({ title: e.target.value })}
      />
      <TextField
        label="설명 (선택)"
        value={value.description}
        maxLength={100}
        placeholder="예: 고기 먹자"
        onChange={(e) => set({ description: e.target.value })}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={durationId} className={labelClass}>
          같이 놀 시간 (선택)
        </label>
        <div className="relative">
          <select
            id={durationId}
            className={`${fieldClass} appearance-none pr-10`}
            value={value.duration}
            onChange={(e) => set({ duration: e.target.value })}
          >
            <option value="">정하지 않음</option>
            {DURATION_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {durationLabel(m)}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <span className="rotate-90">
              <IconChevronRight size={18} />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
