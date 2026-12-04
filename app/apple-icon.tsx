import { ImageResponse } from "next/og";

// 아이폰 홈 화면 아이콘. 투명하면 iOS가 검게 채우므로 종이색 바탕을 깐다.
// 모양은 app/icon.svg(형광펜 그은 달력)와 같다.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const INK = "#3a3530";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#faf7f2" }}>
        <svg width="180" height="180" viewBox="0 0 180 180">
          <g transform="translate(36 34) scale(3.4)">
            <rect x="3.5" y="6" width="26" height="24" rx="5" fill={INK} />
            <rect x="2" y="4.5" width="26" height="24" rx="5" fill="#fffdf8" stroke={INK} strokeWidth="1.6" />
            <path d="M2 11 H28" stroke={INK} strokeWidth="1.6" />
            <path d="M6.2 15.6 L24.8 14.8 L25.6 22 L7 22.8 Z" fill="#ffe14d" />
            <path d="M10 2 V7.5 M20 2 V7.5" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
