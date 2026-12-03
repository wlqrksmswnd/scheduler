"use client";

import { useSyncExternalStore } from "react";
import { toAccount } from "./auth";
import { getSupabase } from "./supabase";
import type { AuthState } from "./types";

const LOADING: AuthState = { status: "loading" };
const SIGNED_OUT: AuthState = { status: "signedOut" };

// 스냅샷은 바뀔 때만 새 객체로 만든다. useSyncExternalStore는 같은 참조를 기대한다.
let snapshot: AuthState = LOADING;
let unsubscribe: (() => void) | null = null;
const listeners = new Set<() => void>();

function setSnapshot(next: AuthState) {
  const same =
    next.status === snapshot.status &&
    (next.status !== "signedIn" ||
      (snapshot.status === "signedIn" &&
        snapshot.user.id === next.user.id &&
        snapshot.user.nickname === next.user.nickname));
  if (same) return;
  snapshot = next;
  for (const l of listeners) l();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!unsubscribe) {
    try {
      // 구독하면 INITIAL_SESSION 이벤트로 저장된 세션을 먼저 알려준다.
      const { data } = getSupabase().auth.onAuthStateChange((_event, session) => {
        setSnapshot(session?.user ? { status: "signedIn", user: toAccount(session.user) } : SIGNED_OUT);
      });
      unsubscribe = () => data.subscription.unsubscribe();
    } catch {
      setSnapshot(SIGNED_OUT);
    }
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && unsubscribe) {
      unsubscribe();
      unsubscribe = null;
      snapshot = LOADING;
    }
  };
}

/** 방장 로그인 상태. 서버 렌더링 중에는 loading이다. */
export function useAuth(): AuthState {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => LOADING,
  );
}
