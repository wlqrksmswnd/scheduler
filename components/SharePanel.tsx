"use client";

import { useEffect, useRef, useState } from "react";
import { useClientValue } from "@/lib/useToday";

type Props = { url: string; title: string };

export function SharePanel({ url, title }: Props) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const canShare = useClientValue(() => typeof navigator.share === "function");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === "manual") inputRef.current?.select();
  }, [status]);

  const copy = async () => {
    try {
      if (!navigator.clipboard) throw new Error("no clipboard");
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  };

  const share = async () => {
    try {
      await navigator.share({ title, text: `${title} · 가능한 시간을 골라줘`, url });
    } catch {
      // 사용자가 취소한 경우 등은 무시한다
    }
  };

  return (
    <div className="rounded-2xl bg-violet-50 p-4">
      <p className="mb-3 text-sm font-medium text-violet-900">이 링크를 단톡방에 공유하세요</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={copy}
          className="flex-1 rounded-xl bg-violet-600 py-3 font-semibold text-white active:bg-violet-700"
        >
          링크 복사
        </button>
        {canShare && (
          <button
            type="button"
            onClick={share}
            className="flex-1 rounded-xl border border-violet-300 bg-white py-3 font-semibold text-violet-700"
          >
            공유하기
          </button>
        )}
      </div>
      {status === "copied" && <p className="mt-2 text-sm text-violet-700">복사했어요!</p>}
      {status === "manual" && (
        <div className="mt-3">
          <input
            ref={inputRef}
            readOnly
            value={url}
            // iOS(카톡 인앱 포함)는 사용자 탭 안에서 setSelectionRange를 불러야 선택이 잡힌다.
            onFocus={(e) => e.currentTarget.setSelectionRange(0, url.length)}
            onClick={(e) => e.currentTarget.setSelectionRange(0, url.length)}
            className="w-full rounded-lg border border-violet-200 bg-white px-3 py-2 text-sm select-all"
          />
          <p className="mt-1 text-sm text-violet-700">길게 눌러 복사해 주세요</p>
        </div>
      )}
    </div>
  );
}
