"use client";

import { useEffect, useState } from "react";
import { todayKST } from "./slots";
import type { DateStr } from "./types";

/**
 * 오늘(KST) 날짜. 서버 사전 렌더링 중에는 현재 시각을 읽지 않도록 브라우저에서만 계산한다.
 * 첫 렌더에서는 null이다.
 */
export function useToday(): DateStr | null {
  const [today, setToday] = useState<DateStr | null>(null);
  useEffect(() => {
    setToday(todayKST(new Date()));
  }, []);
  return today;
}
