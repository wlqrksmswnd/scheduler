import type { Metadata } from "next";
import { NewRoom } from "@/components/NewRoom";
import { BackLink, TopBar } from "@/components/ui/BackLink";

export const metadata: Metadata = { title: "방 만들기 · 스케줄러" };

export default function NewRoomPage() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6">
      <TopBar back={<BackLink href="/">메인으로</BackLink>} />
      <h1 className="mt-5 mb-6 text-2xl font-black">방 만들기</h1>
      <NewRoom />
    </main>
  );
}
