"use client";

import { useState } from "react";
import { rangeLabel } from "@/lib/slots";
import type { Candidate } from "@/lib/types";

type Props = { candidates: Candidate[]; total: number };

const TOP = 3;

/** "/5명 전원 가능" 또는 "/5명 · 민수 안 됨". 앞의 가능 인원은 따로 그린다. */
function tail(c: Candidate, total: number) {
  return c.missing.length === 0 ? `/${total}명 전원 가능` : `/${total}명 · ${c.missing.join(", ")} 안 됨`;
}

function summary(c: Candidate, total: number) {
  return `${c.available.length}${tail(c, total)}`;
}

const key = (c: Candidate) => `${c.date}-${c.start}-${c.end}`;

export function ResultsList({ candidates, total }: Props) {
  const [expanded, setExpanded] = useState(false);

  if (candidates.length === 0) {
    return (
      <p className="rounded-lg border-[1.5px] border-dashed border-ink-soft px-4 py-8 text-center text-sm text-ink-soft">
        {total === 0 ? "아직 아무도 안 칠함" : "겹치는 때가 아직 없음"}
      </p>
    );
  }

  const [first, ...others] = candidates;
  const runnersUp = others.slice(0, TOP - 1);
  const rest = others.slice(TOP - 1);

  return (
    <div className="flex flex-col gap-3">
      <div data-testid="top-candidate" className="rounded-lg border-[1.5px] border-ink bg-memo p-4 shadow-sticker">
        <p className="text-lg font-bold tabular-nums">{rangeLabel(first.date, first.start, first.end)}</p>
        <p className="mt-1 flex items-baseline">
          <span data-count className="text-[40px] leading-none font-black tabular-nums">
            {first.available.length}
          </span>
          <span className="ml-0.5 text-[15px] font-bold">{tail(first, total)}</span>
        </p>
      </div>

      {runnersUp.length > 0 && (
        <ol className="flex flex-col">
          {runnersUp.map((c, i) => (
            <li key={key(c)} className="flex items-baseline gap-3 border-b border-rule px-1 py-2.5 last:border-b-0">
              <span data-rank className="w-4 shrink-0 text-center text-sm font-black text-ink-soft tabular-nums">
                {i + 2}
              </span>
              <div className="min-w-0">
                <p className="font-bold tabular-nums">{rangeLabel(c.date, c.start, c.end)}</p>
                <p className="text-sm text-ink tabular-nums">{summary(c, total)}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {rest.length > 0 &&
        (expanded ? (
          <ul className="flex flex-col">
            {rest.map((c) => (
              <li key={key(c)} className="border-b border-rule py-2.5 pl-8 last:border-b-0">
                <p className="text-sm font-bold tabular-nums">{rangeLabel(c.date, c.start, c.end)}</p>
                <p className="text-xs text-ink tabular-nums">{summary(c, total)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="self-start px-1 py-1 text-sm font-bold underline decoration-[1.5px] underline-offset-4"
          >
            더 보기 ({rest.length}개)
          </button>
        ))}
    </div>
  );
}
