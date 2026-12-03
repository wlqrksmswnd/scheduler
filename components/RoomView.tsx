"use client";

import { useEffect, useMemo, useState } from "react";
import { deleteParticipant, listParticipants, saveParticipant, subscribeParticipants } from "@/lib/repo";
import { applyChange, isValidName, normalizeName } from "@/lib/participants";
import { rankCandidates } from "@/lib/ranking";
import { durationLabel, normalizeSlots } from "@/lib/slots";
import { useClientValue, useToday } from "@/lib/useToday";
import type { Participant, Room, Slots } from "@/lib/types";
import { AvailabilityEditor } from "./AvailabilityEditor";
import { ResultsList } from "./ResultsList";
import { SharePanel } from "./SharePanel";

type Props = { room: Room; initialParticipants: Participant[]; justCreated: boolean };
type Tab = "results" | "input";

const inputClass =
  "w-full rounded-xl border border-zinc-300 px-3 py-3 text-base outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

export function RoomView({ room, initialParticipants, justCreated }: Props) {
  const today = useToday();
  const [participants, setParticipants] = useState(initialParticipants);
  const [tab, setTab] = useState<Tab>(justCreated || initialParticipants.length > 0 ? "results" : "input");
  const [shareOpen, setShareOpen] = useState(justCreated);
  const shareUrl = useClientValue(() => `${window.location.origin}/r/${room.id}`);

  // 입력 탭 상태
  const [nameInput, setNameInput] = useState("");
  const [editingName, setEditingName] = useState<string | null>(null);
  const [draft, setDraft] = useState<Slots>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    // 서버 렌더 이후나 화면이 꺼져 있던 동안 놓친 변경을 따라잡는다.
    const refresh = () => {
      listParticipants(room.id)
        .then((list) => alive && setParticipants(list))
        .catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const unsubscribe = subscribeParticipants(
      room.id,
      (change) => setParticipants((list) => applyChange(list, change, room.id)),
      refresh,
    );
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      unsubscribe();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [room.id]);

  const candidates = useMemo(
    () => (today ? rankCandidates(participants, room.durationMinutes, today) : []),
    [participants, room.durationMinutes, today],
  );

  const start = () => {
    if (!today) return;
    if (!isValidName(nameInput)) {
      setError("이름을 적어주세요 (20자 이내)");
      return;
    }
    const name = normalizeName(nameInput);
    const existing = participants.find((p) => p.name === name);
    setError(null);
    setEditingName(name);
    setDraft(existing ? normalizeSlots(existing.slots, today) : {});
    setNotice(existing ? "기존 입력을 불러왔어요" : null);
  };

  const save = async () => {
    if (!editingName || !today) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await saveParticipant(room.id, editingName, normalizeSlots(draft, today));
      setParticipants((list) => applyChange(list, { type: "upsert", participant: saved }, room.id));
      setNotice("저장했어요");
      setTab("results");
    } catch {
      setError("저장하지 못했어요. 다시 시도해 주세요");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: Participant) => {
    if (!window.confirm(`${p.name}님의 입력을 지울까요?`)) return;
    try {
      await deleteParticipant(p.id);
      setParticipants((list) => applyChange(list, { type: "delete", id: p.id }, room.id));
      if (editingName === p.name) {
        setEditingName(null);
        setDraft({});
      }
    } catch {
      window.alert("지우지 못했어요. 다시 시도해 주세요");
    }
  };

  const tabClass = (t: Tab) =>
    `flex-1 rounded-lg py-2.5 text-sm font-semibold ${tab === t ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"}`;

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-bold break-words">{room.title}</h1>
        {room.description && <p className="mt-1 text-zinc-600 break-words">{room.description}</p>}
        {room.durationMinutes && (
          <p className="mt-2 inline-block rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">
            같이 놀 시간: {durationLabel(room.durationMinutes)}
          </p>
        )}
      </header>

      {shareOpen ? (
        shareUrl && <SharePanel url={shareUrl} title={room.title} />
      ) : (
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="self-start rounded-full border border-violet-200 px-4 py-2 text-sm font-medium text-violet-700"
        >
          🔗 링크 공유
        </button>
      )}

      <div role="tablist" className="flex gap-1 rounded-xl bg-zinc-100 p-1">
        <button role="tab" type="button" aria-selected={tab === "results"} className={tabClass("results")} onClick={() => setTab("results")}>
          결과 ({participants.length}명 참여)
        </button>
        <button role="tab" type="button" aria-selected={tab === "input"} className={tabClass("input")} onClick={() => setTab("input")}>
          내 시간 입력
        </button>
      </div>

      {notice === "저장했어요" && tab === "results" && (
        <p className="rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-700">저장했어요</p>
      )}

      {tab === "results" ? (
        <section role="tabpanel" className="flex flex-col gap-6">
          <ResultsList candidates={candidates} total={participants.length} />
          {participants.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-semibold text-zinc-700">참여한 사람</h2>
              <ul className="flex flex-wrap gap-2">
                {participants.map((p) => (
                  <li key={p.id} className="flex items-center gap-1 rounded-full bg-zinc-100 py-1 pr-1 pl-3 text-sm">
                    {p.name}
                    <button
                      type="button"
                      aria-label={`${p.name} 삭제`}
                      onClick={() => remove(p)}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 active:bg-zinc-200"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      ) : (
        <section role="tabpanel" className="flex flex-col gap-4">
          {editingName === null ? (
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-zinc-700">내 이름</span>
                <input
                  className={inputClass}
                  value={nameInput}
                  maxLength={20}
                  placeholder="이미 입력했다면 같은 이름으로 고칠 수 있어요"
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && start()}
                />
              </label>
              {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
              <button
                type="button"
                onClick={start}
                disabled={!today}
                className="rounded-xl bg-violet-600 py-3 font-semibold text-white disabled:opacity-50"
              >
                시작
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="font-semibold">{editingName}님의 시간</p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingName(null);
                    setNotice(null);
                  }}
                  className="text-sm text-zinc-500 underline"
                >
                  다른 이름으로
                </button>
              </div>
              {notice === "기존 입력을 불러왔어요" && (
                <p className="rounded-xl bg-violet-50 px-4 py-2 text-sm text-violet-700">{notice}</p>
              )}
              {today && <AvailabilityEditor value={draft} onChange={setDraft} today={today} />}
              <div className="sticky bottom-0 -mx-4 border-t border-zinc-100 bg-white/95 px-4 py-3 backdrop-blur">
                {error && <p role="alert" className="mb-2 text-sm text-rose-600">{error}</p>}
                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="w-full rounded-xl bg-violet-600 py-3.5 font-bold text-white disabled:opacity-50"
                >
                  {saving ? "저장하는 중…" : "저장"}
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
