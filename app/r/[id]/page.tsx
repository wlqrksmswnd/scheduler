import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { RoomView } from "@/components/RoomView";
import { getRoom, listParticipants } from "@/lib/repo";
import { buildRoomMetadata } from "@/lib/roomMetadata";
import { isRoomCode, normalizeRoomCode } from "@/lib/roomCode";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = normalizeRoomCode((await params).id);
  const room = isRoomCode(code) ? await getRoom(code) : null;
  return room ? buildRoomMetadata(room) : { title: "그런 방 없음" };
}

async function RoomContent({ params, searchParams }: Props) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const code = normalizeRoomCode(id);
  if (!isRoomCode(code)) notFound();
  // 소문자나 하이픈 섞인 주소는 정리된 주소로 보낸다.
  if (code !== id) redirect(`/r/${code}${query.created === "1" ? "?created=1" : ""}`);
  const room = await getRoom(code);
  if (!room) notFound();
  const participants = await listParticipants(room.id);
  return <RoomView room={room} initialParticipants={participants} justCreated={query.created === "1"} />;
}

function RoomSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <div className="h-5 w-20 rounded bg-rule/70" />
      <div className="h-9 w-2/3 rounded-lg bg-rule/70" />
      <div className="h-4 w-1/2 rounded bg-rule/70" />
      <div className="mt-4 h-10 rounded-lg bg-rule/70" />
      <div className="h-24 rounded-lg bg-rule/70" />
      <div className="h-48 rounded-lg bg-rule/70" />
    </div>
  );
}

export default function RoomPage(props: Props) {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6 pb-4">
      <Suspense fallback={<RoomSkeleton />}>
        <RoomContent {...props} />
      </Suspense>
    </main>
  );
}
