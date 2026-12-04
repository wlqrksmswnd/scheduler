import Link from "next/link";
import type { FormEvent, ReactNode } from "react";
import { BackLink, TopBar } from "./ui/BackLink";
import { Button } from "./ui/Button";
import { FieldError } from "./ui/TextField";

/** 가입과 로그인이 함께 쓰는 틀. 주 버튼은 저장 막대처럼 화면 아래에 붙는다. */
export function AuthShell({
  heading,
  onSubmit,
  error,
  submitLabel,
  busyLabel,
  busy,
  crossLink,
  children,
}: {
  heading: string;
  onSubmit: (e: FormEvent) => void;
  error: string | null;
  submitLabel: string;
  busyLabel: string;
  busy: boolean;
  crossLink: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6 pb-32">
      <TopBar back={<BackLink href="/">메인으로</BackLink>} />
      <h1 className="mt-6 text-2xl font-black">{heading}</h1>
      <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-5">
        {children}
        {error && <FieldError>{error}</FieldError>}
        <Link href={crossLink.href} className="self-start text-sm text-ink underline decoration-[1.5px]">
          {crossLink.label}
        </Link>
        <div className="fixed inset-x-0 bottom-0 border-t-[1.5px] border-ink bg-paper px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-md">
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? busyLabel : submitLabel}
            </Button>
          </div>
        </div>
      </form>
    </main>
  );
}

export function withNext(path: string, next: string | null): string {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}
