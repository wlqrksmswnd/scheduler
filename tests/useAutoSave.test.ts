import { act, renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { useAutoSave } from "@/lib/useAutoSave";

test("a change made while saving is saved right after, in order", async () => {
  const calls: number[] = [];
  let release: () => void = () => {};
  const save = vi.fn((n: number) => {
    calls.push(n);
    return n === 1 ? new Promise<number>((r) => (release = () => r(n))) : Promise.resolve(n);
  });
  const onSaved = vi.fn();
  const { result } = renderHook(() => useAutoSave(save, onSaved));

  let first!: Promise<boolean>;
  act(() => result.current.schedule(1));
  act(() => {
    first = result.current.flush();
  });
  act(() => result.current.schedule(2));
  let second!: Promise<boolean>;
  act(() => {
    second = result.current.flush();
  });
  await act(async () => {
    release();
    await Promise.all([first, second]);
  });
  expect(calls).toEqual([1, 2]);
  expect(onSaved.mock.calls.map((c) => c[0])).toEqual([1, 2]);
  expect(result.current.status).toBe("saved");
});

test("cancelling drops the pending change", async () => {
  const save = vi.fn(async (n: number) => n);
  const { result } = renderHook(() => useAutoSave(save, () => {}));
  act(() => result.current.schedule(1));
  act(() => result.current.schedule(null));
  await act(async () => {
    await result.current.flush();
  });
  expect(save).not.toHaveBeenCalled();
});
