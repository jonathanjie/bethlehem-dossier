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
import { sfx } from "../lib/sfx";

interface Props {
  roomCode: string;
}

const WAX_BADGE: Record<string, string> = {
  Crimson: "bg-[#7A1F1F] text-red-100 border-red-400/50",
  Ochre: "bg-amber-700 text-amber-100 border-amber-300/50",
  Cobalt: "bg-sky-800 text-sky-100 border-sky-300/50"
};

export const HostBoard: React.FC<Props> = ({ roomCode }) => {
  const [state, setState] = useState<RoomState>(() => createInitialLocalState(roomCode));
  const [showHostDrawer, setShowHostDrawer] = useState(false);
  const [muted, setMuted] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [lanOrigins, setLanOrigins] = useState<string[]>([]);
  const [selectedOrigin, setSelectedOrigin] = useState<string>(() => getInitialJoinOrigin());
  const transportMode = getTransportMode();
  const clientRef = useRef<RoomClient | null>(null);
  const prevPhaseRef = useRef<string>(state.phase);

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
    if (prevPhaseRef.current !== state.phase) {
      prevPhaseRef.current = state.phase;
      sfx.play(state.phase === "DEBRIEF_HISTORICITY" ? "victory" : "twist");
    }
  }, [state.phase]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "h") setShowHostDrawer((v) => !v);
      if (e.code === "Space" && state.phase !== "LOBBY" && !state.storySlide) {
        e.preventDefault();
        clientRef.current?.send({ type: "HOST_COMMAND", action: "TOGGLE_PAUSE" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.phase, state.storySlide]);

  const sendHost = (action: HostAction) => {
    clientRef.current?.send({ type: "HOST_COMMAND", action });
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sfx.muted = next;
  };

  const remainingMs = state.paused
    ? state.remainingMsWhenPaused
    : state.timerEndsAt
    ? Math.max(0, state.timerEndsAt - now)
    : 55 * 60 * 1000;
  const mins = Math.floor(remainingMs / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000);

  const isMidnight = state.phase === "ACT_3_ESCAPE_MAP" || state.phase === "DEBRIEF_HISTORICITY";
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
    <div
      className={`relative flex min-h-screen flex-col justify-between overflow-hidden p-8 transition-colors duration-1000 ${
        isMidnight ? "bg-[#0B1220] text-[#F7F1E3]" : "bg-[#1C1510] text-[#F5EBD6]"
      }`}
    >
      {/* Subtle War-Room Desk Backdrop in Acts 1-2 */}
      {!isMidnight && (
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('/assets/board-warroom-desk.png')" }}
        />
      )}

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between border-b border-amber-500/30 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E2BE72]">
            {isMidnight ? "MOONLIT ESCAPE MAP OF JUDEA · 4 BC" : "HEROD'S INTELLIGENCE DESK · JERUSALEM, 4 BC"}
          </p>
          <h1 className="font-serif text-3xl font-bold text-white">The Bethlehem Dossier</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs uppercase tracking-widest text-amber-300">Room</div>
            <div className="font-mono text-2xl font-bold tracking-widest">{state.roomCode}</div>
          </div>
          {state.phase !== "LOBBY" && (
            <div className="rounded-lg border border-amber-500/40 bg-black/45 px-4 py-2 font-mono text-3xl font-bold text-amber-300">
              {state.paused ? "PAUSED" : `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`}
            </div>
          )}
          <button
            onClick={toggleMute}
            className="rounded border border-stone-600 px-3 py-1.5 text-xs font-bold text-stone-300 hover:bg-stone-800"
            title="Toggle Sound Effects"
          >
            {muted ? "🔇" : "🔊"}
          </button>
          <button
            onClick={() => setShowHostDrawer((v) => !v)}
            className="rounded border border-stone-600 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-stone-300 hover:bg-stone-800"
          >
            Host (H)
          </button>
        </div>
      </header>

      {/* Main Projector Stage */}
      <main className="relative z-10 my-6 flex-1">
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
                <div className="flex flex-col items-center justify-center rounded-xl border border-amber-500/30 bg-[#F5EBD6] p-8 text-[#1A1410]">
                  <span
                    className={`mb-3 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
                      transportMode === "lan"
                        ? "bg-emerald-900 text-emerald-100"
                        : transportMode === "partykit"
                        ? "bg-sky-900 text-sky-100"
                        : "bg-amber-900/20 text-amber-950"
                    }`}
                  >
                    {transportMode === "lan"
                      ? "Home Wi-Fi LAN · Ready for Phones"
                      : transportMode === "partykit"
                      ? "Cloud PartyKit Room"
                      : "Local Tabs Only · Run npm run lan for Phones"}
                  </span>
                  <QRCodeSVG value={joinUrl} size={220} />
                  <div className="mt-4 text-xs font-bold uppercase tracking-widest text-[#7A1F1F]">Scan to Join on Phone</div>
                  <div className="mt-1 font-mono text-6xl font-black tracking-[0.2em] text-[#1A1410]">{state.roomCode}</div>
                  <div className="mt-2 font-mono text-xs text-stone-600">{joinUrl}</div>
                  {lanOrigins.length > 1 && (
                    <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                      {lanOrigins.map((originOption) => (
                        <button
                          key={originOption}
                          type="button"
                          onClick={() => setSelectedOrigin(originOption)}
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${
                            selectedOrigin === originOption
                              ? "border-[#7A1F1F] bg-[#7A1F1F] text-white"
                              : "border-stone-400 bg-white/70 text-stone-700"
                          }`}
                        >
                          {originOption.replace("http://", "")}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-col justify-between rounded-xl border border-amber-500/30 bg-black/40 p-8">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-amber-200">Analysts at the Desk ({playerList.length})</h2>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {playerList.length === 0 ? (
                        <p className="text-sm text-stone-400">Waiting for 2–6 players to scan in...</p>
                      ) : (
                        playerList.map((p) => (
                          <span
                            key={p.id}
                            className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-500/15 px-4 py-1.5 text-base font-bold text-amber-100"
                          >
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${
                                p.connected ? "bg-emerald-400" : "bg-amber-500/50"
                              }`}
                              title={p.connected ? "Connected" : "Reconnecting"}
                            />
                            {p.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => sendHost("START_GAME")}
                    className="mt-8 w-full rounded-xl bg-[#7A1F1F] py-4 text-lg font-bold uppercase tracking-widest text-white hover:bg-[#992626]"
                  >
                    Begin Briefing (Act 1)
                  </button>
                </div>
              </div>
            )}

            {state.phase === "ACT_1_ONBOARDING" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-amber-200">
                    Act 1 · Herod's Desk Blotter — Five Intercepted Envoy Envelopes
                  </h2>
                  <span className="rounded border border-amber-500/30 bg-black/40 px-3 py-1 text-xs text-amber-200">
                    Compare Card 1 &amp; Card 2 across your table
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
                  {ACT1_DISPATCHES.map((d) => (
                    <div
                      key={d.id}
                      className="flex flex-col justify-between rounded-xl border-2 border-amber-800/50 bg-[#F5EBD6] p-4 text-[#1A1410] shadow-xl"
                    >
                      <div>
                        <div className="flex items-center justify-between border-b border-amber-900/20 pb-2">
                          <span className="font-mono text-lg font-black text-[#7A1F1F]">{d.id}</span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${WAX_BADGE[d.wax] ?? ""}`}>
                            {d.wax} Wax
                          </span>
                        </div>
                        <div className="my-4 flex flex-col items-center justify-center rounded-lg border border-amber-900/20 bg-white/70 py-3">
                          <span className="text-2xl">
                            {d.glyph === "Star-8" ? "✴" : d.glyph === "Star-6" ? "✶" : "☾"}
                          </span>
                          <span className="mt-1 font-mono text-xs font-bold text-stone-700">{d.glyph}</span>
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
                    <h2 className="font-serif text-2xl font-bold text-amber-200">
                      Act 2 · Four Parallel Investigation Trays
                    </h2>
                    <p className="text-xs text-stone-300">
                      Claim trays on your phones and share donor intel across the table to pin all 4 findings.
                    </p>
                  </div>

                  {/* Live Projected Brass Compass Rose */}
                  <div className="flex items-center gap-3 rounded-xl border border-amber-500/40 bg-black/50 px-4 py-2">
                    <svg viewBox="0 0 80 80" className="h-14 w-14">
                      <circle cx="40" cy="40" r="35" fill="#140F0B" stroke="#C59B47" strokeWidth="2" />
                      <text x="40" y="13" textAnchor="middle" fill="#9A8B76" fontSize="7" fontWeight="bold">0°</text>
                      <text x="68" y="42" textAnchor="middle" fill="#9A8B76" fontSize="7">90°</text>
                      <text x="40" y="72" textAnchor="middle" fill="#9A8B76" fontSize="7">180°</text>
                      <text x="12" y="42" textAnchor="middle" fill="#9A8B76" fontSize="7">270°</text>
                      <g
                        transform={`rotate(${state.astrolabeRotationDeg} 40 40)`}
                        style={{ transition: "transform 220ms ease-out" }}
                      >
                        <polygon points="40,15 44,40 40,65 36,40" fill="#F59E0B" opacity="0.85" />
                        <circle cx="40" cy="40" r="4" fill="#FAF3E3" />
                      </g>
                    </svg>
                    <div className="font-mono text-xs">
                      <div className="text-[10px] uppercase text-amber-400">Live Astrolabe Ring</div>
                      <div className="text-sm font-bold text-white">Offset {state.astrolabeRotationDeg}°</div>
                      {state.projectedBearingDeg !== null && (
                        <div className="text-[11px] text-amber-300">Pulsed Sighting: {state.projectedBearingDeg}°</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {(["A", "B", "C", "D"] as TrayId[]).map((tid) => {
                    const meta = TRAY_META[tid];
                    const pin = state.pinnedFindings[tid];
                    const ownerId = state.trayOwners[tid];
                    const ownerName = ownerId ? state.players[ownerId]?.name : null;
                    return (
                      <div
                        key={tid}
                        className={`rounded-xl border-2 p-6 transition ${
                          pin
                            ? "border-amber-400 bg-[#F5EBD6] text-[#1A1410]"
                            : "border-amber-800/40 bg-black/45 text-[#F5EBD6]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-serif text-xl font-bold">
                            {meta.shape} Tray {tid} · {meta.name}
                          </span>
                          <span className="rounded bg-black/25 px-2.5 py-1 font-mono text-xs font-bold">
                            {pin ? "VERIFIED" : ownerName ? `Held by ${ownerName}` : "OPEN ON DESK"}
                          </span>
                        </div>
                        {pin ? (
                          <div className="mt-4 rounded-lg border-2 border-[#7A1F1F] bg-white/85 p-4">
                            <div className="font-mono text-3xl font-black text-[#7A1F1F]">{pin.code}</div>
                            <div className="mt-1 text-base font-semibold">{pin.label}</div>
                            <div className="mt-1 text-xs text-stone-600">Pinned by {pin.pinnedBy}</div>
                          </div>
                        ) : (
                          <p className="mt-4 text-sm opacity-80">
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
              <div className="mx-auto max-w-4xl space-y-6 rounded-2xl border-2 border-[#7A1F1F] bg-[#241212]/95 p-8 text-center shadow-2xl">
                <p className="text-sm font-bold uppercase tracking-[0.25em] text-red-400">
                  All 4 Findings Pinned · Intercepted Red Seal Annex
                </p>
                <h2 className="font-serif text-3xl font-bold text-white">Herod's Brass 4-Dial Cipher Box (Order #9)</h2>

                {/* Live Mirrored 4 Brass Dials */}
                <div className="mx-auto grid max-w-xl grid-cols-4 gap-4">
                  {(["A", "B", "C", "D"] as TrayId[]).map((t, idx) => (
                    <div key={t} className="rounded-xl border border-amber-500/40 bg-black/55 p-3">
                      <div className="text-xs text-amber-400">
                        Ring {t} · {state.pinnedFindings[t]?.code ?? "—"}
                      </div>
                      <div className="mt-1 font-mono text-4xl font-black text-white">
                        {state.cipherDials?.[idx] ?? 0}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live Mechanically Decoded Output */}
                <div className="rounded-xl border border-amber-500/40 bg-black/65 p-6">
                  <div className="mb-2 font-mono text-xs uppercase tracking-widest text-amber-400/80">
                    Ciphertext: {TWIST_CIPHER.ciphertext}
                  </div>
                  <div className="font-mono text-4xl font-black tracking-[0.22em] text-amber-300">
                    {decodedTwist}
                  </div>
                </div>

                <p className="text-base text-amber-100">
                  Engraved Rule: <em>"Dial the <strong>final digit</strong> of each verified Act 2 Finding in order (A → B → C → D) on any phone to rotate the brass rings."</em>
                </p>
              </div>
            )}

            {state.phase === "ACT_3_ESCAPE_MAP" && (
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-8 rounded-xl border border-sky-700/50 bg-[#0F1B2E] p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className="font-serif text-xl font-bold text-amber-300">
                      Moonlit Escape Map of Judea · Active Step: {currentHora}
                    </h2>
                    {state.escapeState.fogActive && (
                      <span className="rounded bg-sky-500/20 px-2.5 py-1 text-xs font-bold text-sky-200">
                        FOG OVER JUDEA ACTIVE
                      </span>
                    )}
                  </div>
                  <div className="relative overflow-hidden rounded-lg bg-[#08101C]">
                    <img
                      src="/assets/board-judea-map.png"
                      alt=""
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
                    />
                    <svg viewBox="0 0 860 360" className="relative z-10 w-full">
                      {ESCAPE_NODES.map((n) =>
                        n.next.map((tid) => {
                          const target = ESCAPE_NODES.find((x) => x.id === tid)!;
                          const lockedEdge =
                            state.escapeState.pathLocked &&
                            state.escapeState.pathNodes.includes(n.id) &&
                            state.escapeState.pathNodes.includes(tid);
                          const previewIdx = activePath.indexOf(n.id);
                          const previewEdge =
                            !state.escapeState.pathLocked &&
                            previewIdx >= 0 &&
                            activePath[previewIdx + 1] === tid;
                          return (
                            <line
                              key={`${n.id}-${tid}`}
                              x1={n.x}
                              y1={n.y}
                              x2={target.x}
                              y2={target.y}
                              stroke={lockedEdge ? "#FBBF24" : previewEdge ? "#FDE68A" : "#334155"}
                              strokeWidth={lockedEdge ? 4.5 : previewEdge ? 3.5 : 2}
                              strokeDasharray={previewEdge ? "7 5" : undefined}
                            />
                          );
                        })
                      )}
                      {ESCAPE_NODES.map((n) => {
                        const active = activePath.includes(n.id);
                        const patrolledNow = n.patrolledHoras.includes(currentHora);
                        return (
                          <g key={n.id}>
                            {patrolledNow && (
                              <circle
                                cx={n.x}
                                cy={n.y}
                                r="28"
                                fill="none"
                                stroke="#EF4444"
                                strokeWidth="2"
                                strokeDasharray="4 3"
                              />
                            )}
                            <circle
                              cx={n.x}
                              cy={n.y}
                              r="21"
                              fill={active ? "#D97706" : "#1E293B"}
                              stroke={active ? "#FDE68A" : patrolledNow ? "#F87171" : "#64748B"}
                              strokeWidth="2.5"
                            />
                            <text
                              x={n.x}
                              y={n.y + 4}
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize="12"
                              fontWeight="bold"
                              fontFamily="monospace"
                            >
                              {n.id}
                            </text>
                            {patrolledNow && (
                              <text x={n.x + 20} y={n.y - 16} fontSize="13">
                                🔥
                              </text>
                            )}
                            <text x={n.x} y={n.y + 35} textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="bold">
                              {n.name}
                            </text>
                            <text x={n.x} y={n.y + 47} textAnchor="middle" fill="#94A3B8" fontSize="9">
                              {n.hora}{n.band ? ` · ${n.band}` : ""}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>

                <div className="col-span-4 space-y-4">
                  <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-4">
                    <h3 className="font-serif text-base font-bold text-amber-300">Act 3 Objectives</h3>
                    <ul className="mt-2.5 space-y-1.5 text-sm">
                      <li className={state.escapeState.magiRerouted ? "font-bold text-emerald-300" : "text-slate-300"}>
                        {state.escapeState.magiRerouted ? "✓" : "○"} 1. Reroute Magi ({state.escapeState.magiCode ?? "Pending"})
                      </li>
                      <li className={state.escapeState.pathLocked ? "font-bold text-emerald-300" : "text-slate-300"}>
                        {state.escapeState.pathLocked ? "✓" : "○"} 2. Midnight Route ({state.escapeState.pathLocked ? "Locked" : "Pending"})
                      </li>
                      <li className={state.escapeState.giftSealLocked ? "font-bold text-emerald-300" : "text-slate-300"}>
                        {state.escapeState.giftSealLocked ? "✓" : "○"} 3. Provision Seal ({state.escapeState.giftSealCode ?? "Pending"})
                      </li>
                    </ul>
                  </div>

                  {/* Separated Garrison Patrol Schedule */}
                  <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-3.5 text-xs">
                    <h3 className="font-serif text-sm font-bold text-amber-300">Garrison Patrol Schedule</h3>
                    <div className="mt-2 space-y-1">
                      {PATROL_SCHEDULE.map((p) => (
                        <div key={p.nodeId} className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="font-mono text-slate-200">{p.nodeId} · {p.location}</span>
                          <span className="font-mono text-red-300">{p.patrolHours}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-3.5 text-xs">
                    <h3 className="font-serif text-sm font-bold text-amber-300">Eastern Return Roads (Order #9)</h3>
                    <div className="mt-2 space-y-1">
                      {MAGI_ROADS.map((r) => (
                        <div key={r.code} className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="font-mono font-bold text-amber-200">{r.code} ({r.bearing} / {r.beacon})</span>
                          <span className={r.status === "Clear" ? "text-emerald-300" : "text-red-400"}>{r.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {state.phase === "DEBRIEF_HISTORICITY" && (
              <div className="mx-auto max-w-4xl space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-3xl font-bold text-amber-300">What Was Real? · Historicity Debrief</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => sendHost("DEBRIEF_PREV")}
                      className="rounded border border-amber-500/40 px-4 py-2 text-sm font-bold text-amber-200"
                    >
                      ← Prev
                    </button>
                    <button
                      onClick={() => sendHost("DEBRIEF_NEXT")}
                      className="rounded bg-amber-500 px-4 py-2 text-sm font-bold text-black"
                    >
                      Next ({cardIdx + 1}/{HISTORICITY_CARDS.length}) →
                    </button>
                  </div>
                </div>
                <div className="rounded-2xl border border-amber-500/40 bg-[#F5EBD6] p-8 text-[#1A1410]">
                  <h3 className="font-serif text-2xl font-bold text-[#7A1F1F]">{HISTORICITY_CARDS[cardIdx].title}</h3>
                  <div className="mt-5 space-y-4 text-lg">
                    <p><strong>Popular Christmas Myth:</strong> {HISTORICITY_CARDS[cardIdx].myth}</p>
                    <p><strong>1st-Century History:</strong> {HISTORICITY_CARDS[cardIdx].history}</p>
                    <p className="rounded-lg bg-[#182940] p-4 text-[#F7F1E3]">
                      <strong>What It Reveals:</strong> {HISTORICITY_CARDS[cardIdx].meaning}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Permanent Lower-Third Caption Bar */}
      <footer className="relative z-10 rounded-lg border border-amber-500/30 bg-black/80 px-6 py-4 text-xl font-medium text-[#F7F1E3]">
        {state.lastCaption}
      </footer>

      {/* Discreet Host Control Drawer */}
      {showHostDrawer && (
        <div className="fixed right-6 top-20 z-50 w-72 space-y-2 rounded-xl border border-amber-500/50 bg-[#14100D] p-4 shadow-2xl">
          <div className="flex items-center justify-between border-b border-stone-700 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">Host Escape Valves</span>
            <button onClick={() => setShowHostDrawer(false)} className="text-xs text-stone-400">Close</button>
          </div>
          <button onClick={() => sendHost("TOGGLE_PAUSE")} className="w-full rounded bg-stone-800 py-2 text-xs font-bold text-white">Pause / Resume Timer</button>
          <div className="flex gap-2">
            <button onClick={() => sendHost("ADJUST_TIMER_MINUS5")} className="flex-1 rounded bg-stone-800 py-2 text-xs font-bold text-white">−5 Min</button>
            <button onClick={() => sendHost("ADJUST_TIMER_PLUS5")} className="flex-1 rounded bg-stone-800 py-2 text-xs font-bold text-white">+5 Min</button>
          </div>
          <button onClick={() => sendHost("REPLAY_STORY")} className="w-full rounded bg-indigo-900 py-2 text-xs font-bold text-white">Replay Story Slides</button>
          <button onClick={() => sendHost("COURIER_BURST_IN")} className="w-full rounded bg-amber-700 py-2 text-xs font-bold text-white">T+35 Courier Burst-In (Skip Act 2)</button>
          <button onClick={() => sendHost("TOGGLE_FOG")} className="w-full rounded bg-sky-800 py-2 text-xs font-bold text-white">Toggle Fog Over Judea (Act 3)</button>
          <button onClick={() => sendHost("ADVANCE_PHASE")} className="w-full rounded bg-stone-700 py-2 text-xs font-bold text-white">Force Next Phase →</button>
          <button onClick={() => sendHost("RESET_ROOM")} className="w-full rounded bg-red-900 py-2 text-xs font-bold text-white">Reset Room</button>
        </div>
      )}
    </div>
  );
};
