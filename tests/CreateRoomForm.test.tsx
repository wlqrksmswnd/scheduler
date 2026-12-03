import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CreateRoomForm } from "@/components/CreateRoomForm";
import { createRoom } from "@/lib/repo";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/repo", () => ({ createRoom: vi.fn() }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-03T03:00:00Z"));
  vi.mocked(createRoom).mockReset();
  push.mockReset();
});
afterEach(() => vi.useRealTimers());

async function fillBasics(user: ReturnType<typeof userEvent.setup>, { title = "", name = "" }) {
  if (title) await user.type(screen.getByLabelText("방 제목"), title);
  if (name) await user.type(screen.getByLabelText("내 이름"), name);
}

describe("CreateRoomForm", () => {
  test("requires title", async () => {
    const user = userEvent.setup();
    render(<CreateRoomForm />);
    await fillBasics(user, { name: "민수" });
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(screen.getByText("방 제목을 적어주세요")).toBeInTheDocument();
    expect(createRoom).not.toHaveBeenCalled();
  });

  test("requires at least one painted slot", async () => {
    const user = userEvent.setup();
    render(<CreateRoomForm />);
    await fillBasics(user, { title: "연말 송년회", name: "민수" });
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(screen.getByText("가능한 시간을 하나 이상 칠해주세요")).toBeInTheDocument();
    expect(createRoom).not.toHaveBeenCalled();
  });

  test("creates room and navigates", async () => {
    vi.mocked(createRoom).mockResolvedValue({ room: { id: "abc" } } as never);
    const user = userEvent.setup();
    render(<CreateRoomForm />);
    await fillBasics(user, { title: "연말 송년회", name: " 민수 " });
    await user.type(screen.getByLabelText("설명 (선택)"), "고기 먹자");
    await user.selectOptions(screen.getByLabelText("같이 놀 시간 (선택)"), "180");
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 21:00" }));
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(createRoom).toHaveBeenCalledWith(
      { title: "연말 송년회", description: "고기 먹자", durationMinutes: 180 },
      { name: "민수", slots: { "2026-12-19": [22] } },
    );
    expect(push).toHaveBeenCalledWith("/r/abc?created=1");
  });

  test("empty description becomes null", async () => {
    vi.mocked(createRoom).mockResolvedValue({ room: { id: "abc" } } as never);
    const user = userEvent.setup();
    render(<CreateRoomForm />);
    await fillBasics(user, { title: "모임", name: "민수" });
    await user.type(screen.getByLabelText("설명 (선택)"), "   ");
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 21:00" }));
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(createRoom).toHaveBeenCalledWith(
      { title: "모임", description: null, durationMinutes: null },
      { name: "민수", slots: { "2026-12-19": [22] } },
    );
  });

  test("shows error when creation fails", async () => {
    vi.mocked(createRoom).mockRejectedValue(new Error("boom"));
    const user = userEvent.setup();
    render(<CreateRoomForm />);
    await fillBasics(user, { title: "모임", name: "민수" });
    await user.click(screen.getByRole("button", { name: "12월 19일" }));
    await user.click(screen.getByRole("button", { name: "12/19 21:00" }));
    await user.click(screen.getByRole("button", { name: "방 만들기" }));
    expect(await screen.findByText("방을 만들지 못했어요. 다시 시도해 주세요")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});
