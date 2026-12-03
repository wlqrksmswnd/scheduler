import { beforeEach, describe, expect, test, vi } from "vitest";

const auth = vi.hoisted(() => ({
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock("@/lib/supabase", () => ({ getSupabase: () => ({ auth }) }));

import { AuthFailure, signIn, signOut, signUp } from "@/lib/auth";
import { usernameToEmail } from "@/lib/account";

const user = (nickname = "민수") => ({
  id: "u1",
  email: usernameToEmail("minsu"),
  user_metadata: { nickname },
});

beforeEach(() => {
  auth.signUp.mockReset();
  auth.signInWithPassword.mockReset();
  auth.signOut.mockReset();
});

describe("signUp", () => {
  test("normalizes username and nickname", async () => {
    auth.signUp.mockResolvedValue({ data: { user: user(), session: {} }, error: null });
    const account = await signUp(" MinSu ", " 민수 ", "123456");
    expect(auth.signUp).toHaveBeenCalledWith({
      email: usernameToEmail("minsu"),
      password: "123456",
      options: { data: { nickname: "민수" } },
    });
    expect(account).toEqual({ id: "u1", username: "minsu", nickname: "민수" });
  });

  test.each(["user_already_exists", "email_exists"])("%s → taken", async (code) => {
    auth.signUp.mockResolvedValue({ data: { user: null, session: null }, error: { code, message: "x" } });
    await expect(signUp("minsu", "민수", "123456")).rejects.toMatchObject({ code: "taken" });
  });

  test("other errors → unknown", async () => {
    auth.signUp.mockResolvedValue({ data: { user: null, session: null }, error: { code: "weak_password" } });
    const err = await signUp("minsu", "민수", "123456").catch((e) => e);
    expect(err).toBeInstanceOf(AuthFailure);
    expect(err.code).toBe("unknown");
  });

  test("no session after signup (confirm email on) → unknown", async () => {
    auth.signUp.mockResolvedValue({ data: { user: user(), session: null }, error: null });
    await expect(signUp("minsu", "민수", "123456")).rejects.toMatchObject({ code: "unknown" });
  });
});

describe("signIn", () => {
  test("uses the fake email", async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { user: user() }, error: null });
    expect(await signIn("MinSu", "123456")).toEqual({ id: "u1", username: "minsu", nickname: "민수" });
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: usernameToEmail("minsu"), password: "123456" });
  });

  test("invalid_credentials → badCredentials", async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { user: null }, error: { code: "invalid_credentials" } });
    await expect(signIn("minsu", "123456")).rejects.toMatchObject({ code: "badCredentials" });
  });

  test("a username that can never be valid is badCredentials without calling supabase", async () => {
    await expect(signIn("min su", "123456")).rejects.toMatchObject({ code: "badCredentials" });
    await expect(signIn("민수", "123456")).rejects.toMatchObject({ code: "badCredentials" });
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  test("thrown network error → unknown", async () => {
    auth.signInWithPassword.mockRejectedValue(new TypeError("fetch failed"));
    await expect(signIn("minsu", "123456")).rejects.toMatchObject({ code: "unknown" });
  });
});

test("signOut calls supabase", async () => {
  auth.signOut.mockResolvedValue({ error: null });
  await signOut();
  expect(auth.signOut).toHaveBeenCalled();
});
