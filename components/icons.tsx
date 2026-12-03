import type { ReactNode } from "react";

/**
 * 펜으로 그린 선 아이콘. 24 격자, 1.75 흑연 선, 둥근 끝.
 * 선이 살짝 휘거나 덜 닫혀 손맛이 나되, 형태는 한눈에 읽히게 한다.
 */
type IconProps = { size?: number };

function Svg({ size = 20, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function IconLink(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M10.2 13.9a4 4 0 0 0 5.9.3l3-3a4.1 4.1 0 0 0-5.8-5.8l-1.6 1.5" />
      <path d="M13.8 10.1a4 4 0 0 0-5.9-.3l-3 3.1a4.1 4.1 0 0 0 5.8 5.7l1.5-1.4" />
    </Svg>
  );
}

export function IconCopy(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9.2 8.6c3.6-.2 7.3-.1 10.8.1.3 3.7.3 7.4.1 11.2-3.7.3-7.4.2-11.1 0-.2-3.8-.1-7.5.2-11.3Z" />
      <path d="M5.1 15.4c-.3-3.5-.3-7 0-10.5 3.4-.2 6.9-.2 10.4.1" />
    </Svg>
  );
}

export function IconShare(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12.1 14.6c-.1-3.6 0-7.3.1-10.9" />
      <path d="M8.3 7.4c1.3-1.4 2.5-2.7 3.9-3.9 1.3 1.2 2.6 2.5 3.8 3.9" />
      <path d="M8.6 10.6H6.2c-.4 3.2-.3 6.5 0 9.7 3.9.3 7.8.3 11.7 0 .3-3.2.3-6.5 0-9.7h-2.4" />
    </Svg>
  );
}

export function IconClose(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6.3 6.1c3.9 3.8 7.7 7.7 11.4 11.7" />
      <path d="M17.6 6.4c-3.8 3.8-7.6 7.6-11.3 11.5" />
    </Svg>
  );
}

export function IconCheck(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4.8 12.6c1.6 1.5 3.2 3.1 4.7 4.8 3.2-3.8 6.4-7.5 9.8-11" />
    </Svg>
  );
}

export function IconSettings(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4.2 7.1h8.3M17.2 7h2.6" />
      <path d="M14.9 4.8c1.3-.1 2.3.9 2.3 2.2s-1 2.3-2.3 2.3-2.3-1-2.3-2.3 1-2.1 2.3-2.2Z" />
      <path d="M4.1 16.9h2.7M11.4 17h8.4" />
      <path d="M9.1 14.7c1.3 0 2.3 1 2.3 2.3s-1 2.3-2.3 2.3-2.3-1-2.3-2.3 1-2.3 2.3-2.3Z" />
    </Svg>
  );
}

export function IconChevronRight(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9.3 5.6c2.2 2.1 4.3 4.2 6.3 6.5-2 2.2-4.1 4.3-6.3 6.3" />
    </Svg>
  );
}

export function IconEye(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2.8 12.2c2.3-3.6 5.4-5.8 9.2-5.8s6.9 2.1 9.2 5.6c-2.3 3.6-5.4 5.8-9.2 5.8s-6.9-2-9.2-5.6Z" />
      <path d="M12 9.4c1.6 0 2.7 1.1 2.7 2.7s-1.2 2.6-2.7 2.6-2.7-1.1-2.6-2.7c0-1.5 1.1-2.6 2.6-2.6Z" />
    </Svg>
  );
}

export function IconEyeOff(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9.6 6.8c.8-.2 1.6-.3 2.4-.3 3.8 0 6.9 2.1 9.2 5.6-.7 1.1-1.5 2.1-2.4 2.9" />
      <path d="M15.9 16.8c-1.2.6-2.5.9-3.9.9-3.8 0-6.9-2-9.2-5.5 1-1.6 2.2-2.9 3.5-3.9" />
      <path d="M10.2 10.3a2.6 2.6 0 0 0 3.6 3.6" />
      <path d="M4.1 3.9c5.4 5.3 10.6 10.6 15.8 16.1" />
    </Svg>
  );
}

export function IconArrowLeft(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M19.4 12.1c-4.8-.2-9.6-.1-14.5.1" />
      <path d="M10.6 6.3c-2 1.9-3.9 3.8-5.7 5.9 1.8 2 3.7 3.9 5.7 5.7" />
    </Svg>
  );
}
