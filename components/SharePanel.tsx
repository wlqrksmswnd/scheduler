"use client";

import { useEffect, useRef, useState } from "react";
import { useClientValue } from "@/lib/useToday";
import { IconCheck, IconCopy, IconLink, IconShare } from "./icons";
import { Button } from "./ui/Button";

type Props = { url: string; code: string; title: string };
type Copied = "link" | "code";

export function SharePanel({ url, code, title }: Props) {
  const [copied, setCopied] = useState<Copied | null>(null);
  const [manual, setManual] = useState<Copied | null>(null);
  const canShare = useClientValue(() => typeof navigator.share === "function");
  const inputRef = useRef<HTMLInputElement>(null);
  const manualValue = manual === "code" ? code : url;

  useEffect(() => {
    if (manual) inputRef.current?.select();
  }, [manual]);

  const copy = async (what: Copied) => {
    try {
      if (!navigator.clipboard) throw new Error("no clipboard");
      await navigator.clipboard.writeText(what === "code" ? code : url);
      setManual(null);
      setCopied(what);
    } catch {
      setCopied(null);
      setManual(what);
    }
  };

  const share = async () => {
    try {
      await navigator.share({ title, text: `${title} · 되는 시간 칠하면 됨`, url });
    } catch {
      // 사용자가 취소한 경우 등은 무시한다
    }
  };

  const selectAll = (e: React.SyntheticEvent<HTMLInputElement>) =>
    // iOS(카톡 인앱 포함)는 사용자 탭 안에서 setSelectionRange를 불러야 선택이 잡힌다.
    e.currentTarget.setSelectionRange(0, manualValue.length);

  return (
    <section className="rounded-lg border-[1.5px] border-ink bg-memo p-4">
      <p className="text-sm">링크나 코드를 단톡방이나 DM에 보내면 됨</p>
      <p className="mt-3 text-4xl font-black tracking-[0.18em] tabular-nums">{code}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => copy("link")} className="px-2">
          <IconLink size={18} />
          링크 복사
        </Button>
        <Button variant="secondary" onClick={() => copy("code")} className="px-2">
          <IconCopy size={18} />
          코드 복사
        </Button>
        {canShare && (
          <Button variant="secondary" onClick={share} className="col-span-2">
            <IconShare size={18} />
            공유하기
          </Button>
        )}
      </div>
      {copied && (
        <p role="status" className="mt-3 flex items-center gap-1 text-sm">
          <IconCheck size={16} />
          <span className="hl-under-mint">복사함</span>
        </p>
      )}
      {manual && (
        <div className="mt-3">
          <input
            ref={inputRef}
            readOnly
            value={manualValue}
            onFocus={selectAll}
            onClick={selectAll}
            className="w-full rounded-md border-[1.5px] border-ink bg-paper px-3 py-2 text-sm select-all"
          />
          <p className="mt-1 text-sm text-ink-soft">길게 눌러서 복사하셈</p>
        </div>
      )}
    </section>
  );
}
