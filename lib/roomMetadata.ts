import type { Metadata } from "next";
import type { Room } from "./types";

export function buildRoomMetadata(room: Room): Metadata {
  const title = room.title;
  const description = room.description ? `${room.description} · 되는 시간 칠하면 됨` : "되는 시간 칠하면 됨";
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: ["/og.png"],
      type: "website",
      locale: "ko_KR",
      siteName: "스케줄러",
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}
