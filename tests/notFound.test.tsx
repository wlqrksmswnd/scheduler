import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import RoomNotFound from "@/app/r/[id]/not-found";

test("not-found copy", () => {
  const { container } = render(<RoomNotFound />);
  expect(screen.getByRole("heading", { name: "그런 방 없음" })).toBeInTheDocument();
  expect(screen.getByText("링크나 코드가 틀렸거나, 오래돼서 정리된 방일 수 있음")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "메인으로" })).toHaveAttribute("href", "/");
  expect(container.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
});
