export type DateStr = string; // "YYYY-MM-DD" (KST 달력 날짜)
export type Slots = Record<DateStr, number[]>; // 정렬·중복제거된 0..31

export type Room = {
  id: string;
  title: string;
  description: string | null;
  durationMinutes: number | null;
  createdAt: string;
};

export type Participant = {
  id: string;
  roomId: string;
  name: string;
  slots: Slots;
  updatedAt: string;
};

/** end는 미포함 슬롯 인덱스 */
export type Candidate = {
  date: DateStr;
  start: number;
  end: number;
  available: string[];
  missing: string[];
};

export type ParticipantChange =
  | { type: "upsert"; participant: Participant }
  | { type: "delete"; id: string };
