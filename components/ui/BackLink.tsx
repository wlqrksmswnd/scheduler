import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrowLeft } from "../icons";
import { BrandTape } from "./BrandTape";

// 손가락으로 누르기 쉽게 44px 높이를 잡고, 글자 줄은 왼쪽 여백에 맞춘다.
const backClass =
  "-ml-2 inline-flex min-h-11 items-center gap-1 px-2 text-sm font-bold text-ink no-underline active:text-ink-soft";

/**
 * 뒤로 가는 곳은 브라우저 기록이 아니라 화면마다 정해 둔다.
 * 단톡방 링크로 바로 들어온 사람은 돌아갈 기록이 없기 때문이다.
 */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={backClass}>
      <IconArrowLeft size={18} />
      {children}
    </Link>
  );
}

/** 같은 화면 안에서 앞 단계로 돌아갈 때 */
export function BackButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`${backClass} self-start`}>
      <IconArrowLeft size={18} />
      {children}
    </button>
  );
}

/** 하위 화면 맨 윗줄. 왼쪽은 뒤로, 오른쪽은 브랜드 라벨. */
export function TopBar({ back }: { back: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      {back}
      <div className="flex">
        <BrandTape />
      </div>
    </div>
  );
}
