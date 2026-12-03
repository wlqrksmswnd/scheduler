import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import * as icons from "@/components/icons";
import { BrandTape } from "@/components/ui/BrandTape";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

describe("TextField", () => {
  test("label is tied to the input and error is an alert", () => {
    render(<TextField label="아이디" error="아이디는 영문 소문자, 숫자, _로 4~20자임" hint="영문 소문자, 숫자, _ 4~20자" />);
    const input = screen.getByLabelText("아이디");
    expect(input.tagName).toBe("INPUT");
    expect(screen.getByRole("alert")).toHaveTextContent("아이디는 영문 소문자, 숫자, _로 4~20자임");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  test("no alert without error", () => {
    render(<TextField label="닉네임" />);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

test("Button is never yellow", () => {
  render(
    <>
      <Button>a</Button>
      <Button variant="secondary">b</Button>
      <Button variant="quiet">c</Button>
    </>,
  );
  for (const b of screen.getAllByRole("button")) expect(b.className).not.toMatch(/\bbg-hl\b/);
});

test("every icon is a decorative 1.75 stroke svg", () => {
  const entries = Object.entries(icons);
  expect(entries.length).toBeGreaterThanOrEqual(10);
  for (const [name, Icon] of entries) {
    const { container, unmount } = render(<Icon />);
    const svg = container.querySelector("svg");
    expect(svg, name).not.toBeNull();
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("stroke-width", "1.75");
    unmount();
  }
});

test("BrandTape links home", () => {
  render(<BrandTape />);
  expect(screen.getByRole("link", { name: "스케줄러" })).toHaveAttribute("href", "/");
});
