import type { Metadata, Viewport } from "next";
import { Gothic_A1, Gowun_Dodum } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// 두 서체 모두 korean 하위 집합을 따로 고를 수 없다. 한글 글자는 unicode-range로 필요할 때 받는다.
const gowun = Gowun_Dodum({ weight: "400", subsets: ["latin"], variable: "--font-gowun", display: "swap" });
const gothic = Gothic_A1({
  weight: ["400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-gothic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "스케줄러",
  description: "친구들이랑 다 같이 되는 시간 찾아줌",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${gowun.variable} ${gothic.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-paper text-ink paper-grid font-body">{children}</body>
    </html>
  );
}
