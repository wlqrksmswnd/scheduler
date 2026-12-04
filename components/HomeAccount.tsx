"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createdLabel } from "@/lib/account";
import { signOut } from "@/lib/auth";
import { forgetAllMe } from "@/lib/me";
import { listMyRooms } from "@/lib/repo";
import { isScheduleOver } from "@/lib/scheduleOver";
import type { Account, MyRoom } from "@/lib/types";
import { useAuth } from "@/lib/useAuth";
import { useNowMinute } from "@/lib/useToday";
import { IconChevronRight } from "./icons";
import { buttonClass } from "./ui/Button";

export function HomeAccount() {
  const auth = useAuth();
  if (auth.status === "loading") return <AccountSkeleton />;
  if (auth.status === "signedOut") return <SignedOut />;
  return <SignedIn user={auth.user} />;
}

function AccountSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <div className="h-12 rounded-lg bg-rule/70" />
      <div className="h-4 w-24 rounded bg-rule/70" />
    </div>
  );
}

function SignedOut() {
  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm text-ink">방 만들려면 로그인 필요함</p>
      <div className="flex gap-2">
        <Link href="/login" className={buttonClass("primary", "flex-1 no-underline")}>
          로그인
        </Link>
        <Link href="/signup" className={buttonClass("secondary", "flex-1 no-underline")}>
          가입
        </Link>
      </div>
    </section>
  );
}

function SignedIn({ user }: { user: Account }) {
  const [rooms, setRooms] = useState<MyRoom[] | null>(null);
  const now = useNowMinute();
  const [failed, setFailed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let alive = true;
    listMyRooms()
      .then((r) => alive && setRooms(r))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [user.id]);

  const out = async () => {
    setSigningOut(true);
    try {
      await signOut();
      forgetAllMe();
    } catch {
      setSigningOut(false);
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="min-w-0 truncate font-bold">{user.nickname}</span>
        <button
          type="button"
          onClick={out}
          disabled={signingOut}
          className="shrink-0 text-ink-soft underline decoration-[1.5px] underline-offset-4 disabled:opacity-50"
        >
          로그아웃
        </button>
      </div>

      <Link href="/new" className={buttonClass("primary", "w-full no-underline")}>
        방 만들기
      </Link>

      <div className="flex flex-col gap-2">
        <h2 className="text-base font-bold">내 방</h2>
        {failed ? (
          <p className="text-sm text-ink-soft">방 목록을 못 불러옴. 새로고침 해보셈</p>
        ) : rooms === null ? (
          <div aria-hidden className="h-16 rounded-lg bg-rule/70" />
        ) : rooms.length === 0 ? (
          <p className="text-sm text-ink-soft">아직 만든 방 없음. 첫 방 만들어 보셈</p>
        ) : (
          <ul className="overflow-hidden rounded-lg border-[1.5px] border-ink bg-memo">
            {rooms.map((r) => (
              <li key={r.id} className="border-b border-rule last:border-b-0">
                <Link
                  href={`/r/${r.id}`}
                  className="flex items-center gap-3 px-4 py-3.5 no-underline active:bg-paper"
                >
                  <span className="min-w-0 flex-1 truncate font-bold">{r.title}</span>
                  {now !== null && isScheduleOver(r.scheduleEnd, now) && (
                    <span className="shrink-0 rounded-full border border-ink bg-rule px-2 py-px text-[11px] font-bold">
                      일정 종료
                    </span>
                  )}
                  <span className="shrink-0 text-xs text-ink-soft tabular-nums">{createdLabel(r.createdAt)}</span>
                  <span className="shrink-0 text-ink-soft">
                    <IconChevronRight size={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
