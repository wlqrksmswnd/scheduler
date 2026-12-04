export type DateStr = string; // "YYYY-MM-DD" (KST 달력 날짜)
export type Slots = Record<DateStr, number[]>; // 정렬·중복제거된 0..31

export type Room = {
  id: string;
  title: string;
  description: string | null;
  durationMinutes: number | null;
  createdAt: string;
  ownerId: string;
};

/** 홈의 내 방 목록. scheduleEnd는 1순위 시간대가 끝나는 시각(ms), 후보가 없으면 null */
export type MyRoom = Room & { scheduleEnd: number | null };

/** 방장이 고칠 수 있는 방 정보 */
export type RoomInfo = {
  title: string;
  description: string | null;
  durationMinutes: number | null;
};

export type Account = { id: string; username: string; nickname: string };

export type AuthState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; user: Account };

export type Participant = {
  id: string;
  roomId: string;
  name: string;
  slots: Slots;
  updatedAt: string;
  /** 형광펜 색. 색을 저장하기 전에 칠한 사람은 null */
  color: string | null;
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
