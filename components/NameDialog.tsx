"use client";

import { useEffect, useId, useState } from "react";
import { isValidName } from "@/lib/participants";
import { Button } from "./ui/Button";
import { TextField } from "./ui/TextField";

type Props = {
  onSubmit: (name: string) => void;
  onClose: () => void;
};

/** 로그인 안 한 사람이 방에 들어오면 먼저 이름을 묻는다. */
export function NameDialog({ onSubmit, onClose }: Props) {
  const headingId = useId();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidName(name)) return setError("이름 적어주셈 (20자까지)");
    onSubmit(name);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="w-full max-w-sm rounded-2xl border-[1.5px] border-ink bg-memo p-5 shadow-sticker"
      >
        <h2 id={headingId} className="text-xl font-black">
          이름이 뭐임?
        </h2>
        <p className="mt-1 text-sm text-ink-soft">단톡방에서 부르는 이름이면 됨</p>
        <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-4">
          <TextField
            label="내 이름"
            value={name}
            maxLength={20}
            autoFocus
            placeholder="전에 적은 이름 쓰면 이어서 고칠 수 있음"
            onChange={(e) => setName(e.target.value)}
            error={error}
          />
          <Button type="submit" className="w-full">
            들어가기
          </Button>
          <Button variant="quiet" onClick={onClose} className="self-center">
            구경만 하기
          </Button>
        </form>
      </div>
    </div>
  );
}
