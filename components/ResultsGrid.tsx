import { heatColumns } from "@/lib/heat";
import { SLOT_COUNT, slotStartLabel, weekdayKo } from "@/lib/slots";
import type { DateStr, Participant } from "@/lib/types";

type Props = { participants: Pick<Participant, "id" | "slots">[]; today: DateStr };

const AFTER_MIDNIGHT = 28; // 00:00
const ROWS = Array.from({ length: SLOT_COUNT }, (_, i) => i);

function header(date: DateStr) {
  const [, m, d] = date.split("-").map(Number);
  return `${m}/${d} ${weekdayKo(date)}`;
}

/**
 * 형광펜 덧칠 격자. 칸마다 칠한 사람 수만큼 노랑이 진해지고, 전원이 되는 칸은 흑연 테두리를 두른다.
 * 순위는 위의 목록이 맡고, 이 격자는 한눈에 보는 보조 화면이라 스크린리더에는 숨긴다.
 */
export function ResultsGrid({ participants, today }: Props) {
  const total = participants.length;
  if (total === 0) return null;
  const columns = heatColumns(participants, today);
  if (columns.length === 0) return null;

  return (
    <section>
      <h2 className="mb-2 text-sm font-bold">날짜별로 겹친 정도</h2>
      <div aria-hidden className="overflow-x-auto overscroll-x-contain rounded-lg border-[1.5px] border-ink bg-memo">
        <div className="inline-flex min-w-full">
          {/* 시간 라벨 열은 가로로 넘겨도 왼쪽에 붙어 있다 */}
          <div className="sticky left-0 z-10 w-12 shrink-0 border-r border-rule bg-memo">
            <div className="h-7 border-b border-rule" />
            {ROWS.map((i) => (
              <div key={i} className="relative h-3.5">
                {i % 2 === 0 && (
                  <span
                    className={`absolute -top-[6px] right-1.5 text-[11px] leading-none tabular-nums ${
                      i >= AFTER_MIDNIGHT ? "text-ink" : "text-ink-soft"
                    }`}
                  >
                    {slotStartLabel(i)}
                  </span>
                )}
              </div>
            ))}
          </div>
          {columns.map((col) => (
            <div key={col.date} className="min-w-12 flex-1 border-r border-rule last:border-r-0">
              <div className="flex h-7 items-center justify-center border-b border-rule px-1 text-[11px] font-bold whitespace-nowrap tabular-nums">
                {header(col.date)}
              </div>
              {col.counts.map((count, i) => {
                const everyone = count === total;
                // 전원 되는 칸이 이어지면 한 덩어리로 테두리를 두른다.
                const edge = "1.5px solid #3a3530";
                const startsRun = everyone && col.counts[i - 1] !== total;
                const endsRun = everyone && col.counts[i + 1] !== total;
                return (
                  <div
                    key={i}
                    title={`${header(col.date)} ${slotStartLabel(i)} · ${count}명`}
                    className={`h-3.5 ${i === AFTER_MIDNIGHT ? "border-t border-dashed border-ink-soft" : i % 2 === 0 ? "border-t border-rule" : ""}`}
                    style={
                      count > 0
                        ? {
                            backgroundColor: `rgb(255 225 77 / ${0.15 + (0.75 * count) / total})`,
                            ...(everyone && {
                              borderLeft: edge,
                              borderRight: edge,
                              borderTop: startsRun ? edge : "none",
                              borderBottom: endsRun ? edge : "none",
                            }),
                          }
                        : undefined
                    }
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-2 flex items-center gap-2 text-xs text-ink-soft">
        <span className="inline-block h-3 w-5 rounded-sm" style={{ backgroundColor: "rgb(255 225 77 / 0.3)" }} />
        진할수록 되는 사람 많음
        <span className="ml-2 inline-block h-3 w-5 rounded-sm bg-hl outline outline-[1.5px] -outline-offset-[1.5px] outline-ink" />
        전원
      </p>
    </section>
  );
}
