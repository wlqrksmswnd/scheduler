"use client";

import { useState, type InputHTMLAttributes } from "react";
import { IconEye, IconEyeOff } from "./icons";
import { TextField } from "./ui/TextField";

export function PasswordField(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { error?: string | null }) {
  const [shown, setShown] = useState(false);
  return (
    <TextField
      label="비밀번호"
      type={shown ? "text" : "password"}
      {...props}
      trailing={
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? "비밀번호 숨기기" : "비밀번호 보기"}
          aria-pressed={shown}
          className="flex h-10 w-10 items-center justify-center rounded-md text-ink-soft active:text-ink"
        >
          {shown ? <IconEyeOff size={20} /> : <IconEye size={20} />}
        </button>
      }
    />
  );
}
