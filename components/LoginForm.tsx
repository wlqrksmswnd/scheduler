"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNextPath } from "@/lib/account";
import { AuthFailure, signIn } from "@/lib/auth";
import { AuthShell, withNext } from "./AuthShell";
import { PasswordField } from "./PasswordField";
import { TextField } from "./ui/TextField";

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!username.trim() || !password) return setError("아이디나 비밀번호가 틀림");
    setError(null);
    setBusy(true);
    try {
      await signIn(username, password);
      router.replace(safeNextPath(next));
    } catch (err) {
      setError(
        err instanceof AuthFailure && err.code === "badCredentials"
          ? "아이디나 비밀번호가 틀림"
          : "잠깐 문제가 생김. 다시 해보셈",
      );
      setBusy(false);
    }
  };

  return (
    <AuthShell
      heading="로그인"
      onSubmit={submit}
      error={error}
      submitLabel="로그인"
      busyLabel="로그인하는 중…"
      busy={busy}
      crossLink={{ href: withNext("/signup", next), label: "계정 없으면 가입" }}
    >
      <TextField
        label="아이디"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        maxLength={40}
      />
      <PasswordField value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
    </AuthShell>
  );
}
