import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResultsList } from "@/components/ResultsList";
import type { Candidate, Participant } from "@/lib/types";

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
    expect(screen.getByText("/5명 전원 가능")).toBeInTheDocument();
    expect(screen.getByText("4/5명 · 민수 안 됨")).toBeInTheDocument();
  });
  test("collapses beyond top three", () => {
    render(<ResultsList candidates={[c(0, 2), c(2, 4), c(4, 6), c(6, 8)]} total={5} />);
    expect(screen.getByRole("button", { name: "더 보기 (1개)" })).toBeInTheDocument();
  });
  test("empty with participants", () => {
    render(<ResultsList candidates={[]} total={2} />);
    expect(screen.getByText("겹치는 때가 아직 없음")).toBeInTheDocument();
  });
  test("empty without participants", () => {
    render(<ResultsList candidates={[]} total={0} />);
    expect(screen.getByText("아직 아무도 안 칠함")).toBeInTheDocument();
  });
  test("first candidate is a card led by the count", () => {
    render(<ResultsList candidates={[c(8, 16), c(18, 26, ["민수"])]} total={5} />);
    const big = screen.getByText("5", { selector: "[data-count]" });
    expect(big.nextSibling?.textContent).toBe("/5명 전원 가능");
    expect(screen.getByTestId("top-candidate")).toContainElement(big);
  });

  test("first candidate with someone missing names them", () => {
    render(<ResultsList candidates={[c(8, 16, ["민수"])]} total={5} />);
    expect(screen.getByText("4", { selector: "[data-count]" })).toBeInTheDocument();
    expect(screen.getByText("/5명 · 민수 안 됨")).toBeInTheDocument();
  });

  test("ranks 2 and 3 are numerals, never medals or emoji", () => {
    const { container } = render(<ResultsList candidates={[c(0, 2), c(2, 4), c(4, 6)]} total={5} />);
    expect(screen.getByText("2", { selector: "[data-rank]" })).toBeInTheDocument();
    expect(screen.getByText("3", { selector: "[data-rank]" })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  test("more expands the rest", async () => {
    const user = (await import("@testing-library/user-event")).default.setup();
    render(<ResultsList candidates={[c(0, 2), c(2, 4), c(4, 6), c(6, 8, ["민수"])]} total={5} />);
    await user.click(screen.getByRole("button", { name: "더 보기 (1개)" }));
    expect(screen.getByText("12/19 (토) 13:00~14:00")).toBeInTheDocument();
  });
});

describe("ResultsGrid", () => {
  test("one column header per painted date", async () => {
    const { ResultsGrid } = await import("@/components/ResultsGrid");
    const people: Participant[] = [
      { id: "a", roomId: "r1", name: "a", slots: { "2026-12-19": [0, 1], "2026-12-20": [4] }, updatedAt: "", color: null },
      { id: "b", roomId: "r1", name: "b", slots: { "2026-12-19": [1] }, updatedAt: "", color: null },
    ];
    render(<ResultsGrid participants={people} today="2026-12-03" />);
    expect(screen.getByRole("heading", { name: "일정 캘린더" })).toBeInTheDocument();
    expect(screen.getByText("12/19 토")).toBeInTheDocument();
    expect(screen.getByText("12/20 일")).toBeInTheDocument();
  });

  test("slots only one friend painted use that friend's color; overlaps stay highlighter yellow", async () => {
    const { ResultsGrid } = await import("@/components/ResultsGrid");
    const people: Participant[] = [
      { id: "a", roomId: "r1", name: "민수", slots: { "2026-12-19": [0, 1] }, updatedAt: "", color: "#8ccbff" },
      { id: "b", roomId: "r1", name: "지은", slots: { "2026-12-19": [1, 2] }, updatedAt: "", color: "#faa6b0" },
    ];
    render(<ResultsGrid participants={people} today="2026-12-03" />);
    expect(screen.getByTitle("12/19 토 10:00 · 민수만 됨").style.backgroundColor).toMatch(/^rgba\(140, 203, 255/);
    expect(screen.getByTitle("12/19 토 11:00 · 지은만 됨").style.backgroundColor).toMatch(/^rgba\(250, 166, 176/);
    expect(screen.getByTitle("12/19 토 10:30 · 2명").style.backgroundColor).toMatch(/^rgba?\(255, 225, 77/);
  });

  test("the legend names each friend's color", async () => {
    const { ResultsGrid } = await import("@/components/ResultsGrid");
    const people: Participant[] = [
      { id: "a", roomId: "r1", name: "민수", slots: { "2026-12-19": [0] }, updatedAt: "", color: "#8ccbff" },
      { id: "b", roomId: "r1", name: "지은", slots: { "2026-12-19": [0] }, updatedAt: "", color: "#faa6b0" },
    ];
    render(<ResultsGrid participants={people} today="2026-12-03" />);
    expect(screen.getByTestId("legend-민수").style.backgroundColor).toMatch(/^rgba\(140, 203, 255/);
    expect(screen.getByTestId("legend-지은").style.backgroundColor).toMatch(/^rgba\(250, 166, 176/);
  });

  test("hidden with no participants", async () => {
    const { ResultsGrid } = await import("@/components/ResultsGrid");
    const { container } = render(<ResultsGrid participants={[]} today="2026-12-03" />);
    expect(container).toBeEmptyDOMElement();
  });
});
