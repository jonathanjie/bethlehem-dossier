import React, { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import type { RoomState, TrayId } from "../../shared/types";
import {
  ACT1_DISPATCHES,
  ESCAPE_NODES,
  HISTORICITY_CARDS,
  MAGI_ROADS,
  TRAY_META,
  TWIST_CIPHER
} from "../../shared/puzzleData";
import { createInitialLocalState, RoomClient } from "../lib/roomClient";

interface Props {
  roomCode: string;
}

export const HostBoard: React.FC<Props> = ({ roomCode }) => {
  const [state, setState] = useState<RoomState>(() => createInitialLocalState(roomCode));
  const [showHostDrawer, setShowHostDrawer] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [cardIdx, setCardIdx] = useState(0);
  const clientRef = useRef<RoomClient | null>(null);

  useEffect(() => {
    const client = new RoomClient(
      roomCode,
      true,
      (s) => setState(s),
      () => {}
    );
    clientRef.current = client;
    client.send({ type: "JOIN_ROOM", playerId: "host", name: "Host", role: "host" });
    return () => client.close();
  }, [roomCode]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "h") setShowHostDrawer((v) => !v);
      if (e.code === "Space" && state.phase !== "LOBBY") {
        e.preventDefault();
        clientRef.current?.send({ type: "HOST_COMMAND", action: "TOGGLE_PAUSE" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.phase]);

  const sendHost = (action: Parameters<RoomClient["send"]>[0] extends { type: "HOST_COMMAND"; action: infer A } ? A : never) => {
    clientRef.current?.send({ type: "HOST_COMMAND", action });
  };

  const remainingMs = state.paused
    ? state.remainingMsWhenPaused
    : state.timerEndsAt
    ? Math.max(0, state.timerEndsAt - now)
    : 55 * 60 * 1000;
  const mins = Math.floor(remainingMs / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000);

  const isMidnight = state.phase === "ACT_3_ESCAPE_MAP" || state.phase === "DEBRIEF_HISTORICITY";
  const joinUrl = `${window.location.origin}/play?room=${state.roomCode}`;
  const playerList = Object.values(state.players);

  return (
    <div
      className={`flex min-h-screen flex-col justify-between p-8 transition-colors duration-1000 ${
        isMidnight ? "bg-[#0B1220] text-[#F7F1E3]" : "bg-[#1C1510] text-[#F5EBD6]"
      }`}
    >
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-amber-500/30 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E2BE72]">
            {isMidnight ? "MOONLIT ESCAPE MAP OF JUDEA · 4 BC" : "HEROD'S INTELLIGENCE DESK · JERUSALEM, 4 BC"}
          </p>
          <h1 className="font-serif text-3xl font-bold text-white">The Bethlehem Dossier</h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-xs uppercase tracking-widest text-amber-300">Room</div>
            <div className="font-mono text-2xl font-bold tracking-widest">{state.roomCode}</div>
          </div>
          {state.phase !== "LOBBY" && (
            <div className="rounded-lg border border-amber-500/40 bg-black/40 px-4 py-2 font-mono text-3xl font-bold text-amber-300">
              {state.paused ? "PAUSED" : `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`}
            </div>
          )}
          <button
            onClick={() => setShowHostDrawer((v) => !v)}
            className="rounded border border-stone-600 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-stone-300 hover:bg-stone-800"
          >
            Host (H)
          </button>
        </div>
      </header>

      {/* Main Projector Stage */}
      <main className="my-6 flex-1">
        {state.phase === "LOBBY" && (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="flex flex-col items-center justify-center rounded-xl border border-amber-500/30 bg-[#F5EBD6] p-8 text-[#1A1410]">
              <QRCodeSVG value={joinUrl} size={220} />
              <div className="mt-4 text-xs font-bold uppercase tracking-widest text-[#7A1F1F]">Scan to Join on Phone</div>
              <div className="mt-1 font-mono text-6xl font-black tracking-[0.2em] text-[#1A1410]">{state.roomCode}</div>
              <div className="mt-2 font-mono text-xs text-stone-600">{joinUrl}</div>
            </div>
            <div className="flex flex-col justify-between rounded-xl border border-amber-500/30 bg-black/30 p-8">
              <div>
                <h2 className="font-serif text-2xl font-bold text-amber-200">Analysts at the Desk ({playerList.length})</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  {playerList.length === 0 ? (
                    <p className="text-sm text-stone-400">Waiting for 2–6 players to scan in...</p>
                  ) : (
                    playerList.map((p) => (
                      <span key={p.id} className="rounded-full border border-amber-400/50 bg-amber-500/15 px-4 py-1.5 text-base font-bold text-amber-100">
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
            <h2 className="font-serif text-2xl font-bold text-amber-200">
              Act 1 · Herod's Desk Blotter — Verify the Eastern Envoy Dispatch
            </h2>
            <div className="overflow-hidden rounded-xl border border-amber-700/50 bg-[#F5EBD6] text-[#1A1410]">
              <table className="w-full text-left text-lg">
                <thead className="bg-[#231C17] text-[#F5EBD6]">
                  <tr>
                    <th className="p-4">Dispatch ID</th>
                    <th className="p-4">Gate</th>
                    <th className="p-4">Wax Seal</th>
                    <th className="p-4">Arrival</th>
                    <th className="p-4">Weight</th>
                    <th className="p-4">Glyph</th>
                  </tr>
                </thead>
                <tbody>
                  {ACT1_DISPATCHES.map((d) => (
                    <tr key={d.id} className="border-t border-amber-900/20 odd:bg-white/60">
                      <td className="p-4 font-mono font-bold text-[#7A1F1F]">{d.id}</td>
                      <td className="p-4">{d.gate}</td>
                      <td className="p-4">{d.wax}</td>
                      <td className="p-4">{d.hour}</td>
                      <td className="p-4">{d.weight} drachmae</td>
                      <td className="p-4 font-bold">{d.glyph}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-center text-base text-amber-200/90">
              Check the two shared reference cards on your phones and pin the authentic Dispatch ID.
            </p>
          </div>
        )}

        {state.phase === "ACT_2_DOSSIER" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-amber-200">
                Act 2 · Four Parallel Investigation Trays
              </h2>
              {state.projectedBearingDeg !== null && (
                <div className="rounded-full border border-amber-400/50 bg-amber-500/20 px-4 py-1.5 font-mono text-sm font-bold text-amber-200">
                  ★ Astrolabe Projected Bearing: {state.projectedBearingDeg}°
                </div>
              )}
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
                        : "border-amber-800/40 bg-black/35 text-[#F5EBD6]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-xl font-bold">
                        {meta.shape} Tray {tid} · {meta.name}
                      </span>
                      <span className="rounded bg-black/20 px-2.5 py-1 font-mono text-xs font-bold">
                        {pin ? "VERIFIED" : ownerName ? `Held by ${ownerName}` : "OPEN ON DESK"}
                      </span>
                    </div>
                    {pin ? (
                      <div className="mt-4 rounded-lg border-2 border-[#7A1F1F] bg-white/80 p-4">
                        <div className="font-mono text-3xl font-black text-[#7A1F1F]">{pin.code}</div>
                        <div className="mt-1 text-base font-semibold">{pin.label}</div>
                        <div className="mt-1 text-xs text-stone-600">Pinned by {pin.pinnedBy}</div>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm opacity-75">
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
          <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border-2 border-[#7A1F1F] bg-[#241212] p-8 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-red-400">
              All 4 Findings Pinned · Intercepted Red Seal Annex
            </p>
            <h2 className="font-serif text-3xl font-bold text-white">Herod's Brass Cipher Box (Order #9)</h2>
            <div className="rounded-xl border border-amber-500/40 bg-black/50 p-6 font-mono text-4xl font-black tracking-[0.2em] text-amber-300">
              {TWIST_CIPHER.ciphertext}
            </div>
            <p className="text-lg text-amber-100">
              Engraved Rule: <em>"Dial the <strong>final digit</strong> of each verified Act 2 Finding in order (A → B → C → D) as a repeating backward alphabet shift."</em>
            </p>
            <div className="grid grid-cols-4 gap-4 font-mono text-xl font-bold">
              {(["A", "B", "C", "D"] as TrayId[]).map((t) => (
                <div key={t} className="rounded-lg border border-amber-500/30 bg-black/40 p-3">
                  <div className="text-xs text-amber-400">Tray {t}</div>
                  <div className="text-white">{state.pinnedFindings[t]?.code ?? "—"}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {state.phase === "ACT_3_ESCAPE_MAP" && (
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-8 rounded-xl border border-sky-700/50 bg-[#0F1B2E] p-5">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-amber-300">
                  Moonlit Escape Map of Judea (Depart Hora VIII → Dawn Hora XII)
                </h2>
                {state.escapeState.fogActive && (
                  <span className="rounded bg-sky-500/20 px-2.5 py-1 text-xs font-bold text-sky-200">
                    FOG OVER JUDEA ACTIVE
                  </span>
                )}
              </div>
              <svg viewBox="0 0 860 360" className="w-full rounded-lg bg-[#08101C]">
                {ESCAPE_NODES.map((n) =>
                  n.next.map((tid) => {
                    const target = ESCAPE_NODES.find((x) => x.id === tid)!;
                    const inPath =
                      state.escapeState.pathLocked &&
                      state.escapeState.pathNodes.includes(n.id) &&
                      state.escapeState.pathNodes.includes(tid);
                    return (
                      <line
                        key={`${n.id}-${tid}`}
                        x1={n.x}
                        y1={n.y}
                        x2={target.x}
                        y2={target.y}
                        stroke={inPath ? "#FBBF24" : "#334155"}
                        strokeWidth={inPath ? 4 : 2}
                      />
                    );
                  })
                )}
                {ESCAPE_NODES.map((n) => {
                  const active = state.escapeState.pathNodes.includes(n.id);
                  return (
                    <g key={n.id}>
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r="22"
                        fill={active ? "#D97706" : "#1E293B"}
                        stroke={active ? "#FDE68A" : "#64748B"}
                        strokeWidth="2.5"
                      />
                      <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold" fontFamily="monospace">
                        {n.id}
                      </text>
                      <text x={n.x} y={n.y + 36} textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="bold">
                        {n.name}
                      </text>
                      <text x={n.x} y={n.y + 49} textAnchor="middle" fill="#94A3B8" fontSize="9">
                        {n.hora} · {n.patrolNote}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="col-span-4 space-y-4">
              <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-4">
                <h3 className="font-serif text-base font-bold text-amber-300">Act 3 Objectives</h3>
                <ul className="mt-3 space-y-2 text-sm">
                  <li className={state.escapeState.magiRerouted ? "text-emerald-300 font-bold" : "text-slate-300"}>
                    {state.escapeState.magiRerouted ? "✓" : "○"} 1. Reroute Magi ({state.escapeState.magiCode ?? "Pending"})
                  </li>
                  <li className={state.escapeState.pathLocked ? "text-emerald-300 font-bold" : "text-slate-300"}>
                    {state.escapeState.pathLocked ? "✓" : "○"} 2. Midnight Route ({state.escapeState.pathLocked ? "Locked" : "Pending"})
                  </li>
                  <li className={state.escapeState.giftSealLocked ? "text-emerald-300 font-bold" : "text-slate-300"}>
                    {state.escapeState.giftSealLocked ? "✓" : "○"} 3. Provision Seal ({state.escapeState.giftSealCode ?? "Pending"})
                  </li>
                </ul>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-4 text-xs">
                <h3 className="font-serif text-sm font-bold text-amber-300">Eastern Return Roads (Order #9)</h3>
                <div className="mt-2 space-y-1.5">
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
                  onClick={() => setCardIdx((i) => Math.max(0, i - 1))}
                  className="rounded border border-amber-500/40 px-4 py-2 text-sm font-bold text-amber-200"
                >
                  ← Prev
                </button>
                <button
                  onClick={() => setCardIdx((i) => Math.min(HISTORICITY_CARDS.length - 1, i + 1))}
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
      </main>

      {/* Permanent Lower-Third Caption Bar */}
      <footer className="rounded-lg border border-amber-500/30 bg-black/80 px-6 py-4 text-xl font-medium text-[#F7F1E3]">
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
          <button onClick={() => sendHost("COURIER_BURST_IN")} className="w-full rounded bg-amber-700 py-2 text-xs font-bold text-white">T+35 Courier Burst-In (Skip Act 2)</button>
          <button onClick={() => sendHost("TOGGLE_FOG")} className="w-full rounded bg-sky-800 py-2 text-xs font-bold text-white">Toggle Fog Over Judea (Act 3)</button>
          <button onClick={() => sendHost("ADVANCE_PHASE")} className="w-full rounded bg-stone-700 py-2 text-xs font-bold text-white">Force Next Phase →</button>
          <button onClick={() => sendHost("RESET_ROOM")} className="w-full rounded bg-red-900 py-2 text-xs font-bold text-white">Reset Room</button>
        </div>
      )}
    </div>
  );
};
