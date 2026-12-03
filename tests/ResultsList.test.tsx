import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResultsList } from "@/components/ResultsList";
import type { Candidate } from "@/lib/types";

const d = "2026-12-19";
const all = ["a", "b", "c", "d", "민수"];
const c = (start: number, end: number, missing: string[] = []): Candidate => ({
  date: d,
  start,
  end,
  available: all.filter((n) => !missing.includes(n)),
  missing,
});

describe("ResultsList", () => {
  test("shows ranges, counts and missing names", () => {
    render(<ResultsList candidates={[c(8, 16), c(18, 26, ["민수"])]} total={5} />);
    expect(screen.getByText("12/19 (토) 14:00~18:00")).toBeInTheDocument();
    expect(screen.getByText("5/5명 전원 가능")).toBeInTheDocument();
    expect(screen.getByText("4/5명 · 민수 불가")).toBeInTheDocument();
  });
  test("collapses beyond top three", () => {
    render(<ResultsList candidates={[c(0, 2), c(2, 4), c(4, 6), c(6, 8)]} total={5} />);
    expect(screen.getByRole("button", { name: "더 보기 (1개)" })).toBeInTheDocument();
  });
  test("empty with participants", () => {
    render(<ResultsList candidates={[]} total={2} />);
    expect(screen.getByText("조건에 맞는 시간이 아직 없어요")).toBeInTheDocument();
  });
  test("empty without participants", () => {
    render(<ResultsList candidates={[]} total={0} />);
    expect(screen.getByText("아직 아무도 입력하지 않았어요")).toBeInTheDocument();
  });
});
