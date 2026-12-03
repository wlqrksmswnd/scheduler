import Link from "next/link";

export default function RoomNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 pt-24 text-center">
      <p className="text-4xl">🤔</p>
      <h1 className="text-xl font-bold">방을 찾을 수 없어요</h1>
      <p className="text-sm text-zinc-500">링크가 잘못됐거나 오래돼서 정리된 방일 수 있어요.</p>
      <Link href="/" className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white">
        새 방 만들기
      </Link>
    </main>
  );
}
