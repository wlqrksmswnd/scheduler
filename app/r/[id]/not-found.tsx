import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { BrandTape } from "@/components/ui/BrandTape";

export default function RoomNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-5 pt-8">
      <BrandTape />
      <h1 className="mt-16 text-2xl font-black">그런 방 없음</h1>
      <p className="mt-2 text-[15px] leading-relaxed">링크나 코드가 틀렸거나, 오래돼서 정리된 방일 수 있음</p>
      <Link href="/" className={buttonClass("primary", "mt-8 self-start no-underline")}>
        메인으로
      </Link>
    </main>
  );
}
