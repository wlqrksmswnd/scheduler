import { heatColumns } from "@/lib/heat";
import { colorOf } from "@/lib/paintColors";
import { SLOT_COUNT, slotStartLabel, weekdayKo } from "@/lib/slots";
import type { DateStr, Participant } from "@/lib/types";

type Props = { participants: Pick<Participant, "id" | "name" | "slots" | "color">[]; today: DateStr };

const AFTER_MIDNIGHT = 28; // 00:00
const ROWS = Array.from({ length: SLOT_COUNT }, (_, i) => i);

// 겹친 칸은 노랑 위에 옅은 빗금을 얹는다. 노랑 형광펜을 받은 친구 혼자 칠한 칸과 헷갈리지 않게.
const OVERLAP_HATCH = "repeating-linear-gradient(135deg, rgb(58 53 48 / 0.2) 0 1px, transparent 1px 4px)";
const overlapColor = (count: number, total: number) => `rgb(255 225 77 / ${0.4 + (0.6 * count) / total})`;
// 혼자 되는 칸은 옅게 칠해 겹친 칸이 먼저 눈에 띄게 한다. 8c = 55%
const soloColor = (p: Pick<Participant, "id" | "color">) => `${colorOf(p)}8c`;

function header(date: DateStr) {
  const [, m, d] = date.split("-").map(Number);
  return `${m}/${d} ${weekdayKo(date)}`;
}

/**
 * 일정 캘린더. 한 사람만 칠한 칸은 그 사람 형광펜 색으로, 두 사람 이상 겹친 칸은 빗금 친 노랑으로
 * 사람 수만큼 진하게 칠하고, 전원이 되는 칸은 흑연 테두리를 두른다.
 * 순위는 위의 목록이 맡고, 이 격자는 한눈에 보는 보조 화면이라 스크린리더에는 숨긴다.
 */
export function ResultsGrid({ participants, today }: Props) {
  const total = participants.length;
  if (total === 0) return null;
  const columns = heatColumns(participants, today);
  if (columns.length === 0) return null;
  const byId = new Map(participants.map((p) => [p.id, p]));

  return (
    <section>
      <h2 className="mb-2 text-sm font-bold">일정 캘린더</h2>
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
                const solo = col.only[i] ? byId.get(col.only[i]) : undefined;
                return (
                  <div
                    key={i}
                    title={`${header(col.date)} ${slotStartLabel(i)} · ${solo ? `${solo.name}만 됨` : `${count}명`}`}
                    className={`h-3.5 ${i === AFTER_MIDNIGHT ? "border-t border-dashed border-ink-soft" : i % 2 === 0 ? "border-t border-rule" : ""}`}
                    style={
                      count > 0
                        ? {
                            ...(solo
                              ? { backgroundColor: soloColor(solo) }
                              : { backgroundColor: overlapColor(count, total), backgroundImage: OVERLAP_HATCH }),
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
      <ul className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-ink-soft">
        {participants.map((p) => (
          <li key={p.id} className="flex items-center gap-1.5">
            <span
              data-testid={`legend-${p.name}`}
              className="inline-block h-3 w-5 rounded-sm"
              style={{ backgroundColor: soloColor(p) }}
            />
            {p.name}
          </li>
        ))}
        {total > 1 && (
          <li className="flex items-center gap-1.5">
            <span
              className="inline-block h-3 w-5 rounded-sm"
              style={{ backgroundColor: overlapColor(2, 3), backgroundImage: OVERLAP_HATCH }}
            />
            겹침 (진할수록 많음)
          </li>
        )}
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-5 rounded-sm outline outline-[1.5px] -outline-offset-[1.5px] outline-ink" />
          전원
        </li>
      </ul>
    </section>
  );
}
