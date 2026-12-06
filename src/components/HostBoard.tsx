import React, { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import type { HostAction, RoomState, TrayId } from "../../shared/types";
import {
  ACT1_DISPATCHES,
  ESCAPE_NODES,
  HISTORICITY_CARDS,
  MAGI_ROADS,
  PATROL_SCHEDULE,
  TRAY_META,
  TWIST_CIPHER
} from "../../shared/puzzleData";
import { decodeWithDials } from "../../shared/validation";
import { createInitialLocalState, getInitialJoinOrigin, getTransportMode, RoomClient } from "../lib/roomClient";
import { ComicSlideshow } from "./ComicSlideshow";
import { WarRoomBackdrop } from "./art/WarRoomBackdrop";
import { JudeaEscapeMapSvg } from "./art/JudeaEscapeMapSvg";
import { DispatchGlyphIcon } from "./art/RisoIcons";
import { HistoricityMedallion, TrayEmblemIcon, UiActionIcon } from "./art/PhoneAssets";
import { sfx } from "../lib/sfx";
import { soundtrack, type MusicCue } from "../lib/soundtrack";

interface Props {
  roomCode: string;
}

const WAX_BADGE: Record<string, string> = {
  Crimson: "bg-[#B8282E] text-[#F4E7CE] border-[#060D18]",
  Ochre: "bg-[#E5A024] text-[#060D18] border-[#060D18]",
  Cobalt: "bg-[#12213A] text-[#F4E7CE] border-[#060D18]"
};

function cueForPhase(phase: RoomState["phase"]): MusicCue {
  if (phase === "LOBBY") return "silent";
  if (phase === "TWIST_CIPHER") return "twist";
  if (phase === "ACT_3_ESCAPE_MAP") return "escape";
  if (phase === "DEBRIEF_HISTORICITY") return "dawn";
  return "warroom";
}

function formatElapsed(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return "—";
  const totalSecs = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

interface PinToast {
  id: number;
  title: string;
  subtitle: string;
}

export const HostBoard: React.FC<Props> = ({ roomCode }) => {
  const [state, setState] = useState<RoomState>(() => createInitialLocalState(roomCode));
  const [showHostDrawer, setShowHostDrawer] = useState(false);
  const [showAudioPopover, setShowAudioPopover] = useState(false);
  const [sfxMuted, setSfxMuted] = useState(() => sfx.muted);
  const [sfxVolume, setSfxVolume] = useState(() => sfx.volume);
  const [musicMuted, setMusicMuted] = useState(() => soundtrack.muted);
  const [musicVolume, setMusicVolume] = useState(() => soundtrack.volume);
  const [pinToast, setPinToast] = useState<PinToast | null>(null);
  const [recentPinTray, setRecentPinTray] = useState<TrayId | null>(null);
  const [now, setNow] = useState(Date.now());
  const [lanOrigins, setLanOrigins] = useState<string[]>([]);
  const [selectedOrigin, setSelectedOrigin] = useState<string>(() => getInitialJoinOrigin());
  const transportMode = getTransportMode();
  const clientRef = useRef<RoomClient | null>(null);
  const prevPhaseRef = useRef<string>(state.phase);
  const prevPinnedRef = useRef<Partial<Record<TrayId, string>>>({});
  const prevEscapeRef = useRef<{ magi: boolean; path: boolean; seal: boolean }>({
    magi: false,
    path: false,
    seal: false
  });

  useEffect(() => {
    const client = new RoomClient(
      roomCode,
      true,
      (s) => setState(s),
      () => {},
      "host"
    );
    clientRef.current = client;
    client.send({ type: "JOIN_ROOM", playerId: "host", name: "Host", role: "host" });
    return () => client.close();
  }, [roomCode]);

  useEffect(() => {
    if (transportMode !== "lan") return;
    fetch("/api/host-info")
      .then((r) => (r.ok ? r.json() : null))
      .then((info: { primaryOrigin?: string; lanOrigins?: string[] } | null) => {
        if (!info) return;
        if (Array.isArray(info.lanOrigins) && info.lanOrigins.length > 0) {
          setLanOrigins(info.lanOrigins);
        }
        if (info.primaryOrigin) {
          setSelectedOrigin(info.primaryOrigin);
        }
      })
      .catch(() => {});
  }, [transportMode]);

  useEffect(() => {
    const unlockAudio = () => soundtrack.unlock();
    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("keydown", unlockAudio, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
      soundtrack.setCue("silent");
    };
  }, []);

  useEffect(() => {
    soundtrack.setCue(cueForPhase(state.phase));
  }, [state.phase]);

  useEffect(() => {
    if (prevPhaseRef.current !== state.phase) {
      const oldPhase = prevPhaseRef.current;
      prevPhaseRef.current = state.phase;
      if (state.phase === "LOBBY") {
        prevPinnedRef.current = {};
        prevEscapeRef.current = { magi: false, path: false, seal: false };
        setPinToast(null);
        setRecentPinTray(null);
      } else {
        sfx.play(state.phase === "DEBRIEF_HISTORICITY" ? "victory" : "twist");
        if (oldPhase === "ACT_1_ONBOARDING" && state.phase === "ACT_2_DOSSIER") {
          setPinToast({
            id: Date.now(),
            title: "VERIFIED · ACT 1 DISPATCH",
            subtitle: `DISP-53 · Pinned by ${state.act1PinnedBy ?? "Analyst"}`
          });
        }
      }
    }
  }, [state.phase, state.act1PinnedBy]);

  // Pin & Objective celebration toast + stamp slam
  useEffect(() => {
    (["A", "B", "C", "D"] as TrayId[]).forEach((tid) => {
      const pin = state.pinnedFindings[tid];
      if (pin && !prevPinnedRef.current[tid]) {
        prevPinnedRef.current[tid] = pin.code;
        setRecentPinTray(tid);
        setPinToast({
          id: Date.now(),
          title: `VERIFIED · TRAY ${tid} · ${pin.code}`,
          subtitle: `${pin.label} · Pinned by ${pin.pinnedBy}`
        });
        sfx.play("stamp");
      } else if (!pin && prevPinnedRef.current[tid]) {
        delete prevPinnedRef.current[tid];
      }
    });

    const esc = state.escapeState;
    if (esc.magiRerouted && !prevEscapeRef.current.magi) {
      prevEscapeRef.current.magi = true;
      setPinToast({ id: Date.now(), title: "BEACON LIT · MAGI REROUTED", subtitle: esc.magiCode ?? "Verified" });
      sfx.play("stamp");
    }
    if (esc.pathLocked && !prevEscapeRef.current.path) {
      prevEscapeRef.current.path = true;
      setPinToast({ id: Date.now(), title: "ESCAPE ROUTE LOCKED", subtitle: "Bethlehem → Egypt border cleared" });
      sfx.play("stamp");
    }
    if (esc.giftSealLocked && !prevEscapeRef.current.seal) {
      prevEscapeRef.current.seal = true;
      setPinToast({ id: Date.now(), title: "PROVISION SEAL UNLOCKED", subtitle: esc.giftSealCode ?? "Verified" });
      sfx.play("stamp");
    }
  }, [state.pinnedFindings, state.escapeState]);

  useEffect(() => {
    if (!pinToast) return;
    const t = setTimeout(() => setPinToast(null), 4200);
    return () => clearTimeout(t);
  }, [pinToast]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "h") setShowHostDrawer((v) => !v);
      if (e.key === "Escape") {
        setShowAudioPopover(false);
        setShowHostDrawer(false);
      }
      if (e.code === "Space" && state.phase !== "LOBBY" && !state.storySlide) {
        e.preventDefault();
        clientRef.current?.send({ type: "HOST_COMMAND", action: "TOGGLE_PAUSE" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.phase, state.storySlide]);

  const sendHost = (action: HostAction) => {
    soundtrack.unlock();
    clientRef.current?.send({ type: "HOST_COMMAND", action });
  };

  const kickPlayer = (targetPlayerId: string) => {
    clientRef.current?.send({ type: "HOST_KICK_PLAYER", targetPlayerId });
  };

  const toggleMusicMute = () => {
    const next = !musicMuted;
    setMusicMuted(next);
    soundtrack.setMuted(next);
    soundtrack.unlock();
  };

  const toggleSfxMute = () => {
    const next = !sfxMuted;
    setSfxMuted(next);
    sfx.setMuted(next);
  };

  const remainingMs = state.paused
    ? state.remainingMsWhenPaused
    : state.timerEndsAt
    ? Math.max(0, state.timerEndsAt - now)
    : 55 * 60 * 1000;
  const mins = Math.floor(remainingMs / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000);
  const inGraceTime =
    state.phase !== "LOBBY" && state.phase !== "DEBRIEF_HISTORICITY" && !state.paused && remainingMs === 0;
  const bothMuted = musicMuted && sfxMuted;

  const isMidnight = state.phase === "ACT_3_ESCAPE_MAP" || state.phase === "DEBRIEF_HISTORICITY";
  const isTwist = state.phase === "TWIST_CIPHER";
  const joinUrl = `${selectedOrigin}/play?room=${state.roomCode}`;
  const playerList = Object.values(state.players);

  const activePath = state.escapeState.pathLocked
    ? state.escapeState.pathNodes
    : state.escapeState.previewPathNodes ?? ["N0"];
  const lastPreviewNode = ESCAPE_NODES.find((n) => n.id === activePath[activePath.length - 1]) ?? ESCAPE_NODES[0];
  const currentHora = lastPreviewNode.hora;
  const decodedTwist = decodeWithDials(TWIST_CIPHER.ciphertext, state.cipherDials ?? [0, 0, 0, 0]);
  const cardIdx = state.debriefCardIdx ?? 0;

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#0B1628] px-6 py-4 text-[#F4E7CE]">
      <WarRoomBackdrop isTwist={isTwist} />
      <div className="riso-grain pointer-events-none fixed inset-0" />

      {/* Celebratory Pin / Objective Toast */}
      {pinToast && (
        <div
          key={pinToast.id}
          className="anim-toast-in pointer-events-none fixed bottom-16 left-1/2 z-50 max-w-md rounded-xl border-2 border-[#E5A024] bg-[#060D18]/96 px-5 py-2.5 text-center shadow-[4px_4px_0_#B8282E]"
        >
          <div className="font-mono text-xs font-black uppercase tracking-[0.2em] text-[#E5A024]">
            {pinToast.title}
          </div>
          <div className="mt-0.5 text-sm font-semibold text-[#F4E7CE]">{pinToast.subtitle}</div>
        </div>
      )}

      {/* Top Bar */}
      <header className="relative z-20 flex items-center justify-between border-b-2 border-[#E5A024]/40 pb-3">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#E5A024]">
            {isMidnight ? "MOONLIT ESCAPE MAP OF JUDEA · 4 BC" : "HEROD'S INTELLIGENCE DESK · JERUSALEM, 4 BC"}
          </p>
          <h1 className="font-serif text-2xl font-bold text-[#F4E7CE] md:text-3xl">The Bethlehem Dossier</h1>
        </div>

        <div className="relative flex items-center gap-3">
          <div className="text-right">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#E5A024]">Room</div>
            <div className="font-mono text-xl font-bold tracking-widest md:text-2xl">{state.roomCode}</div>
          </div>
          {state.phase !== "LOBBY" && (
            <div
              className={`rounded-lg border-2 px-3.5 py-1.5 font-mono text-2xl font-bold md:text-3xl ${
                inGraceTime
                  ? "animate-pulse border-[#B8282E] bg-[#7E191E]/85 text-[#F4E7CE]"
                  : "border-[#E5A024] bg-[#060D18] text-[#E5A024]"
              }`}
            >
              {state.paused
                ? "PAUSED"
                : inGraceTime
                ? "00:00 GRACE"
                : `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`}
            </div>
          )}
          <button
            onClick={() => {
              soundtrack.unlock();
              setShowAudioPopover((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded border border-[#F4E7CE]/30 bg-[#12213A] px-3 py-1.5 text-xs font-bold text-[#F4E7CE] hover:border-[#E5A024]"
            title="Soundtrack & Sound Effects"
          >
            <UiActionIcon name={bothMuted ? "audioOff" : "audioOn"} className="h-4 w-4 shrink-0" />
            {bothMuted ? "Audio Off" : "Audio"}
          </button>
          <button
            onClick={() => setShowHostDrawer((v) => !v)}
            className="rounded border border-[#F4E7CE]/30 bg-[#12213A] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F4E7CE] hover:border-[#E5A024]"
          >
            Host (H)
          </button>

          {showAudioPopover && (
            <div className="riso-card absolute right-0 top-14 z-50 w-64 space-y-3 rounded-xl border-2 border-[#E5A024] bg-[#060D18] p-4 text-xs">
              <div className="flex items-center justify-between border-b border-[#E5A024]/30 pb-1.5">
                <span className="font-mono font-bold uppercase tracking-wider text-[#E5A024]">War Room Audio</span>
                <button onClick={() => setShowAudioPopover(false)} className="text-[#DFCFAF]">Close</button>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#F4E7CE]">Music Score</span>
                  <button
                    onClick={toggleMusicMute}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                      musicMuted ? "bg-[#12213A] text-[#DFCFAF]" : "bg-[#E5A024] text-[#060D18]"
                    }`}
                  >
                    {musicMuted ? "MUTED" : "ON"}
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(musicVolume * 100)}
                  onChange={(e) => {
                    const v = Number(e.target.value) / 100;
                    setMusicVolume(v);
                    soundtrack.setVolume(v);
                    soundtrack.unlock();
                  }}
                  aria-label="Music volume"
                  className="w-full accent-[#E5A024]"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#F4E7CE]">Sound Effects</span>
                  <button
                    onClick={toggleSfxMute}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                      sfxMuted ? "bg-[#12213A] text-[#DFCFAF]" : "bg-[#E5A024] text-[#060D18]"
                    }`}
                  >
                    {sfxMuted ? "MUTED" : "ON"}
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(sfxVolume * 100)}
                  onChange={(e) => {
                    const v = Number(e.target.value) / 100;
                    setSfxVolume(v);
                    sfx.setVolume(v);
                  }}
                  aria-label="SFX volume"
                  className="w-full accent-[#E5A024]"
                />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Non-blocking 00:00 Dawn Grace-Time Strip */}
      {inGraceTime && (
        <div className="relative z-10 mt-2 flex items-center justify-between rounded-lg border-2 border-[#B8282E] bg-[#7E191E]/85 px-4 py-2 text-xs text-[#F4E7CE]">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#060D18] px-2 py-0.5 font-mono font-bold uppercase tracking-wider text-[#E5A024]">
              Dawn Break · Grace Time
            </span>
            <span className="font-semibold">
              First light is touching the Bethlehem hills — finish your active mission cleanly without losing progress!
            </span>
          </div>
          <button
            onClick={() => sendHost("ADJUST_TIMER_PLUS5")}
            className="shrink-0 rounded bg-[#E5A024] px-2.5 py-1 font-mono text-[11px] font-bold text-[#060D18]"
          >
            +5 Min Dawn Delay
          </button>
        </div>
      )}

      {/* Main Projector Stage */}
      <main className="relative z-10 my-3 flex-1">
        {state.storySlide ? (
          <ComicSlideshow
            slideState={state.storySlide}
            onPrev={() => sendHost("STORY_PREV")}
            onNext={() => sendHost("STORY_NEXT")}
            onDismiss={() => sendHost("STORY_DISMISS")}
          />
        ) : (
          <>
            {state.phase === "LOBBY" && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div className="riso-card flex flex-col items-center justify-center rounded-xl border-2 border-[#060D18] bg-[#F4E7CE] p-8 text-[#0B1628]">
                  <span
                    className={`mb-3 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
                      transportMode === "lan"
                        ? "bg-[#0B1628] text-[#E5A024]"
                        : transportMode === "partykit"
                        ? "bg-[#12213A] text-[#F4E7CE]"
                        : "bg-[#B8282E] text-[#F4E7CE]"
                    }`}
                  >
                    {transportMode === "lan"
                      ? "Home Wi-Fi LAN · Ready for Phones"
                      : transportMode === "partykit"
                      ? "Cloud PartyKit Room"
                      : "Local Tabs Only · Run npm run lan for Phones"}
                  </span>
                  <QRCodeSVG value={joinUrl} size={220} fgColor="#0B1628" bgColor="#F4E7CE" />
                  <div className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-[#B8282E]">
                    Scan to Join on Phone
                  </div>
                  <div className="mt-1 font-mono text-6xl font-black tracking-[0.2em] text-[#0B1628]">{state.roomCode}</div>
                  <div className="mt-2 font-mono text-xs text-[#0B1628]/75">{joinUrl}</div>
                  {lanOrigins.length > 1 && (
                    <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                      {lanOrigins.map((originOption) => (
                        <button
                          key={originOption}
                          type="button"
                          onClick={() => setSelectedOrigin(originOption)}
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${
                            selectedOrigin === originOption
                              ? "border-[#B8282E] bg-[#B8282E] text-[#F4E7CE]"
                              : "border-[#0B1628]/30 bg-white/70 text-[#0B1628]"
                          }`}
                        >
                          {originOption.replace("http://", "")}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="riso-card flex flex-col justify-between rounded-xl border-2 border-[#E5A024]/50 bg-[#12213A] p-8">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-[#E5A024]">Analysts at the Desk ({playerList.length})</h2>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {playerList.length === 0 ? (
                        <p className="text-sm text-[#DFCFAF]">Waiting for 2–6 players to scan in...</p>
                      ) : (
                        playerList.map((p) => (
                          <span
                            key={p.id}
                            className="inline-flex items-center gap-2 rounded-full border border-[#E5A024]/60 bg-[#060D18] py-1.5 pl-4 pr-2.5 text-base font-bold text-[#F4E7CE]"
                          >
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${
                                p.connected ? "bg-[#E5A024]" : "bg-[#B8282E]"
                              }`}
                              title={p.connected ? "Connected" : "Reconnecting"}
                            />
                            <span>{p.name}</span>
                            <button
                              type="button"
                              onClick={() => kickPlayer(p.id)}
                              title={`Remove ${p.name}`}
                              aria-label={`Remove ${p.name}`}
                              className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#F4E7CE]/25 bg-[#12213A] font-mono text-xs text-[#DFCFAF] hover:border-[#B8282E] hover:bg-[#B8282E] hover:text-[#F4E7CE]"
                            >
                              ×
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => sendHost("START_GAME")}
                    className="mt-8 w-full rounded-xl bg-[#B8282E] py-4 text-lg font-bold uppercase tracking-widest text-[#F4E7CE] hover:bg-[#9E1F25]"
                  >
                    Begin Briefing (Act 1)
                  </button>
                </div>
              </div>
            )}

            {state.phase === "ACT_1_ONBOARDING" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-[#E5A024]">
                    Act 1 · Herod's Desk Blotter — Five Intercepted Envoy Envelopes
                  </h2>
                  <span className="rounded border border-[#E5A024]/40 bg-[#060D18] px-3 py-1 font-mono text-xs text-[#F4E7CE]">
                    Compare Card 1 &amp; Card 2 across your table
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
                  {ACT1_DISPATCHES.map((d) => (
                    <div
                      key={d.id}
                      className="riso-card flex flex-col justify-between rounded-xl border-2 border-[#060D18] bg-[#F4E7CE] p-4 text-[#0B1628]"
                    >
                      <div>
                        <div className="flex items-center justify-between border-b border-[#0B1628]/20 pb-2">
                          <span className="font-mono text-lg font-black text-[#B8282E]">{d.id}</span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${WAX_BADGE[d.wax] ?? ""}`}>
                            {d.wax} Wax
                          </span>
                        </div>
                        <div className="my-4 flex flex-col items-center justify-center rounded-lg border-2 border-[#0B1628]/20 bg-white/75 py-3">
                          <DispatchGlyphIcon glyph={d.glyph} className="h-10 w-10" />
                          <span className="mt-1.5 font-mono text-xs font-bold text-[#0B1628]">{d.glyph}</span>
                        </div>
                      </div>
                      <div className="space-y-1 text-xs">
                        <div><strong>Gate:</strong> {d.gate}</div>
                        <div><strong>Arrival:</strong> {d.hour}</div>
                        <div><strong>Weight:</strong> {d.weight} drachmae</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {state.phase === "ACT_2_DOSSIER" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-[#E5A024]">
                      Act 2 · Four Parallel Investigation Trays
                    </h2>
                    <p className="text-xs text-[#DFCFAF]">
                      Claim trays on your phones and share donor intel across the table to pin all 4 findings.
                    </p>
                  </div>

                  {/* Live Projected Style-D Compass Rose */}
                  <div className="riso-card flex items-center gap-3 rounded-xl border-2 border-[#E5A024]/60 bg-[#060D18] px-4 py-2">
                    <svg viewBox="0 0 80 80" className="h-14 w-14">
                      <circle cx="40" cy="40" r="35" fill="#0B1628" stroke="#E5A024" strokeWidth="2" />
                      <text x="40" y="13" textAnchor="middle" fill="#DFCFAF" fontSize="7" fontWeight="bold">0°</text>
                      <text x="68" y="42" textAnchor="middle" fill="#DFCFAF" fontSize="7">90°</text>
                      <text x="40" y="72" textAnchor="middle" fill="#DFCFAF" fontSize="7">180°</text>
                      <text x="12" y="42" textAnchor="middle" fill="#DFCFAF" fontSize="7">270°</text>
                      <g
                        transform={`rotate(${state.astrolabeRotationDeg} 40 40)`}
                        style={{ transition: "transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)" }}
                      >
                        <polygon points="40,14 44,40 40,66 36,40" fill="#E5A024" />
                        <polygon points="40,14 44,40 36,40" fill="#B8282E" />
                        <circle cx="40" cy="40" r="4" fill="#F4E7CE" />
                      </g>
                    </svg>
                    <div className="font-mono text-xs">
                      <div className="text-[10px] uppercase text-[#E5A024]">Live Astrolabe Ring</div>
                      <div className="text-sm font-bold text-[#F4E7CE]">Offset {state.astrolabeRotationDeg}°</div>
                      {state.projectedBearingDeg !== null && (
                        <div className="text-[11px] text-[#E5A024]">Pulsed Sighting: {state.projectedBearingDeg}°</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2">
                  {/* Animated Crimson Silk Evidence Web linking cross-tray dependencies */}
                  <svg
                    viewBox="0 0 1000 420"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-0 hidden h-full w-full md:block"
                  >
                    {[
                      { a: "A" as TrayId, b: "B" as TrayId, d: "M 260 110 L 740 110" },
                      { a: "A" as TrayId, b: "C" as TrayId, d: "M 260 110 L 260 310" },
                      { a: "A" as TrayId, b: "D" as TrayId, d: "M 260 110 L 740 310" },
                      { a: "B" as TrayId, b: "C" as TrayId, d: "M 740 110 L 260 310" },
                      { a: "C" as TrayId, b: "D" as TrayId, d: "M 260 310 L 740 310" }
                    ].map((link) => {
                      const active = Boolean(state.pinnedFindings[link.a] && state.pinnedFindings[link.b]);
                      const partial = Boolean(state.pinnedFindings[link.a] || state.pinnedFindings[link.b]);
                      return (
                        <path
                          key={`${link.a}-${link.b}`}
                          d={link.d}
                          fill="none"
                          stroke={active ? "#B8282E" : partial ? "#E5A024" : "#E5A024"}
                          strokeOpacity={active ? 0.92 : partial ? 0.42 : 0.16}
                          strokeWidth={active ? 4.5 : 2.5}
                          strokeDasharray={active ? "10 6" : "6 8"}
                          className={active ? "anim-dash" : ""}
                        />
                      );
                    })}
                    <circle
                      cx="500"
                      cy="210"
                      r="9"
                      fill={(["A", "B", "C", "D"] as TrayId[]).some((t) => Boolean(state.pinnedFindings[t])) ? "#B8282E" : "#12213A"}
                      stroke="#E5A024"
                      strokeWidth="2.5"
                    />
                  </svg>

                  {(["A", "B", "C", "D"] as TrayId[]).map((tid) => {
                    const meta = TRAY_META[tid];
                    const pin = state.pinnedFindings[tid];
                    const ownerId = state.trayOwners[tid];
                    const ownerName = ownerId ? state.players[ownerId]?.name : null;
                    const justPinned = recentPinTray === tid;
                    return (
                      <div
                        key={tid}
                        className={`riso-card relative z-10 rounded-xl border-2 p-6 transition ${
                          pin
                            ? "border-[#E5A024] bg-[#F4E7CE] text-[#0B1628]"
                            : "border-[#E5A024]/40 bg-[#12213A] text-[#F4E7CE]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2.5 font-serif text-xl font-bold">
                            <TrayEmblemIcon tray={tid} className="h-8 w-8 shrink-0" />
                            Tray {tid} · {meta.name}
                          </span>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded bg-[#060D18] px-2.5 py-1 font-mono text-xs font-bold text-[#E5A024] ${
                              justPinned ? "anim-stamp-slam" : ""
                            }`}
                          >
                            {pin && <UiActionIcon name="verifiedStamp" className="h-4 w-4 shrink-0" />}
                            {pin ? "VERIFIED" : ownerName ? `Held by ${ownerName}` : "OPEN ON DESK"}
                          </span>
                        </div>
                        {pin ? (
                          <div className="mt-4 rounded-lg border-2 border-[#B8282E] bg-white/85 p-4">
                            <div className="font-mono text-3xl font-black text-[#B8282E]">{pin.code}</div>
                            <div className="mt-1 text-base font-semibold">{pin.label}</div>
                            <div className="mt-1 text-xs text-[#0B1628]/70">Pinned by {pin.pinnedBy}</div>
                          </div>
                        ) : (
                          <p className="mt-4 text-sm text-[#DFCFAF]">
                            Claim Tray {tid} on any phone to inspect artifacts and cross-reference with the table.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {state.phase === "TWIST_CIPHER" && (
              <div className="riso-card mx-auto max-w-4xl space-y-6 rounded-2xl border-2 border-[#B8282E] bg-[#12213A] p-8 text-center">
                <p className="font-mono text-sm font-bold uppercase tracking-[0.25em] text-[#B8282E]">
                  All 4 Findings Pinned · Intercepted Red Seal Annex
                </p>
                <h2 className="font-serif text-3xl font-bold text-[#F4E7CE]">Herod's Brass 4-Dial Cipher Box (Order #9)</h2>

                <div className="mx-auto grid max-w-xl grid-cols-4 gap-4">
                  {(["A", "B", "C", "D"] as TrayId[]).map((t, idx) => (
                    <div key={t} className="rounded-xl border-2 border-[#E5A024] bg-[#060D18] p-3">
                      <div className="whitespace-nowrap font-mono text-xs text-[#E5A024]">
                        Ring {t} · {state.pinnedFindings[t]?.code ?? "—"}
                      </div>
                      <div className="mt-1 font-mono text-4xl font-black text-[#F4E7CE]">
                        {state.cipherDials?.[idx] ?? 0}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border-2 border-[#E5A024]/60 bg-[#060D18] p-6">
                  <div className="mb-2 font-mono text-xs uppercase tracking-widest text-[#DFCFAF]">
                    Ciphertext: {TWIST_CIPHER.ciphertext}
                  </div>
                  <div className="font-mono text-4xl font-black tracking-[0.22em] text-[#E5A024]">
                    {decodedTwist}
                  </div>
                </div>

                <p className="text-base text-[#F4E7CE]">
                  Engraved Rule: <em>"Dial the <strong>final digit</strong> of each verified Act 2 Finding in order (A → B → C → D) on any phone to rotate the brass rings."</em>
                </p>
              </div>
            )}

            {state.phase === "ACT_3_ESCAPE_MAP" && (
              <div className="grid grid-cols-12 gap-4">
                <div className="riso-card col-span-8 rounded-xl border-2 border-[#E5A024]/50 bg-[#12213A] p-4">
                  <div className="mb-1.5 flex items-center justify-between">
                    <h2 className="font-serif text-lg font-bold text-[#E5A024] md:text-xl">
                      Moonlit Escape Map of Judea · Active Step: {currentHora}
                    </h2>
                    {state.escapeState.fogActive && (
                      <span className="rounded border border-[#F4E7CE]/40 bg-[#060D18] px-2.5 py-0.5 font-mono text-xs font-bold text-[#F4E7CE]">
                        FOG OVER JUDEA ACTIVE
                      </span>
                    )}
                  </div>
                  <div className="mx-auto max-w-[700px]">
                    <JudeaEscapeMapSvg
                      activePath={activePath}
                      pathLocked={state.escapeState.pathLocked}
                      currentHora={currentHora}
                      fogActive={state.escapeState.fogActive}
                    />
                  </div>
                </div>

                <div className="col-span-4 space-y-2.5">
                  <div className="riso-card rounded-xl border-2 border-[#E5A024]/40 bg-[#12213A] p-3">
                    <h3 className="font-serif text-sm font-bold text-[#E5A024]">Act 3 Objectives</h3>
                    <ul className="mt-1.5 space-y-1 text-xs">
                      <li className={state.escapeState.magiRerouted ? "font-bold text-[#E5A024]" : "text-[#DFCFAF]"}>
                        {state.escapeState.magiRerouted ? "✓" : "○"} 1. Reroute Magi ({state.escapeState.magiCode ?? "Pending"})
                      </li>
                      <li className={state.escapeState.pathLocked ? "font-bold text-[#E5A024]" : "text-[#DFCFAF]"}>
                        {state.escapeState.pathLocked ? "✓" : "○"} 2. Midnight Route ({state.escapeState.pathLocked ? "Locked" : "Pending"})
                      </li>
                      <li className={state.escapeState.giftSealLocked ? "font-bold text-[#E5A024]" : "text-[#DFCFAF]"}>
                        {state.escapeState.giftSealLocked ? "✓" : "○"} 3. Provision Seal ({state.escapeState.giftSealCode ?? "Pending"})
                      </li>
                    </ul>
                  </div>

                  <div className="riso-card rounded-xl border-2 border-[#E5A024]/40 bg-[#12213A] p-3 text-xs">
                    <h3 className="font-serif text-sm font-bold text-[#E5A024]">Garrison Patrol Schedule</h3>
                    <div className="mt-1.5 space-y-1">
                      {PATROL_SCHEDULE.map((p) => (
                        <div key={p.nodeId} className="flex justify-between gap-2 border-b border-[#060D18] pb-0.5">
                          <span className="font-mono text-[#F4E7CE]">{p.nodeId} · {p.location}</span>
                          <span className="shrink-0 whitespace-nowrap font-mono font-semibold text-red-300">{p.patrolHours}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="riso-card rounded-xl border-2 border-[#E5A024]/40 bg-[#12213A] p-3 text-xs">
                    <h3 className="font-serif text-sm font-bold text-[#E5A024]">Eastern Return Roads (Order #9)</h3>
                    <div className="mt-1.5 space-y-1">
                      {MAGI_ROADS.map((r) => (
                        <div key={r.code} className="flex justify-between gap-2 border-b border-[#060D18] pb-0.5">
                          <span className="font-mono font-bold text-[#F4E7CE]">{r.code} ({r.bearing} / {r.beacon})</span>
                          <span className={r.status === "Clear" ? "font-semibold text-[#E5A024]" : "font-semibold text-red-300"}>{r.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {state.phase === "DEBRIEF_HISTORICITY" && (
              <div className="mx-auto max-w-4xl space-y-4">
                <div className="riso-card grid grid-cols-1 gap-3 rounded-xl border-2 border-[#E5A024]/60 bg-[#060D18]/90 px-5 py-3 text-xs md:grid-cols-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#E5A024]">Mission Time Elapsed</div>
                    <div className="mt-0.5 font-mono text-xl font-black text-[#F4E7CE]">
                      {formatElapsed(state.completedElapsedMs)}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#E5A024]">Private Hints Consulted</div>
                    <div className="mt-0.5 font-mono text-xl font-black text-[#F4E7CE]">{state.hintsUsedCount}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#E5A024]">
                      Field Team ({playerList.length})
                    </div>
                    <div className="mt-0.5 truncate text-sm font-bold text-[#F4E7CE]">
                      {playerList.length > 0 ? playerList.map((p) => p.name).join(" · ") : "Host Solo Table"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-[#E5A024] md:text-3xl">What Was Real? · Historicity Debrief</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => sendHost("DEBRIEF_PREV")}
                      className="rounded border-2 border-[#E5A024]/50 px-4 py-2 text-sm font-bold text-[#F4E7CE]"
                    >
                      ← Prev
                    </button>
                    <button
                      onClick={() => sendHost("DEBRIEF_NEXT")}
                      className="rounded bg-[#E5A024] px-4 py-2 text-sm font-bold text-[#060D18]"
                    >
                      Next ({cardIdx + 1}/{HISTORICITY_CARDS.length}) →
                    </button>
                  </div>
                </div>
                <div className="riso-card rounded-2xl border-2 border-[#060D18] bg-[#F4E7CE] p-6 text-[#0B1628] md:p-7">
                  <div className="flex items-center gap-5">
                    <HistoricityMedallion index={cardIdx} className="h-16 w-16 shrink-0 md:h-20 md:w-20" />
                    <h3 className="font-serif text-xl font-bold text-[#B8282E] md:text-2xl">{HISTORICITY_CARDS[cardIdx].title}</h3>
                  </div>
                  <div className="mt-4 space-y-3 text-base md:text-lg">
                    <p><strong>Popular Christmas Myth:</strong> {HISTORICITY_CARDS[cardIdx].myth}</p>
                    <p><strong>1st-Century History:</strong> {HISTORICITY_CARDS[cardIdx].history}</p>
                    <p className="rounded-lg border-2 border-[#E5A024] bg-[#0B1628] p-4 text-[#F4E7CE]">
                      <strong className="text-[#E5A024]">What It Reveals:</strong> {HISTORICITY_CARDS[cardIdx].meaning}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Permanent Lower-Third Caption Bar */}
      <footer className="relative z-10 rounded-lg border-2 border-[#E5A024]/40 bg-[#060D18]/90 px-5 py-2.5 text-base font-medium text-[#F4E7CE] md:text-lg">
        {state.lastCaption}
      </footer>

      {/* Discreet Host Control Drawer */}
      {showHostDrawer && (
        <div className="riso-card fixed right-6 top-16 z-50 max-h-[82vh] w-72 space-y-2 overflow-y-auto rounded-xl border-2 border-[#E5A024] bg-[#060D18] p-4">
          <div className="flex items-center justify-between border-b border-[#E5A024]/30 pb-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#E5A024]">Host Escape Valves</span>
            <button onClick={() => setShowHostDrawer(false)} className="text-xs text-[#DFCFAF]">Close</button>
          </div>
          <button onClick={() => sendHost("TOGGLE_PAUSE")} className="w-full rounded bg-[#12213A] py-2 text-xs font-bold text-[#F4E7CE]">Pause / Resume Timer</button>
          <div className="flex gap-2">
            <button onClick={() => sendHost("ADJUST_TIMER_MINUS5")} className="flex-1 rounded bg-[#12213A] py-2 text-xs font-bold text-[#F4E7CE]">−5 Min</button>
            <button onClick={() => sendHost("ADJUST_TIMER_PLUS5")} className="flex-1 rounded bg-[#12213A] py-2 text-xs font-bold text-[#F4E7CE]">+5 Min</button>
          </div>
          <button onClick={() => sendHost("REPLAY_STORY")} className="w-full rounded border border-[#E5A024]/50 bg-[#0B1628] py-2 text-xs font-bold text-[#E5A024]">Replay Story Slides</button>
          <button onClick={() => sendHost("COURIER_BURST_IN")} className="w-full rounded bg-[#E5A024] py-2 text-xs font-bold text-[#060D18]">T+35 Courier Burst-In (Skip Act 2)</button>
          <button onClick={() => sendHost("TOGGLE_FOG")} className="w-full rounded border border-[#F4E7CE]/30 bg-[#12213A] py-2 text-xs font-bold text-[#F4E7CE]">Toggle Fog Over Judea (Act 3)</button>
          <button onClick={() => sendHost("ADVANCE_PHASE")} className="w-full rounded bg-[#12213A] py-2 text-xs font-bold text-[#DFCFAF]">Force Next Phase →</button>
          {playerList.length > 0 && (
            <div className="space-y-1 border-t border-[#E5A024]/25 pt-2">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#E5A024]">
                Manage Seats ({playerList.length})
              </div>
              {playerList.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded bg-[#12213A] px-2.5 py-1 text-xs">
                  <span className="truncate font-semibold text-[#F4E7CE]">{p.name}</span>
                  <button
                    onClick={() => kickPlayer(p.id)}
                    className="ml-2 shrink-0 rounded bg-[#B8282E]/80 px-2 py-0.5 text-[10px] font-bold text-[#F4E7CE] hover:bg-[#B8282E]"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
          <button onClick={() => sendHost("RESET_ROOM")} className="w-full rounded bg-[#B8282E] py-2 text-xs font-bold text-[#F4E7CE]">Reset Room</button>
        </div>
      )}
    </div>
  );
};
