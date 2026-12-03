"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { JOINED_USERNAME_KEY, isValidPassword, isValidUsername, normalizeUsername } from "@/lib/account";
import { AuthFailure, signOut, signUp } from "@/lib/auth";
import { isValidName } from "@/lib/participants";
import { AuthShell, withNext } from "./AuthShell";
import { PasswordField } from "./PasswordField";
import { TextField } from "./ui/TextField";

export function SignupForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [username, setUsername] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!isValidUsername(normalizeUsername(username))) return setError("아이디는 영문 소문자, 숫자, _로 4~20자임");
    if (!isValidName(nickname)) return setError("닉네임 적어주셈 (20자까지)");
    if (!isValidPassword(password)) return setError("비밀번호는 6자 이상임");
    setError(null);
    setBusy(true);
    try {
      await signUp(username, nickname, password);
      // 가입하면 바로 로그인된 상태가 되지만, 로그인 화면에서 직접 들어오게 한다.
      await signOut().catch(() => {});
      try {
        sessionStorage.setItem(JOINED_USERNAME_KEY, normalizeUsername(username));
      } catch {}
      const login = withNext("/login", next);
      router.replace(`${login}${login.includes("?") ? "&" : "?"}joined=1`);
    } catch (err) {
      setError(
        err instanceof AuthFailure && err.code === "taken" ? "이미 있는 아이디임" : "잠깐 문제가 생김. 다시 해보셈",
      );
      setBusy(false);
    }
  };

  return (
    <AuthShell
      heading="가입"
      onSubmit={submit}
      error={error}
      submitLabel="가입하기"
      busyLabel="가입하는 중…"
      busy={busy}
      crossLink={{ href: withNext("/login", next), label: "이미 계정 있으면 로그인" }}
    >
      <TextField
        label="아이디"
        hint="영문 소문자, 숫자, _ 4~20자"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        maxLength={40}
      />
      <TextField
        label="닉네임"
        hint="방 만들 때 내 이름으로 들어감"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        autoComplete="nickname"
        maxLength={40}
      />
      <PasswordField value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
    </AuthShell>
  );
}
