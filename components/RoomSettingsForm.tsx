"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteRoom, updateRoom } from "@/lib/repo";
import type { Room } from "@/lib/types";
import { useAuth } from "@/lib/useAuth";
import { RoomInfoFields, roomInfoDraft, validateRoomInfo, type RoomInfoDraft } from "./RoomInfoFields";
import { BackLink, TopBar } from "./ui/BackLink";
import { Button, buttonClass } from "./ui/Button";
import { FieldError } from "./ui/TextField";

/** 방장만 쓰는 화면. 화면에서 막는 건 편의이고, 실제로는 DB(RLS)가 막는다. */
export function RoomSettingsForm({ room }: { room: Room }) {
  const auth = useAuth();
  const router = useRouter();
  const roomPath = `/r/${room.id}`;
  const isOwner = auth.status === "signedIn" && auth.user.id === room.ownerId;
  const denied = auth.status === "signedOut" || (auth.status === "signedIn" && !isOwner);
  const [draft, setDraft] = useState<RoomInfoDraft>(() => roomInfoDraft(room));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [disbanding, setDisbanding] = useState(false);
  const [disbandError, setDisbandError] = useState<string | null>(null);

  useEffect(() => {
    if (denied) router.replace(roomPath);
  }, [denied, roomPath, router]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const checked = validateRoomInfo(draft);
    if (!checked.ok) return setError(checked.error);
    const { info } = checked;
    setError(null);
    if (
      info.title === room.title &&
      info.description === room.description &&
      info.durationMinutes === room.durationMinutes
    ) {
      router.push(roomPath);
      return;
    }
    setSaving(true);
    try {
      await updateRoom(room.id, info);
      router.push(roomPath);
    } catch {
      setError("저장 못 함. 다시 해보셈");
      setSaving(false);
    }
  };

  const disband = async () => {
    if (disbanding) return;
    if (!window.confirm("방 해산할 거임? 다들 칠한 시간도 같이 지워지고 되돌릴 수 없음")) return;
    setDisbanding(true);
    setDisbandError(null);
    try {
      await deleteRoom(room.id);
      router.replace("/");
    } catch {
      setDisbandError("해산 못 함. 다시 해보셈");
      setDisbanding(false);
    }
  };

  return (
    <>
      <TopBar back={<BackLink href={roomPath}>방으로</BackLink>} />
      <h1 className="mt-5 text-2xl font-black">방 설정</h1>
      <p className="mt-1 text-sm text-ink-soft break-words">{room.title}</p>
      {!isOwner ? (
        <div aria-hidden className="mt-6 h-64 rounded-lg bg-rule/70" />
      ) : (
        // 칸이 적어 폼이 짧아도 저장 버튼은 화면 맨 아래에 붙어 있게 한다. 그만큼 아래를 비워 둔다.
        <form onSubmit={save} noValidate className="mt-6 flex flex-col gap-8 pb-32">
          <RoomInfoFields value={draft} onChange={setDraft} />
          {/* 되돌릴 수 없는 일이라 저장 막대와 떨어진 맨 아래에 둔다 */}
          <section className="mt-4 flex flex-col gap-2 border-t-[1.5px] border-dashed border-rule pt-6">
            <h2 className="text-sm font-bold">방 해산</h2>
            <p className="text-sm text-ink-soft">방과 다들 칠한 시간이 모두 지워짐. 되돌릴 수 없음</p>
            {disbandError && <FieldError>{disbandError}</FieldError>}
            <button
              type="button"
              onClick={disband}
              disabled={disbanding}
              className={buttonClass("secondary", "mt-1 self-start")}
            >
              {disbanding ? "해산하는 중…" : "방 해산하기"}
            </button>
          </section>
          <div className="fixed inset-x-0 bottom-0 z-10 border-t-[1.5px] border-ink bg-paper">
            <div className="mx-auto w-full max-w-md px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {error && (
                <div className="mb-2">
                  <FieldError>{error}</FieldError>
                </div>
              )}
              <Button type="submit" disabled={saving} className="w-full">
                {saving ? "저장하는 중…" : "저장"}
              </Button>
            </div>
          </div>
        </form>
      )}
    </>
  );
}
