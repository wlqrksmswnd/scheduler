import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import type { AuthState } from "@/lib/types";

const nav = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
const authState = vi.hoisted(() => ({ value: { status: "loading" } as AuthState }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: nav.replace, push: nav.push }) }));
vi.mock("@/lib/useAuth", () => ({ useAuth: () => authState.value }));
vi.mock("@/lib/repo", () => ({ createRoom: vi.fn() }));

import { NewRoom } from "@/components/NewRoom";
import NewRoomPage from "@/app/new/page";

beforeEach(() => {
  nav.replace.mockReset();
});

test("signed out goes to login and back", () => {
  authState.value = { status: "signedOut" };
  render(<NewRoom />);
  expect(nav.replace).toHaveBeenCalledWith("/login?next=%2Fnew");
  expect(screen.queryByLabelText("방 제목")).toBeNull();
});

test("loading renders no form", () => {
  authState.value = { status: "loading" };
  render(<NewRoom />);
  expect(screen.queryByLabelText("방 제목")).toBeNull();
  expect(nav.replace).not.toHaveBeenCalled();
});

test("signed in renders the form with the nickname", () => {
  authState.value = { status: "signedIn", user: { id: "u1", username: "minsu", nickname: "민수" } };
  render(<NewRoom />);
  expect(screen.getByLabelText("방 제목")).toBeInTheDocument();
  expect(screen.getByLabelText("내 이름")).toHaveValue("민수");
});

test("the create page goes back to home", () => {
  authState.value = { status: "loading" };
  render(<NewRoomPage />);
  expect(screen.getByRole("link", { name: "메인으로" })).toHaveAttribute("href", "/");
});
