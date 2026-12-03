import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SharePanel } from "@/components/SharePanel";

const url = "https://example.test/r/K7M2QX";
const code = "K7M2QX";

function mockClipboard(writeText: unknown) {
  Object.defineProperty(navigator, "clipboard", { value: writeText ? { writeText } : undefined, configurable: true });
}

describe("SharePanel", () => {
  test("shows the code big", () => {
    render(<SharePanel url={url} code={code} title="모임" />);
    expect(screen.getByText("링크나 코드를 단톡방이나 DM에 보내면 됨")).toBeInTheDocument();
    expect(screen.getByText(code)).toBeInTheDocument();
  });

  test("copies link to clipboard", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(<SharePanel url={url} code={code} title="모임" />);
    await user.click(screen.getByRole("button", { name: "링크 복사" }));
    expect(writeText).toHaveBeenCalledWith(url);
    expect(await screen.findByText("복사함")).toBeInTheDocument();
  });

  test("copies code to clipboard", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(<SharePanel url={url} code={code} title="모임" />);
    await user.click(screen.getByRole("button", { name: "코드 복사" }));
    expect(writeText).toHaveBeenCalledWith("K7M2QX");
    expect(await screen.findByText("복사함")).toBeInTheDocument();
  });

  test("falls back to selectable input when clipboard fails", async () => {
    const user = userEvent.setup();
    mockClipboard(vi.fn().mockRejectedValue(new Error("denied")));
    render(<SharePanel url={url} code={code} title="모임" />);
    await user.click(screen.getByRole("button", { name: "링크 복사" }));
    expect(await screen.findByDisplayValue(url)).toBeInTheDocument();
    expect(screen.getByText("길게 눌러서 복사하셈")).toBeInTheDocument();
  });

  test("code fallback shows the code to select", async () => {
    const user = userEvent.setup();
    mockClipboard(undefined);
    render(<SharePanel url={url} code={code} title="모임" />);
    await user.click(screen.getByRole("button", { name: "코드 복사" }));
    expect(await screen.findByDisplayValue(code)).toBeInTheDocument();
  });

  test("share uses the 음슴체 text", async () => {
    const user = userEvent.setup();
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", { value: share, configurable: true });
    render(<SharePanel url={url} code={code} title="모임" />);
    await user.click(screen.getByRole("button", { name: "공유하기" }));
    expect(share).toHaveBeenCalledWith({ title: "모임", text: "모임 · 되는 시간 칠하면 됨", url });
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
  });
});

describe("SharePanel manual copy fallback", () => {
  test("tapping the link field selects the whole link", async () => {
    const user = userEvent.setup();
    mockClipboard(undefined);
    render(<SharePanel url={url} code={code} title="모임" />);
    await user.click(screen.getByRole("button", { name: "링크 복사" }));
    const input = (await screen.findByDisplayValue(url)) as HTMLInputElement;
    input.setSelectionRange(0, 0);
    await user.pointer({ keys: "[MouseLeft]", target: input, offset: 0 });
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, url.length]);
  });
});
