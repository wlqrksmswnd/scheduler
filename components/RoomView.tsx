"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteParticipant, listParticipants, saveParticipant, subscribeParticipants } from "@/lib/repo";
import { applyChange, countedParticipants, hasRecorded, normalizeName } from "@/lib/participants";
import { colorOf, isPaintColor, pickPaintColor, saveMe, useStoredMe } from "@/lib/me";
import { rankCandidates } from "@/lib/ranking";
import { isScheduleOver, topCandidateEnd } from "@/lib/scheduleOver";
import { durationLabel, normalizeSlots } from "@/lib/slots";
import { useAuth } from "@/lib/useAuth";
import { useClientValue, useNowMinute, useToday } from "@/lib/useToday";
import type { Participant, Room, Slots } from "@/lib/types";
import { AvailabilityEditor } from "./AvailabilityEditor";
import { NameDialog } from "./NameDialog";
import { IconClose, IconSettings, IconShare } from "./icons";
import { ResultsGrid } from "./ResultsGrid";
import { ResultsList } from "./ResultsList";
import { SharePanel } from "./SharePanel";
import { BackButton, BackLink, TopBar } from "./ui/BackLink";
import { Button, buttonClass } from "./ui/Button";
import { FieldError } from "./ui/TextField";

type Props = { room: Room; initialParticipants: Participant[]; justCreated: boolean };
type Tab = "results" | "input";


const pill =
  "inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-memo px-3.5 py-1.5 text-sm font-bold no-underline active:bg-paper";

export function RoomView({ room, initialParticipants, justCreated }: Props) {
  const today = useToday();
  const auth = useAuth();
  const isOwner = auth.status === "signedIn" && auth.user.id === room.ownerId;
  const [participants, setParticipants] = useState(initialParticipants);
  const [tab, setTab] = useState<Tab>(justCreated || initialParticipants.length > 0 ? "results" : "input");
  const [shareOpen, setShareOpen] = useState(justCreated);
  const shareUrl = useClientValue(() => `${window.location.origin}/r/${room.id}`);

  // 입력 탭 상태. me는 이 방에서 내 이름과 형광펜 색이고, 브라우저에 기억해 둔다.
  const storedMe = useStoredMe(room.id);
  const hydrated = storedMe !== undefined;
  const me = storedMe ?? null;
  const editingName = me?.name ?? null;
  const [nameDialog, setNameDialog] = useState<"auto" | "open" | "closed">("auto");
  // 칠하던 것. 이름이 바뀌면 그 이름으로 저장된 시간부터 다시 시작한다.
  const [edit, setEdit] = useState<{ name: string; slots: Slots } | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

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

  // 방장 말고는 칠해야 인원으로 센다. 순위와 격자도 센 사람만으로 계산한다.
  const counted = useMemo(() => countedParticipants(participants), [participants]);
  const countedIds = useMemo(() => new Set(counted.map((p) => p.id)), [counted]);
  const candidates = useMemo(
    () => (today ? rankCandidates(counted, room.durationMinutes, today) : []),
    [counted, room.durationMinutes, today],
  );

  // 지난 날짜까지 넣어 매긴 1순위 시간이 지났으면 끝난 약속이다.
  const now = useNowMinute();
  const scheduleEnd = useMemo(() => topCandidateEnd(participants, room.durationMinutes), [participants, room.durationMinutes]);
  const scheduleOver = now !== null && isScheduleOver(scheduleEnd, now);

  const existing = editingName ? participants.find((p) => p.name === editingName) : undefined;
  const touched = edit !== null && edit.name === editingName;
  const draft: Slots = touched ? edit.slots : existing && today ? normalizeSlots(existing.slots, today) : {};
  const setDraft = (slots: Slots) => {
    if (!editingName || !today) return;
    setEdit({ name: editingName, slots });
    // 저장한 뒤에 또 고치면 "저장함"은 더 이상 맞지 않는다.
    setSaved(false);
    setSaveError(null);
  };
  // 칠하고 저장 안 한 채 나가려 하면 브라우저가 한 번 물어보게 한다.
  useEffect(() => {
    if (!touched) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [touched]);
  const loadedNotice = Boolean(existing) && !touched;

  // 이 이름으로 이미 칠한 사람이 있으면 그 사람 색을, 아니면 방에 아직 없는 색을 집는다.
  const colorFor = useCallback(
    (name: string) => {
      const same = participants.find((p) => p.name === name);
      if (same && isPaintColor(same.color)) return same.color;
      return pickPaintColor(Math.random, participants.map(colorOf));
    },
    [participants],
  );

  // 로그인했는데 이 방에서 쓴 이름이 없으면 닉네임과 새 형광펜으로 기억해 둔다.
  useEffect(() => {
    if (hydrated && !me && auth.status === "signedIn") {
      const name = normalizeName(auth.user.nickname);
      saveMe(room.id, { name, color: colorFor(name) });
    }
  }, [hydrated, me, auth, room.id, colorFor]);

  // 로그인 안 했고 기억한 이름도 없으면 들어오자마자 이름부터 묻는다.
  const askName =
    nameDialog === "open" || (nameDialog === "auto" && hydrated && !me && auth.status === "signedOut");

  const submitName = (raw: string) => {
    const name = normalizeName(raw);
    // 지금 이름 그대로면 색도 그대로, 아니면 그 사람 색이나 새 형광펜을 집는다.
    saveMe(room.id, { name, color: me && me.name === name ? me.color : colorFor(name) });
    setEdit(null);
    setSaved(false);
    setNameDialog("closed");
    setTab("input");
  };

  const closeNameDialog = useCallback(() => setNameDialog("closed"), []);

  /** 저장 버튼. 아직 아무것도 안 칠한 새 사람은 저장하지 않는다(인원에 안 들어가게). */
  const save = async () => {
    if (!editingName || !today || saving) return;
    const slots = normalizeSlots(draft, today);
    if (!hasRecorded({ slots }) && !existing) return setSaveError("시간부터 칠하셈");
    setSaving(true);
    setSaveError(null);
    try {
      const row = await saveParticipant(room.id, editingName, slots, me?.color);
      setParticipants((list) => applyChange(list, { type: "upsert", participant: row }, room.id));
      setEdit(null);
      setSaved(hasRecorded({ slots }));
      setTab("results");
    } catch {
      setSaveError("저장 못 함. 다시 해보셈");
    } finally {
      setSaving(false);
    }
  };

  const switchName = () => {
    if (touched && !window.confirm("저장 안 한 거 버리고 이름 바꿀 거임?")) return;
    setEdit(null);
    setSaveError(null);
    setNameDialog("open");
  };

  const remove = async (p: Participant) => {
    if (!window.confirm(`${p.name} 입력 지울 거임?`)) return;
    try {
      await deleteParticipant(p.id);
      setParticipants((list) => applyChange(list, { type: "delete", id: p.id }, room.id));
      if (editingName === p.name) setEdit(null);
    } catch {
      window.alert("못 지움. 다시 해보셈");
    }
  };

  const tabClass = (t: Tab) =>
    `py-2 text-base font-bold ${tab === t ? "text-ink" : "text-ink-soft"}`;

  return (
    <>
      {/* 이름 묻는 동안 뒤 화면은 눌리지도, 읽히지도 않게 한다 */}
      <div className="flex flex-col gap-6" inert={askName}>
        <header>
          <TopBar back={<BackLink href="/">메인으로</BackLink>} />
          {scheduleOver && (
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full border-[1.5px] border-ink bg-rule px-3 py-0.5 text-xs font-bold">일정 종료</span>
              <span className="text-ink-soft">1순위 시간이 지나감</span>
            </p>
          )}
          <h1 className="mt-4 font-display text-[30px] leading-tight break-words">{room.title}</h1>
          {room.description && <p className="mt-1.5 text-[15px] leading-relaxed break-words">{room.description}</p>}
          {room.durationMinutes && (
            <p className="mt-3 inline-block rounded-full border border-ink px-3 py-0.5 text-xs font-bold tabular-nums">
              같이 놀 시간 {durationLabel(room.durationMinutes)}
            </p>
          )}
        </header>

        {(!shareOpen || isOwner) && (
          <div className="flex flex-wrap gap-2">
            {!shareOpen && (
              <button type="button" onClick={() => setShareOpen(true)} className={pill}>
                <IconShare size={16} />
                공유하기
              </button>
            )}
            {isOwner && (
              <Link href={`/r/${room.id}/settings`} className={pill}>
                <IconSettings size={16} />
                방 설정
              </Link>
            )}
          </div>
        )}
        {shareOpen && shareUrl && <SharePanel url={shareUrl} code={room.id} title={room.title} />}

        <div role="tablist" className="flex gap-6 border-b-[1.5px] border-rule">
          <button
            role="tab"
            type="button"
            aria-selected={tab === "results"}
            className={tabClass("results")}
            onClick={() => setTab("results")}
          >
            <span className={`tabular-nums ${tab === "results" ? "hl-under" : ""}`}>결과 {counted.length}명</span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === "input"}
            className={tabClass("input")}
            onClick={() => setTab("input")}
          >
            <span className={tab === "input" ? "hl-under" : ""}>내 시간 칠하기</span>
          </button>
        </div>

        {saved && tab === "results" && (
          <p role="status" className="-mt-2 text-sm">
            <span className="hl-under-mint">저장함</span>
          </p>
        )}

        {tab === "results" ? (
          <section role="tabpanel" className="flex flex-col gap-8">
            <ResultsList candidates={candidates} total={counted.length} />
            {today && <ResultsGrid participants={counted} today={today} />}
            {participants.length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-bold">참여한 사람</h2>
                <ul className="flex flex-wrap gap-2">
                  {participants.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center gap-0.5 rounded-full border border-ink bg-memo py-0.5 pr-0.5 pl-2 text-sm"
                    >
                      <span
                        aria-hidden
                        data-testid={`color-${p.name}`}
                        style={{ backgroundColor: colorOf(p) }}
                        className="mr-1 h-3.5 w-3.5 shrink-0 rounded-full border border-ink"
                      />
                      {p.name}
                      {!countedIds.has(p.id) && <span className="ml-1 text-xs text-ink-soft">아직 안 칠함</span>}
                      <button
                        type="button"
                        aria-label={`${p.name} 삭제`}
                        onClick={() => remove(p)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft active:bg-rule active:text-ink"
                      >
                        <IconClose size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ) : (
          <section role="tabpanel" className="flex flex-col gap-4">
            {/* 칠하던 건 그대로 두고 결과만 보러 간다 */}
            <BackButton onClick={() => setTab("results")}>결과로</BackButton>
            {editingName === null ? (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-ink-soft">이름부터 적으면 칠할 수 있음</p>
                <Button onClick={() => setNameDialog("open")} disabled={!today} className="w-full">
                  이름 적고 칠하기
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-lg font-bold">{editingName}의 시간</p>
                  <button
                    type="button"
                    onClick={switchName}
                    className={buttonClass("quiet", "shrink-0")}
                  >
                    다른 이름으로
                  </button>
                </div>
                {loadedNotice && (
                  <p role="status" className="-mt-2 text-sm">
                    <span className="hl-under-mint">전에 쓴 거 불러옴</span>
                  </p>
                )}
                {today && <AvailabilityEditor value={draft} onChange={setDraft} today={today} color={me?.color} />}
                <div className="sticky bottom-0 -mx-5 border-t-[1.5px] border-ink bg-paper px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                  {saveError ? (
                    <div className="mb-2">
                      <FieldError>{saveError}</FieldError>
                    </div>
                  ) : (
                    touched && (
                      <p role="status" className="mb-2 text-center text-xs text-ink-soft">
                        저장 안 한 거 있음
                      </p>
                    )
                  )}
                  <Button onClick={save} disabled={saving} className="w-full">
                    {saving ? "저장하는 중…" : "저장하기"}
                  </Button>
                </div>
              </>
            )}
          </section>
        )}
      </div>
      {askName && <NameDialog onSubmit={submitName} onClose={closeNameDialog} />}
    </>
  );
}
