import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SharePanel } from "@/components/SharePanel";

const url = "https://example.test/r/abc";

describe("SharePanel", () => {
  test("copies link to clipboard", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<SharePanel url={url} title="모임" />);
    await user.click(screen.getByRole("button", { name: "링크 복사" }));
    expect(writeText).toHaveBeenCalledWith(url);
    expect(await screen.findByText("복사했어요!")).toBeInTheDocument();
  });

  test("falls back to selectable input when clipboard fails", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<SharePanel url={url} title="모임" />);
    await user.click(screen.getByRole("button", { name: "링크 복사" }));
    expect(await screen.findByDisplayValue(url)).toBeInTheDocument();
    expect(screen.getByText("길게 눌러 복사해 주세요")).toBeInTheDocument();
  });
});

describe("SharePanel manual copy fallback", () => {
  test("tapping the link field selects the whole link", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    render(<SharePanel url={url} title="모임" />);
    await user.click(screen.getByRole("button", { name: "링크 복사" }));
    const input = (await screen.findByDisplayValue(url)) as HTMLInputElement;
    input.setSelectionRange(0, 0);
    await user.pointer({ keys: "[MouseLeft]", target: input, offset: 0 });
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, url.length]);
  });
});
