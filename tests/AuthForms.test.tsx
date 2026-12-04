import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";

const nav = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn(), search: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: nav.replace, push: nav.push }),
  useSearchParams: () => new URLSearchParams(nav.search),
}));
vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return { AuthFailure: actual.AuthFailure, signUp: vi.fn(), signIn: vi.fn(), signOut: vi.fn() };
});

import { AuthFailure, signIn, signOut, signUp } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { SignupForm } from "@/components/SignupForm";

const account = { id: "u1", username: "minsu", nickname: "민수" };

beforeEach(() => {
  nav.replace.mockReset();
  nav.push.mockReset();
  nav.search = "";
  vi.mocked(signUp).mockReset();
  vi.mocked(signIn).mockReset();
  vi.mocked(signOut).mockReset().mockResolvedValue(undefined);
  sessionStorage.clear();
});

async function fillSignup(username: string, nickname: string, password: string) {
  const user = userEvent.setup();
  if (username) await user.type(screen.getByLabelText("아이디"), username);
  if (nickname) await user.type(screen.getByLabelText("닉네임"), nickname);
  if (password) await user.type(screen.getByLabelText("비밀번호"), password);
  await user.click(screen.getByRole("button", { name: "가입하기" }));
}

describe("SignupForm", () => {
  test("invalid username first", async () => {
    render(<SignupForm />);
    await fillSignup("ab", "", "");
    expect(screen.getByRole("alert")).toHaveTextContent("아이디는 영문 소문자, 숫자, _로 4~20자임");
    expect(signUp).not.toHaveBeenCalled();
  });

  test("then empty nickname", async () => {
    render(<SignupForm />);
    await fillSignup("minsu", "", "123456");
    expect(screen.getByRole("alert")).toHaveTextContent("닉네임 적어주셈 (20자까지)");
    expect(signUp).not.toHaveBeenCalled();
  });

  test("then short password", async () => {
    render(<SignupForm />);
    await fillSignup("minsu", "민수", "12345");
    expect(screen.getByRole("alert")).toHaveTextContent("비밀번호는 6자 이상임");
    expect(signUp).not.toHaveBeenCalled();
  });

  test("valid signup signs out and sends to login keeping next", async () => {
    nav.search = "next=/new";
    vi.mocked(signUp).mockResolvedValue(account);
    render(<SignupForm />);
    await fillSignup("MinSu", "민수", "123456");
    expect(signUp).toHaveBeenCalledWith("MinSu", "민수", "123456");
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/login?next=%2Fnew&joined=1"));
    expect(signOut).toHaveBeenCalled();
  });

  test("without next it still goes to login", async () => {
    vi.mocked(signUp).mockResolvedValue(account);
    render(<SignupForm />);
    await fillSignup("minsu", "민수", "123456");
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/login?joined=1"));
  });

  test("taken username", async () => {
    vi.mocked(signUp).mockRejectedValue(new AuthFailure("taken"));
    render(<SignupForm />);
    await fillSignup("minsu", "민수", "123456");
    expect(await screen.findByRole("alert")).toHaveTextContent("이미 있는 아이디임");
    expect(nav.replace).not.toHaveBeenCalled();
  });

  test("links to login keeping next", () => {
    nav.search = "next=/new";
    render(<SignupForm />);
    expect(screen.getByRole("link", { name: "이미 계정 있으면 로그인" })).toHaveAttribute(
      "href",
      "/login?next=%2Fnew",
    );
  });
});

describe("LoginForm", () => {
  async function fillLogin(username: string, password: string) {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("아이디"), username);
    await user.type(screen.getByLabelText("비밀번호"), password);
    await user.click(screen.getByRole("button", { name: "로그인" }));
  }

  test("bad credentials", async () => {
    vi.mocked(signIn).mockRejectedValue(new AuthFailure("badCredentials"));
    render(<LoginForm />);
    await fillLogin("minsu", "123456");
    expect(await screen.findByRole("alert")).toHaveTextContent("아이디나 비밀번호가 틀림");
  });

  test("unknown error", async () => {
    vi.mocked(signIn).mockRejectedValue(new AuthFailure("unknown"));
    render(<LoginForm />);
    await fillLogin("minsu", "123456");
    expect(await screen.findByRole("alert")).toHaveTextContent("잠깐 문제가 생김. 다시 해보셈");
  });

  test("success follows next", async () => {
    nav.search = "next=/r/K7M2QX/settings";
    vi.mocked(signIn).mockResolvedValue(account);
    render(<LoginForm />);
    await fillLogin("MinSu", "123456");
    expect(signIn).toHaveBeenCalledWith("MinSu", "123456");
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/r/K7M2QX/settings"));
  });

  test("password toggle shows the password", async () => {
    render(<LoginForm />);
    const input = screen.getByLabelText("비밀번호");
    expect(input).toHaveAttribute("type", "password");
    await userEvent.setup().click(screen.getByRole("button", { name: "비밀번호 보기" }));
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "비밀번호 숨기기" })).toBeInTheDocument();
  });

  test("links to signup keeping next", () => {
    nav.search = "next=/new";
    render(<LoginForm />);
    expect(screen.getByRole("link", { name: "계정 없으면 가입" })).toHaveAttribute("href", "/signup?next=%2Fnew");
  });

  test("after signup it says so and fills the username", async () => {
    nav.search = "joined=1";
    sessionStorage.setItem("scheduler:joined-username", "minsu");
    render(<LoginForm />);
    expect(await screen.findByText("가입함. 이제 로그인하셈")).toBeInTheDocument();
    expect(screen.getByLabelText("아이디")).toHaveValue("minsu");
  });

  test("username field is not autocapitalized", () => {
    render(<LoginForm />);
    const input = screen.getByLabelText("아이디");
    expect(input).toHaveAttribute("autocapitalize", "none");
    expect(input).toHaveAttribute("autocomplete", "username");
  });
});

describe("back links", () => {
  test("signup goes back to home", () => {
    render(<SignupForm />);
    expect(screen.getByRole("link", { name: "메인으로" })).toHaveAttribute("href", "/");
  });

  test("login goes back to home", () => {
    render(<LoginForm />);
    expect(screen.getByRole("link", { name: "메인으로" })).toHaveAttribute("href", "/");
  });
});
