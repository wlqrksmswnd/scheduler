"use client";

import { useSyncExternalStore } from "react";
import { todayKST } from "./slots";
import type { DateStr } from "./types";

const noopSubscribe = () => () => {};

/** 브라우저에서만 읽는 값. 서버 렌더링과 사전 렌더링 중에는 null이다. */
export function useClientValue<T extends string | boolean | number>(read: () => T): T | null {
  return useSyncExternalStore<T | null>(noopSubscribe, read, () => null);
}

/** 지금 시각(ms)을 분 단위로 내린 값. 렌더할 때마다 값이 흔들리지 않게 분 단위로 맞춘다. */
export function useNowMinute(): number | null {
  return useClientValue(() => Math.floor(Date.now() / 60_000) * 60_000);
}

/** 오늘(KST) 날짜. 사전 렌더링 중에는 현재 시각을 읽지 않도록 브라우저에서만 계산한다. */
export function useToday(): DateStr | null {
  return useClientValue(() => todayKST(new Date()));
}
