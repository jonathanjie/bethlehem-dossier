import React, { useEffect, useRef, useState } from "react";
import type { RoomState, TrayId } from "../../shared/types";
import { ACT1_DISPATCHES, HISTORICITY_CARDS, STORY_DECKS, TRAY_META } from "../../shared/puzzleData";
import { createInitialLocalState, getOrCreatePlayerId, RoomClient } from "../lib/roomClient";
import { TrayA } from "./trays/TrayA";
import { TrayB } from "./trays/TrayB";
import { TrayC } from "./trays/TrayC";
import { TrayD } from "./trays/TrayD";
import { Act3Mobile } from "./Act3Mobile";
import { TwistCipher } from "./TwistCipher";
import { DossierLocker } from "./DossierLocker";
import { sfx } from "../lib/sfx";
import {
  Act1ShiftVisual,
  ArchiveCrestSvg,
  DeskStandbySvg,
  DispatchEnvelopeIcon,
  HistoricityMedallion,
  TrayEmblemIcon,
  UiActionIcon
} from "./art/PhoneAssets";

interface Props {
  initialRoomCode: string;
}

/** Framed 16:9 copy of the comic panel on the TV. Falls back to the crest if the image fails. */
const SlidePreview: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-md border-2 border-[#060D18] bg-[#060D18] shadow-[3px_3px_0_#E5A024]">
      {failed ? (
        <div className="flex h-full w-full items-center justify-center">
          <ArchiveCrestSvg className="h-20 w-20 opacity-80" />
        </div>
      ) : (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      )}
      <div className="pointer-events-none absolute inset-0 border border-[#F4E7CE]/20" />
    </div>
  );
};

export const MobilePlay: React.FC<Props> = ({ initialRoomCode }) => {
  const playerId = getOrCreatePlayerId();
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [name, setName] = useState(() => localStorage.getItem("bethlehem_player_name") || "");
  const [joined, setJoined] = useState(() => Boolean(localStorage.getItem("bethlehem_player_name")));
  const [state, setState] = useState<RoomState>(() => createInitialLocalState(initialRoomCode));
  const [activeTray, setActiveTray] = useState<TrayId>("A");
  const [guidedMode, setGuidedMode] = useState(() => localStorage.getItem("bethlehem_guided") !== "false");
  const [showHints, setShowHints] = useState(false);
  const [hintTier, setHintTier] = useState<0 | 1 | 2 | 3>(0);
  const [lockerOpen, setLockerOpen] = useState(false);
  const [soloShowAllCards, setSoloShowAllCards] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [act1Pick, setAct1Pick] = useState("");
  const clientRef = useRef<RoomClient | null>(null);

  useEffect(() => {
    if (!joined) return;
    const client = new RoomClient(
      roomCode,
      false,
      (s) => setState(s),
      (fb) => {
        if (fb.playerId === playerId) {
          setFeedback({ ok: fb.ok, message: fb.message });
          sfx.play(fb.ok ? "pin" : "error");
        }
      },
      playerId
    );
    clientRef.current = client;
    client.send({ type: "JOIN_ROOM", playerId, name, role: "player" });
    return () => client.close();
  }, [joined, roomCode, name, playerId]);

  if (!joined) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-[#0B1628] p-6 text-[#F4E7CE]">
        <div className="riso-card mx-auto w-full max-w-sm space-y-4 rounded-xl border-2 border-[#E5A024]/60 bg-[#12213A] p-6">
          <ArchiveCrestSvg className="mx-auto h-24 w-24" />
          <h1 className="text-center font-serif text-2xl font-bold text-[#F4E7CE]">Join Herod's Desk</h1>
          <div>
            <label className="font-mono text-xs font-bold uppercase text-[#E5A024]">Room Code</label>
            <input
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="mt-1 w-full rounded border border-[#E5A024]/40 bg-[#060D18] p-3 font-mono text-xl font-bold tracking-widest text-[#F4E7CE]"
            />
          </div>
          <div>
            <label className="font-mono text-xs font-bold uppercase text-[#E5A024]">Your Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sarah"
              className="mt-1 w-full rounded border border-[#E5A024]/40 bg-[#060D18] p-3 text-base text-[#F4E7CE]"
            />
          </div>
          <button
            disabled={!name.trim()}
            onClick={() => {
              localStorage.setItem("bethlehem_player_name", name.trim());
              setJoined(true);
            }}
            className="w-full rounded-lg bg-[#B8282E] py-3 font-bold uppercase tracking-wider text-[#F4E7CE] hover:bg-[#9E1F25] disabled:opacity-40"
          >
            Enter Archive
          </button>
        </div>
      </div>
    );
  }

  const currentOwnerId = state.trayOwners[activeTray];
  const isOwner = currentOwnerId === playerId;
  const isOpen = currentOwnerId === null;
  const ownerName = currentOwnerId ? state.players[currentOwnerId]?.name ?? "Teammate" : null;
  const readOnly = !isOwner;

  const playerCount = Object.keys(state.players).length;
  const seatIndex = state.players[playerId]?.seatIndex ?? 0;
  const showCard1 = soloShowAllCards || playerCount < 2 || seatIndex % 2 === 0;
  const showCard2 = soloShowAllCards || playerCount < 2 || seatIndex % 2 === 1;

  const activeSlide = state.storySlide
    ? STORY_DECKS[state.storySlide.deckId][state.storySlide.index]
    : null;

  const showLockerButton = state.phase === "TWIST_CIPHER" || state.phase === "ACT_3_ESCAPE_MAP";

  return (
    <div className="min-h-screen bg-[#0B1628] pb-24 text-[#F4E7CE]">
      {/* Sticky Top Header */}
      <div className="sticky top-0 z-20 border-b-2 border-[#E5A024]/40 bg-[#060D18]/95 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center justify-between">
          <span className="font-serif text-sm font-bold text-[#F4E7CE]">
            {name} · <span className="font-mono text-xs text-[#E5A024]">{state.roomCode}</span>
          </span>
          <div className="flex items-center gap-1.5">
            {showLockerButton && (
              <button
                type="button"
                onClick={() => setLockerOpen(true)}
                className="inline-flex items-center gap-1 rounded border border-[#E5A024] bg-[#12213A] px-2 py-1 text-[11px] font-bold text-[#E5A024]"
              >
                <UiActionIcon name="dossier" className="h-3.5 w-3.5 shrink-0" />
                Dossier
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const next = !guidedMode;
                setGuidedMode(next);
                localStorage.setItem("bethlehem_guided", String(next));
              }}
              className="inline-flex items-center gap-1 rounded border border-[#F4E7CE]/30 px-2 py-1 text-[11px] font-bold text-[#F4E7CE]"
            >
              <UiActionIcon name={guidedMode ? "guided" : "expert"} className="h-3.5 w-3.5 shrink-0" />
              {guidedMode ? "Guided" : "Expert"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowHints((v) => !v);
                setHintTier(1);
              }}
              className="inline-flex items-center gap-1 rounded bg-[#E5A024] px-2.5 py-1 text-[11px] font-bold text-[#060D18]"
            >
              <UiActionIcon name="hints" className="h-3.5 w-3.5 shrink-0" />
              Hints
            </button>
          </div>
        </div>

        {/* Sticky Shared Desk Tray Pool (Act 2) */}
        {state.phase === "ACT_2_DOSSIER" && (
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {(["A", "B", "C", "D"] as TrayId[]).map((tid) => {
              const pinned = Boolean(state.pinnedFindings[tid]);
              const holder = state.trayOwners[tid];
              const holderLabel = pinned
                ? "Done"
                : holder === playerId
                ? "Yours"
                : holder
                ? state.players[holder]?.name?.slice(0, 6) || "Busy"
                : "Open";
              const holderIcon = pinned ? "verifiedStamp" : holder === playerId ? "claimHand" : holder ? "peekEye" : null;
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => {
                    setActiveTray(tid);
                    setHintTier(0);
                    setFeedback(null);
                  }}
                  className={`rounded border-2 py-1.5 text-center text-xs transition ${
                    activeTray === tid
                      ? "border-[#E5A024] bg-[#12213A] font-bold text-[#F4E7CE]"
                      : "border-[#F4E7CE]/20 bg-[#0B1628] text-[#DFCFAF]"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <TrayEmblemIcon tray={tid} className="h-5 w-5 shrink-0" />
                    <span>{tid}</span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-center gap-0.5 text-[10px] text-[#E5A024]">
                    {holderIcon && <UiActionIcon name={holderIcon} className="h-3 w-3 shrink-0" />}
                    <span className="truncate">{holderLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mx-4 mt-3 rounded-lg border-2 p-3 text-xs font-semibold ${
            feedback.ok
              ? "border-[#E5A024] bg-[#12213A] text-[#F4E7CE]"
              : "border-[#B8282E] bg-[#7E191E]/40 text-[#F4E7CE]"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Main Mobile Workspace */}
      <div className="p-4">
        {activeSlide ? (
          <div className="riso-card space-y-4 rounded-xl border-2 border-[#E5A024] bg-[#12213A] p-5 text-center">
            <div className="inline-block border border-[#E5A024] bg-[#060D18] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#E5A024]">
              Watch the Main Screen · Case Briefing
            </div>
            <SlidePreview key={activeSlide.image} src={activeSlide.image} alt={activeSlide.title} />
            <h2 className="font-serif text-xl font-bold text-[#F4E7CE]">{activeSlide.title}</h2>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#E5A024]">
              {activeSlide.location}
            </p>
            <p className="text-sm leading-relaxed text-[#DFCFAF]">{activeSlide.caption}</p>
            <p className="text-[11px] text-[#DFCFAF]/70">
              Host advances panels on the Projector Board.
            </p>
          </div>
        ) : (
          <>
            {state.phase === "LOBBY" && (
              <div className="riso-card rounded-xl border-2 border-[#E5A024]/50 bg-[#12213A] p-6 text-center">
                <DeskStandbySvg className="mx-auto mb-3 h-auto w-full max-w-[280px]" />
                <p className="font-serif text-lg font-bold text-[#E5A024]">Connected to Herod's Desk</p>
                <p className="mt-2 text-xs text-[#DFCFAF]">
                  Watch the TV/Projector. Once everyone joins, the host will begin the briefing.
                </p>
              </div>
            )}

            {state.phase === "ACT_1_ONBOARDING" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border border-[#E5A024]/40 bg-[#12213A] px-3 py-2 text-[11px]">
                  <span className="font-bold text-[#E5A024]">
                    {playerCount >= 2 && !soloShowAllCards
                      ? "Your Shift Sheet — Partner holds the other card!"
                      : "Solo / Full View — Both Shift Cards"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSoloShowAllCards((v) => !v)}
                    className="rounded border border-[#F4E7CE]/30 px-2 py-0.5 text-[10px] text-[#F4E7CE]"
                  >
                    {soloShowAllCards ? "Split View" : "Show Both"}
                  </button>
                </div>

                {showCard1 && (
                  <div className="riso-card rounded-lg border-2 border-[#0B1628] bg-[#F4E7CE] p-3 text-xs text-[#0B1628]">
                    <h3 className="font-serif text-sm font-bold text-[#B8282E]">Card 1 · Palace Guard Shift Ledger</h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4">
                      <li>Eastern envoys enter exclusively via the <strong>Fish Gate</strong> after dusk.</li>
                      <li>Sentry logged arrival at <strong>Hora III (Night)</strong>.</li>
                      <li>Double-folded Eastern diplomatic linen weighs <strong>12 drachmae</strong>.</li>
                    </ul>
                    <Act1ShiftVisual card={1} />
                  </div>
                )}

                {showCard2 && (
                  <div className="riso-card rounded-lg border-2 border-[#0B1628] bg-[#F4E7CE] p-3 text-xs text-[#0B1628]">
                    <h3 className="font-serif text-sm font-bold text-[#B8282E]">Card 2 · Herod's Private Seal Guide</h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4">
                      <li>Foreign diplomatic dispatches use <strong>Crimson wax</strong>.</li>
                      <li>Authentic Eastern packets bear an <strong>8-pointed star (Star-8)</strong>.</li>
                    </ul>
                    <Act1ShiftVisual card={2} />
                  </div>
                )}

                <div className="riso-card rounded-lg border-2 border-[#E5A024] bg-[#12213A] p-3">
                  <p id="act1-dispatch-label" className="font-mono text-xs font-bold uppercase text-[#E5A024]">
                    Pin Authentic Dispatch (Compare with TV Envelopes)
                  </p>
                  <div role="group" aria-labelledby="act1-dispatch-label" className="mt-2 grid grid-cols-5 gap-1.5">
                    {ACT1_DISPATCHES.map((d) => {
                      const selected = act1Pick === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            sfx.play("click");
                            setAct1Pick(selected ? "" : d.id);
                          }}
                          className={`flex min-w-0 flex-col items-center gap-1 rounded border-2 px-0.5 py-1.5 transition ${
                            selected
                              ? "border-[#E5A024] bg-[#060D18] shadow-[2px_2px_0_#B8282E]"
                              : "border-[#F4E7CE]/20 bg-[#0B1628] hover:border-[#E5A024]/60"
                          }`}
                        >
                          <DispatchEnvelopeIcon selected={selected} className="h-6 w-9" />
                          <span
                            className={`font-mono text-[9px] font-bold tracking-tight ${selected ? "text-[#F7C65E]" : "text-[#DFCFAF]"}`}
                          >
                            {d.id}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={!act1Pick}
                    onClick={() => clientRef.current?.send({ type: "SUBMIT_ACT1", playerId, dispatchId: act1Pick })}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded bg-[#B8282E] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F4E7CE] disabled:opacity-40"
                  >
                    <UiActionIcon name="pinTack" className="h-4 w-4 shrink-0" />
                    {act1Pick ? `Pin Selected Dispatch · ${act1Pick}` : "Pin Selected Dispatch"}
                  </button>
                </div>
              </div>
            )}

            {state.phase === "ACT_2_DOSSIER" && (
              <div className="space-y-3">
                {/* Soft-Lock Claim / Peek / Take Over Bar */}
                <div className="flex items-center justify-between rounded-lg border border-[#E5A024]/40 bg-[#12213A] px-3 py-2 text-xs">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <TrayEmblemIcon tray={activeTray} className="h-5 w-5 shrink-0" />
                    <span>
                      <strong className="text-[#E5A024]">Tray {activeTray}:</strong>{" "}
                      {isOwner ? "You hold control" : isOpen ? "Open on desk" : `Peeking (${ownerName} holds control)`}
                    </span>
                    {!isOwner && !isOpen && <UiActionIcon name="peekEye" className="h-4 w-4 shrink-0 text-[#DFCFAF]" />}
                  </span>
                  {isOwner ? (
                    <button
                      type="button"
                      onClick={() => clientRef.current?.send({ type: "RELEASE_TRAY", playerId, tray: activeTray })}
                      className="shrink-0 rounded border border-[#F4E7CE]/30 px-2.5 py-1 text-[11px] text-[#DFCFAF]"
                    >
                      Put Down
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => clientRef.current?.send({ type: "CLAIM_TRAY", playerId, tray: activeTray })}
                      className="inline-flex shrink-0 items-center gap-1 rounded bg-[#E5A024] px-3 py-1 text-[11px] font-bold text-[#060D18]"
                    >
                      <UiActionIcon name="claimHand" className="h-3.5 w-3.5 shrink-0" />
                      {isOpen ? "Claim Tray" : "Take Over"}
                    </button>
                  )}
                </div>

                {activeTray === "A" && (
                  <TrayA
                    readOnly={readOnly}
                    solved={Boolean(state.pinnedFindings.A)}
                    guidedMode={guidedMode}
                    onPin={(code) => clientRef.current?.send({ type: "PIN_FINDING", playerId, tray: "A", code })}
                  />
                )}
                {activeTray === "B" && (
                  <TrayB
                    readOnly={readOnly}
                    solved={Boolean(state.pinnedFindings.B)}
                    guidedMode={guidedMode}
                    rotation={state.astrolabeRotationDeg}
                    onRotateAstrolabe={(rotationDeg) =>
                      clientRef.current?.send({ type: "SET_ASTROLABE_ROTATION", playerId, rotationDeg })
                    }
                    onPin={(code) => clientRef.current?.send({ type: "PIN_FINDING", playerId, tray: "B", code })}
                    onProjectBearing={(bearingDeg) =>
                      clientRef.current?.send({ type: "PROJECT_BEARING", playerId, bearingDeg })
                    }
                  />
                )}
                {activeTray === "C" && (
                  <TrayC
                    readOnly={readOnly}
                    solved={Boolean(state.pinnedFindings.C)}
                    guidedMode={guidedMode}
                    onPin={(code) => clientRef.current?.send({ type: "PIN_FINDING", playerId, tray: "C", code })}
                  />
                )}
                {activeTray === "D" && (
                  <TrayD
                    readOnly={readOnly}
                    solved={Boolean(state.pinnedFindings.D)}
                    guidedMode={guidedMode}
                    onPin={(code) => clientRef.current?.send({ type: "PIN_FINDING", playerId, tray: "D", code })}
                  />
                )}
              </div>
            )}

            {state.phase === "TWIST_CIPHER" && (
              <TwistCipher
                state={state}
                onChangeDials={(dials) => clientRef.current?.send({ type: "SET_CIPHER_DIALS", playerId, dials })}
                onSubmit={(phrase) => clientRef.current?.send({ type: "SUBMIT_TWIST", playerId, phrase })}
              />
            )}

            {state.phase === "ACT_3_ESCAPE_MAP" && (
              <Act3Mobile
                state={state}
                onOpenLocker={() => setLockerOpen(true)}
                onPreviewPath={(pathNodes) =>
                  clientRef.current?.send({ type: "PREVIEW_ESCAPE_PATH", playerId, pathNodes })
                }
                onSubmitMagi={(road, signal) => clientRef.current?.send({ type: "SUBMIT_MAGI", playerId, road, signal })}
                onSubmitPath={(pathNodes) =>
                  clientRef.current?.send({ type: "SUBMIT_ESCAPE_PATH", playerId, pathNodes })
                }
                onSubmitGiftSeal={(gold, frankincense, myrrh) =>
                  clientRef.current?.send({ type: "SUBMIT_GIFT_SEAL", playerId, gold, frankincense, myrrh })
                }
              />
            )}

            {state.phase === "DEBRIEF_HISTORICITY" && (
              <div className="space-y-3">
                <h2 className="font-serif text-xl font-bold text-[#E5A024]">Case Closed · What Was Real?</h2>
                {HISTORICITY_CARDS.map((c, idx) => {
                  const isCurrent = idx === state.debriefCardIdx;
                  return (
                    <div
                      key={c.title}
                      className={`rounded-lg border-2 p-3 text-xs transition ${
                        isCurrent
                          ? "border-[#E5A024] bg-[#F4E7CE] text-[#0B1628] ring-2 ring-[#E5A024]"
                          : "border-[#F4E7CE]/25 bg-[#F4E7CE]/85 text-[#0B1628]/80"
                      }`}
                    >
                      <div className="flex gap-3">
                        <HistoricityMedallion index={idx} className="h-14 w-14 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2 font-serif font-bold text-[#B8282E]">
                            <span>{c.title}</span>
                            {isCurrent && (
                              <span className="shrink-0 rounded bg-[#B8282E] px-1.5 py-0.5 font-mono text-[9px] text-[#F4E7CE]">
                                ON TV
                              </span>
                            )}
                          </div>
                          <p className="mt-1">{c.history}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      <DossierLocker state={state} open={lockerOpen} onClose={() => setLockerOpen(false)} />

      {/* Private 3-Tier Hints Drawer */}
      {showHints && state.phase === "ACT_2_DOSSIER" && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#E5A024] bg-[#060D18] p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase text-[#E5A024]">
              Private Hints · Tray {activeTray} (Hidden from TV)
            </span>
            <button type="button" onClick={() => setShowHints(false)} className="text-xs text-[#DFCFAF]">Close</button>
          </div>
          <p className="mt-2 text-xs text-[#F4E7CE]">{TRAY_META[activeTray].hints[Math.max(0, hintTier - 1)]}</p>
          <div className="mt-3 flex gap-2">
            {([1, 2, 3] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setHintTier(t);
                  clientRef.current?.send({ type: "LOG_HINT_USED", playerId, stage: `TRAY_${activeTray}`, tier: t });
                }}
                className={`flex-1 rounded py-1.5 text-xs font-bold ${
                  hintTier === t ? "bg-[#E5A024] text-[#060D18]" : "bg-[#12213A] text-[#F4E7CE]"
                }`}
              >
                Tier {t}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
