import { countedParticipants } from "./participants";
import { rankCandidates } from "./ranking";
import { slotEndTime } from "./slots";
import type { Participant } from "./types";

// 지난 날짜도 순위에 넣으려고 아주 이른 날을 오늘로 준다.
const SINCE_EVER = "0000-01-01";

/**
 * 1순위 시간대가 끝나는 시각(ms). 지난 날짜까지 넣어 순위를 매기고, 인원 세는 규칙(방장 + 칠한 사람)을 따른다.
 * participants는 들어온 순서(방장이 맨 앞)여야 한다. 후보가 없으면 null.
 */
export function topCandidateEnd(
  participants: Pick<Participant, "name" | "slots">[],
  durationMinutes: number | null,
): number | null {
  const top = rankCandidates(countedParticipants(participants), durationMinutes, SINCE_EVER)[0];
  return top ? slotEndTime(top.date, top.end) : null;
}

/** 1순위 시간이 지났으면 일정이 끝난 방이다. */
export function isScheduleOver(end: number | null, now: number): boolean {
  return end !== null && end <= now;
}
