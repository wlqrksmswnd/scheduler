import { describe, expect, test } from "vitest";
import {
  AUTH_EMAIL_DOMAIN,
  createdLabel,
  emailToUsername,
  isValidPassword,
  isValidUsername,
  normalizeUsername,
  safeNextPath,
  usernameToEmail,
} from "@/lib/account";

describe("username", () => {
  test("normalize trims and lowercases", () => {
    expect(normalizeUsername(" MinSu ")).toBe("minsu");
  });

  test.each(["minsu", "min_su99", "abcd", "a".repeat(20)])("valid: %s", (s) => {
    expect(isValidUsername(s)).toBe(true);
  });

  test.each(["abc", "a".repeat(21), "min-su", "민수abcd", ""])("invalid: %j", (s) => {
    expect(isValidUsername(s)).toBe(false);
  });
});

describe("fake email", () => {
  test("built from the normalized username", () => {
    expect(usernameToEmail(" MinSu ")).toBe(`minsu@${AUTH_EMAIL_DOMAIN}`);
  });

  test("round trips", () => {
    expect(emailToUsername(usernameToEmail("minsu"))).toBe("minsu");
  });
});

test("password needs 6 characters", () => {
  expect(isValidPassword("12345")).toBe(false);
  expect(isValidPassword("123456")).toBe(true);
});

describe("safeNextPath", () => {
  test.each([
    ["/new", "/new"],
    ["/r/K7M2QX/settings", "/r/K7M2QX/settings"],
    ["//evil.com", "/"],
    ["/\\evil.com", "/"],
    ["/\t/evil.com", "/"],
    ["/\n/evil.com", "/"],
    ["/\r/evil.com", "/"],
    ["/r/K7M2QX?created=1#x", "/r/K7M2QX?created=1#x"],
    ["https://evil.com", "/"],
    ["javascript:alert(1)", "/"],
    [null, "/"],
    [undefined, "/"],
    ["", "/"],
  ])("%j → %s", (input, out) => {
    expect(safeNextPath(input)).toBe(out);
  });
});

test("createdLabel uses the KST calendar date", () => {
  expect(createdLabel("2026-12-02T16:30:00Z")).toBe("12/3 만듦");
  expect(createdLabel("2026-11-28T03:00:00Z")).toBe("11/28 만듦");
});
