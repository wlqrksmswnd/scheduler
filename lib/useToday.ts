"use client";

import { useSyncExternalStore } from "react";
import { todayKST } from "./slots";
import type { DateStr } from "./types";

const noopSubscribe = () => () => {};

/** 브라우저에서만 읽는 값. 서버 렌더링과 사전 렌더링 중에는 null이다. */
export function useClientValue<T extends string | boolean | number>(read: () => T): T | null {
  return useSyncExternalStore<T | null>(noopSubscribe, read, () => null);
}

/** 오늘(KST) 날짜. 사전 렌더링 중에는 현재 시각을 읽지 않도록 브라우저에서만 계산한다. */
export function useToday(): DateStr | null {
  return useClientValue(() => todayKST(new Date()));
}
