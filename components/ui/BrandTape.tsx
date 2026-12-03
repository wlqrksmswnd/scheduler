import Link from "next/link";

/** 브랜드 라벨. 마스킹테이프는 화면당 이것 하나다. */
export function BrandTape() {
  return (
    <Link
      href="/"
      className="inline-block self-start -rotate-2 bg-hl-mint/85 px-3.5 py-1 text-xs font-bold tracking-wide text-ink no-underline"
    >
      스케줄러
    </Link>
  );
}
