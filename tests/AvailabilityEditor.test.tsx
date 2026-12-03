import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AvailabilityEditor } from "@/components/AvailabilityEditor";

const today = "2026-12-03";

describe("AvailabilityEditor", () => {
  test("selecting a date adds it", async () => {
    const onChange = vi.fn();
    render(<AvailabilityEditor value={{}} onChange={onChange} today={today} />);
    await userEvent.click(screen.getByRole("button", { name: "12월 19일" }));
    expect(onChange).toHaveBeenCalledWith({ "2026-12-19": [] });
  });

  test("dates outside range are disabled", async () => {
    render(<AvailabilityEditor value={{}} onChange={vi.fn()} today={today} />);
    expect(screen.getByRole("button", { name: "12월 2일" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "다음 달" }));
    await userEvent.click(screen.getByRole("button", { name: "다음 달" }));
    expect(screen.getByRole("button", { name: "2월 3일" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "2월 4일" })).toBeDisabled();
  });

  test("tapping a slot toggles it", async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <AvailabilityEditor value={{ "2026-12-19": [] }} onChange={onChange} today={today} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "12/19 21:00" }));
    expect(onChange).toHaveBeenLastCalledWith({ "2026-12-19": [22] });

    rerender(<AvailabilityEditor value={{ "2026-12-19": [22] }} onChange={onChange} today={today} />);
    expect(screen.getByRole("button", { name: "12/19 21:00" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "12/19 21:00" }));
    expect(onChange).toHaveBeenLastCalledWith({ "2026-12-19": [] });
  });

  test("deselecting a date removes its slots", async () => {
    const onChange = vi.fn();
    render(<AvailabilityEditor value={{ "2026-12-19": [1, 2] }} onChange={onChange} today={today} />);
    await userEvent.click(screen.getByRole("button", { name: "12월 19일" }));
    expect(onChange).toHaveBeenCalledWith({});
  });
});

test("my color fills the picked date and the current date chip", async () => {
  const { render: r, screen: s } = await import("@testing-library/react");
  const { AvailabilityEditor } = await import("@/components/AvailabilityEditor");
  r(<AvailabilityEditor value={{ "2026-12-19": [] }} onChange={() => {}} today="2026-12-03" color="#8ccbff" />);
  expect(s.getByRole("button", { name: "12월 19일" }).style.backgroundColor).toBe("rgb(140, 203, 255)");
  expect(s.getByRole("button", { name: "12/19 (토)" }).style.backgroundColor).toBe("rgb(140, 203, 255)");
});
