"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { pickPaintColor, saveMe } from "@/lib/me";
import { createRoom } from "@/lib/repo";
import { isValidName, normalizeName } from "@/lib/participants";
import { normalizeSlots } from "@/lib/slots";
import { useToday } from "@/lib/useToday";
import type { Slots } from "@/lib/types";
import { AvailabilityEditor } from "./AvailabilityEditor";
import { RoomInfoFields, validateRoomInfo, type RoomInfoDraft } from "./RoomInfoFields";
import { Button } from "./ui/Button";
import { FieldError, TextField } from "./ui/TextField";

export function CreateRoomForm({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const today = useToday();
  const [draft, setDraft] = useState<RoomInfoDraft>({ title: "", description: "", duration: "" });
  const [name, setName] = useState(defaultName);
  const [slots, setSlots] = useState<Slots>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [color] = useState(() => pickPaintColor());

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!today || submitting) return;
    const cleanSlots = normalizeSlots(slots, today);
    const checked = validateRoomInfo(draft);
    if (!checked.ok) return setError(checked.error);
    if (!isValidName(name)) return setError("이름 적어주셈 (20자까지)");
    if (Object.keys(cleanSlots).length === 0) return setError("되는 시간 하나 이상 칠해주셈");
    setError(null);
    setSubmitting(true);
    try {
      const host = { name: normalizeName(name), slots: cleanSlots, color };
      const { room } = await createRoom(checked.info, host);
      // 방장도 방에 들어가면 같은 이름과 색으로 이어서 칠한다.
      saveMe(room.id, { name: host.name, color });
      router.push(`/r/${room.id}?created=1`);
    } catch {
      setError("방 못 만듦. 다시 해보셈");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-10" noValidate>
      <RoomInfoFields value={draft} onChange={setDraft} />

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">내 되는 시간</h2>
        <TextField
          label="내 이름"
          value={name}
          maxLength={20}
          placeholder="친구들이 알아볼 이름"
          onChange={(e) => setName(e.target.value)}
        />
        {today ? (
          <AvailabilityEditor value={slots} onChange={setSlots} today={today} color={color} />
        ) : (
          <div className="h-80 rounded-lg bg-rule/70" />
        )}
      </section>

      <div className="sticky bottom-0 -mx-5 border-t-[1.5px] border-ink bg-paper px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {error && (
          <div className="mb-2">
            <FieldError>{error}</FieldError>
          </div>
        )}
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? "만드는 중…" : "방 만들기"}
        </Button>
      </div>
    </form>
  );
}
