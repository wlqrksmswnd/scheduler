"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { getRoom } from "@/lib/repo";
import { isRoomCode, normalizeRoomCode } from "@/lib/roomCode";
import { Button } from "./ui/Button";
import { FieldError, fieldClass, labelClass } from "./ui/TextField";

/** 누구나 쓰는 코드 입장. 링크를 통째로 붙여 넣어도 받는다. */
export function RoomCodeForm() {
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const code = normalizeRoomCode(value);
    if (code.length !== 6) return setError("코드는 6자리임");
    // 6자리지만 코드에 안 쓰는 글자(0, O, 1, I, L)가 섞였으면 그런 방은 있을 수 없다.
    if (!isRoomCode(code)) return setError("그런 방 없음");
    setError(null);
    setBusy(true);
    try {
      const room = await getRoom(code);
      if (!room) {
        setError("그런 방 없음");
        setBusy(false);
        return;
      }
      router.push(`/r/${room.id}`);
    } catch {
      setError("잠깐 문제가 생김. 다시 해보셈");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelClass}>
        방 코드
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="K7M2QX"
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={200}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${fieldClass} min-w-0 flex-1 font-bold tracking-[0.2em] uppercase tabular-nums placeholder:font-normal placeholder:tracking-[0.2em]`}
        />
        <Button type="submit" variant="secondary" disabled={busy} className="shrink-0 px-5">
          입장
        </Button>
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </form>
  );
}
