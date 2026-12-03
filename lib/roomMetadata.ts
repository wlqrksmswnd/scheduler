import type { Metadata } from "next";
import type { Room } from "./types";

export function buildRoomMetadata(room: Room): Metadata {
  const title = `📅 ${room.title}`;
  const description = room.description ? `${room.description} · 가능한 시간을 골라줘` : "가능한 시간을 골라줘";
  return {
    title,
    description,
    openGraph: { title, description, images: ["/og.png"], type: "website", locale: "ko_KR" },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}
