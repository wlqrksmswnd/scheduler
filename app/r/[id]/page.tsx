import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoomView } from "@/components/RoomView";
import { getRoom, listParticipants } from "@/lib/repo";
import { buildRoomMetadata } from "@/lib/roomMetadata";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const room = await getRoom(id);
  return room ? buildRoomMetadata(room) : { title: "방을 찾을 수 없어요" };
}

async function RoomContent({ params, searchParams }: Props) {
  const { id } = await params;
  const room = await getRoom(id);
  if (!room) notFound();
  const [participants, query] = await Promise.all([listParticipants(room.id), searchParams]);
  return <RoomView room={room} initialParticipants={participants} justCreated={query.created === "1"} />;
}

function RoomSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4">
      <div className="h-8 w-2/3 rounded-lg bg-zinc-100" />
      <div className="h-4 w-1/2 rounded bg-zinc-100" />
      <div className="mt-4 h-11 rounded-xl bg-zinc-100" />
      <div className="h-20 rounded-2xl bg-zinc-100" />
      <div className="h-20 rounded-2xl bg-zinc-100" />
    </div>
  );
}

export default function RoomPage(props: Props) {
  return (
    <main className="mx-auto w-full max-w-md px-4 pt-8 pb-4">
      <Suspense fallback={<RoomSkeleton />}>
        <RoomContent {...props} />
      </Suspense>
    </main>
  );
}
