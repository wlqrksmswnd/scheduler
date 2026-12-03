"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AutoSaveStatus = "idle" | "saving" | "saved" | "error";

/** 칠하고 이만큼 멈추면 저장한다 */
export const AUTOSAVE_DELAY_MS = 700;

/**
 * 마지막 변경만 모아 두었다가 잠깐 멈추면 한 번에 저장한다.
 * 저장 중에 또 바뀌면 끝난 뒤 이어서 저장하고, 화면을 떠날 때는 기다리지 않고 바로 저장한다.
 */
export function useAutoSave<Job, Result>(save: (job: Job) => Promise<Result>, onSaved: (result: Result) => void) {
  const [status, setStatus] = useState<AutoSaveStatus>("idle");
  const pending = useRef<Job | null>(null);
  const inflight = useRef<Promise<unknown> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({ save, onSaved });
  useEffect(() => {
    latest.current = { save, onSaved };
  });

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  /** 모아 둔 변경을 지금 저장한다. 실패하면 false */
  const flush = useCallback(async (): Promise<boolean> => {
    clearTimer();
    for (;;) {
      if (inflight.current) {
        await inflight.current;
        continue;
      }
      const job = pending.current;
      if (job === null) return true;
      pending.current = null;
      setStatus("saving");
      const run = latest.current.save(job);
      inflight.current = run.then(
        () => {},
        () => {},
      );
      try {
        const result = await run;
        latest.current.onSaved(result);
        setStatus(pending.current === null ? "saved" : "saving");
      } catch {
        // 실패한 변경은 버리지 않는다. 그사이 더 새 변경이 있으면 그걸 남긴다.
        if (pending.current === null) pending.current = job;
        setStatus("error");
        return false;
      } finally {
        inflight.current = null;
      }
    }
  }, []);

  /** 저장할 변경을 맡긴다. null이면 맡긴 걸 취소한다. */
  const schedule = useCallback(
    (job: Job | null) => {
      pending.current = job;
      clearTimer();
      if (job === null) return;
      timer.current = setTimeout(() => void flush(), AUTOSAVE_DELAY_MS);
    },
    [flush],
  );

  // 앱을 바꾸거나 창을 닫거나 다른 화면으로 가면 바로 저장한다.
  useEffect(() => {
    const now = () => void flush();
    const onHidden = () => document.visibilityState === "hidden" && now();
    window.addEventListener("pagehide", now);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("pagehide", now);
      document.removeEventListener("visibilitychange", onHidden);
      now();
    };
  }, [flush]);

  return { status, schedule, flush };
}
