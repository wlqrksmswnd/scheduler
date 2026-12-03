import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { RoomSettingsForm } from "@/components/RoomSettingsForm";
import { getRoom } from "@/lib/repo";
import { isRoomCode, normalizeRoomCode } from "@/lib/roomCode";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "방 설정 · 스케줄러", robots: { index: false } };

async function SettingsContent({ params }: Props) {
  const { id } = await params;
  const code = normalizeRoomCode(id);
  if (!isRoomCode(code)) notFound();
  if (code !== id) redirect(`/r/${code}/settings`);
  const room = await getRoom(code);
  if (!room) notFound();
  return <RoomSettingsForm room={room} />;
}

export default function RoomSettingsPage(props: Props) {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6">
      <Suspense fallback={<div aria-hidden className="h-80 rounded-lg bg-rule/70" />}>
        <SettingsContent {...props} />
      </Suspense>
    </main>
  );
}
