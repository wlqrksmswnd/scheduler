"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRoom } from "@/lib/repo";
import { isValidName, normalizeName } from "@/lib/participants";
import { DURATION_OPTIONS, durationLabel, normalizeSlots } from "@/lib/slots";
import { useToday } from "@/lib/useToday";
import type { Slots } from "@/lib/types";
import { AvailabilityEditor } from "./AvailabilityEditor";

const inputClass =
  "w-full rounded-xl border border-zinc-300 px-3 py-3 text-base outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

export function CreateRoomForm() {
  const router = useRouter();
  const today = useToday();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [name, setName] = useState("");
  const [slots, setSlots] = useState<Slots>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!today) return;
    const cleanSlots = normalizeSlots(slots, today);
    if (!title.trim()) return setError("방 제목을 적어주세요");
    if (!isValidName(name)) return setError("이름을 적어주세요 (20자 이내)");
    if (Object.keys(cleanSlots).length === 0) return setError("가능한 시간을 하나 이상 칠해주세요");
    setError(null);
    setSubmitting(true);
    try {
      const { room } = await createRoom(
        {
          title: title.trim(),
          description: description.trim() || null,
          durationMinutes: duration ? Number(duration) : null,
        },
        { name: normalizeName(name), slots: cleanSlots },
      );
      router.push(`/r/${room.id}?created=1`);
    } catch {
      setError("방을 만들지 못했어요. 다시 시도해 주세요");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <section className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-zinc-700">방 제목</span>
          <input
            className={inputClass}
            value={title}
            maxLength={40}
            placeholder="예: 연말 송년회"
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-zinc-700">설명 (선택)</span>
          <input
            className={inputClass}
            value={description}
            maxLength={100}
            placeholder="예: 고기 먹자"
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-zinc-700">같이 놀 시간 (선택)</span>
          <select className={inputClass} value={duration} onChange={(e) => setDuration(e.target.value)}>
            <option value="">정하지 않음</option>
            {DURATION_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {durationLabel(m)}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="flex flex-col gap-4 border-t border-zinc-100 pt-6">
        <h2 className="text-lg font-bold">내 가능한 시간</h2>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-zinc-700">내 이름</span>
          <input
            className={inputClass}
            value={name}
            maxLength={20}
            placeholder="친구들이 알아볼 이름"
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {today ? (
          <AvailabilityEditor value={slots} onChange={setSlots} today={today} />
        ) : (
          <div className="h-80 animate-pulse rounded-2xl bg-zinc-100" />
        )}
      </section>

      <div className="sticky bottom-0 -mx-4 border-t border-zinc-100 bg-white/95 px-4 py-3 backdrop-blur">
        {error && (
          <p role="alert" className="mb-2 text-sm font-medium text-rose-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-violet-600 py-3.5 text-base font-bold text-white active:bg-violet-700 disabled:opacity-50"
        >
          {submitting ? "만드는 중…" : "방 만들기"}
        </button>
      </div>
    </form>
  );
}
