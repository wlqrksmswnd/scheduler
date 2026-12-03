"use client";

import { useState } from "react";
import { rangeLabel } from "@/lib/slots";
import type { Candidate } from "@/lib/types";

type Props = { candidates: Candidate[]; total: number };

const MEDALS = ["🥇", "🥈", "🥉"];
const TOP = 3;

function summary(c: Candidate, total: number) {
  const k = c.available.length;
  return c.missing.length === 0 ? `${k}/${total}명 전원 가능` : `${k}/${total}명 · ${c.missing.join(", ")} 불가`;
}

export function ResultsList({ candidates, total }: Props) {
  const [expanded, setExpanded] = useState(false);

  if (candidates.length === 0) {
    return (
      <p className="rounded-2xl bg-zinc-50 px-4 py-8 text-center text-sm text-zinc-500">
        {total === 0 ? "아직 아무도 입력하지 않았어요" : "조건에 맞는 시간이 아직 없어요"}
      </p>
    );
  }

  const top = candidates.slice(0, TOP);
  const rest = candidates.slice(TOP);

  return (
    <div className="flex flex-col gap-2">
      {top.map((c, i) => {
        const everyone = c.missing.length === 0;
        return (
          <div
            key={`${c.date}-${c.start}-${c.end}`}
            className={`flex items-center gap-3 rounded-2xl border p-4 ${
              everyone ? "border-violet-300 bg-violet-50" : "border-zinc-200 bg-white"
            }`}
          >
            <span className="text-2xl" aria-hidden>
              {MEDALS[i]}
            </span>
            <div className="min-w-0">
              <p className="font-semibold tabular-nums">{rangeLabel(c.date, c.start, c.end)}</p>
              <p className={`text-sm ${everyone ? "font-medium text-violet-700" : "text-zinc-500"}`}>
                {summary(c, total)}
              </p>
            </div>
          </div>
        );
      })}
      {rest.length > 0 &&
        (expanded ? (
          <ul className="mt-1 divide-y divide-zinc-100 rounded-2xl border border-zinc-200">
            {rest.map((c) => (
              <li key={`${c.date}-${c.start}-${c.end}`} className="px-4 py-3">
                <p className="text-sm font-medium tabular-nums">{rangeLabel(c.date, c.start, c.end)}</p>
                <p className="text-xs text-zinc-500">{summary(c, total)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mt-1 rounded-xl py-2 text-sm font-medium text-violet-700"
          >
            더 보기 ({rest.length}개)
          </button>
        ))}
    </div>
  );
}
