import { customAlphabet } from "nanoid";

/** 헷갈리는 0, O, 1, I, L을 뺀 31자 */
export const ROOM_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const ROOM_CODE_LENGTH = 6;

const generate = customAlphabet(ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH);
const CODE_RE = new RegExp(`^[${ROOM_CODE_ALPHABET}]{${ROOM_CODE_LENGTH}}$`);

export function generateRoomCode(): string {
  return generate();
}

/**
 * 손으로 친 코드나 붙여 넣은 링크를 코드 모양으로 정리한다.
 * 링크면 `/r/` 뒤를 쓰고, 공백과 하이픈을 지운 뒤 대문자로 바꾼다. 유효한지는 isRoomCode로 따로 본다.
 */
export function normalizeRoomCode(input: string): string {
  let s = input.trim();
  const at = s.indexOf("/r/");
  if (at !== -1) s = s.slice(at + 3).split(/[?#/]/)[0];
  return s.replace(/[\s-]/g, "").toUpperCase();
}

/** 정리된 값만 받는다. */
export function isRoomCode(s: string): boolean {
  return CODE_RE.test(s);
}
