/**
 * 드래그 중 포인터가 from 칸에서 to 칸으로 건너뛰어도 사이 칸을 모두 칠하거나(paint) 지운다.
 * 빠르게 문지르면 pointermove가 칸을 건너뛰기 때문이다. 넘겨받은 set을 고쳐서 돌려준다.
 */
export function paintBetween(set: Set<number>, from: number, to: number, paint: boolean): Set<number> {
  const [lo, hi] = from <= to ? [from, to] : [to, from];
  for (let i = lo; i <= hi; i++) {
    if (paint) set.add(i);
    else set.delete(i);
  }
  return set;
}
