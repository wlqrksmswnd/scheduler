"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/useAuth";
import { CreateRoomForm } from "./CreateRoomForm";

/** 방 만들기는 로그인한 방장만. 아니면 로그인 화면으로 보냈다가 돌아온다. */
export function NewRoom() {
  const auth = useAuth();
  const router = useRouter();
  const signedOut = auth.status === "signedOut";

  useEffect(() => {
    if (signedOut) router.replace("/login?next=%2Fnew");
  }, [signedOut, router]);

  if (auth.status !== "signedIn") return <div aria-hidden className="h-96 rounded-lg bg-rule/70" />;
  return <CreateRoomForm defaultName={auth.user.nickname} />;
}
