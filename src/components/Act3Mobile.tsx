import React, { useState } from "react";
import type { RoomState } from "../../shared/types";
import { ESCAPE_NODES, MAGI_ROADS, PATROL_SCHEDULE } from "../../shared/puzzleData";
import { sfx } from "../lib/sfx";

interface Props {
  state: RoomState;
  onOpenLocker: () => void;
  onPreviewPath: (nodes: string[]) => void;
  onSubmitMagi: (road: string, signal: string) => void;
  onSubmitPath: (nodes: string[]) => void;
  onSubmitGiftSeal: (gold: number, frankincense: number, myrrh: number) => void;
}

export const Act3Mobile: React.FC<Props> = ({
  state,
  onOpenLocker,
  onPreviewPath,
  onSubmitMagi,
  onSubmitPath,
  onSubmitGiftSeal
}) => {
  const [tab, setTab] = useState<"MAGI" | "PATH" | "SEAL">("MAGI");
  const [road, setRoad] = useState("");
  const [flame, setFlame] = useState("");
  const [pulse, setPulse] = useState("");

  const [pathNodes, setPathNodes] = useState<string[]>(["N0"]);
  const [showPatrolIntel, setShowPatrolIntel] = useState(false);

  const [gold, setGold] = useState("");
  const [frankincense, setFrankincense] = useState("");
  const [myrrh, setMyrrh] = useState("");

  const currentNode = ESCAPE_NODES.find((n) => n.id === pathNodes[pathNodes.length - 1])!;

  const pushNode = (nid: string) => {
    sfx.play("click");
    const next = [...pathNodes, nid];
    setPathNodes(next);
    onPreviewPath(next);
  };

  const resetPath = () => {
    sfx.play("click");
    setPathNodes(["N0"]);
    onPreviewPath(["N0"]);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#0B1220] p-1">
        {(
          [
            ["MAGI", "1. Magi", state.escapeState.magiRerouted],
            ["PATH", "2. Route", state.escapeState.pathLocked],
            ["SEAL", "3. Provisions", state.escapeState.giftSealLocked]
          ] as const
        ).map(([id, label, done]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded py-2 text-xs font-bold transition ${
              tab === id ? "bg-amber-500 text-black" : "bg-slate-800/80 text-slate-200"
            }`}
          >
            {done ? "✓ " : ""}
            {label}
          </button>
        ))}
      </div>

      {tab === "MAGI" && (
        <div className="space-y-3 rounded-lg border border-slate-700 bg-slate-900/90 p-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-bold text-amber-300">Reroute the Eastern Scholars</h3>
            <button
              type="button"
              onClick={onOpenLocker}
              className="rounded border border-amber-500/40 bg-amber-950/50 px-2 py-1 text-[10px] font-bold text-amber-200"
            >
              Open Locker
            </button>
          </div>
          <p className="text-slate-300">
            Select the clear Eastern road matching Finding B, map Finding D's compromised gift to flame color
            (Gold=WHITE, Frankincense=AMBER, Myrrh=VIOLET), and append its 2-digit seal.
          </p>
          <select
            value={road}
            onChange={(e) => setRoad(e.target.value)}
            className="w-full rounded bg-slate-950 p-2 font-mono text-amber-200"
          >
            <option value="">-- Select Return Road --</option>
            {MAGI_ROADS.map((r) => (
              <option key={r.code} value={r.code}>
                {r.code} · {r.name} ({r.bearing}, {r.beacon}) — {r.status}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={flame}
              onChange={(e) => setFlame(e.target.value)}
              className="flex-1 rounded bg-slate-950 p-2 font-mono text-amber-200"
            >
              <option value="">-- Flame Color --</option>
              <option value="WHITE">WHITE (Gold)</option>
              <option value="AMBER">AMBER (Frankincense)</option>
              <option value="VIOLET">VIOLET (Myrrh)</option>
            </select>
            <input
              value={pulse}
              onChange={(e) => setPulse(e.target.value.replace(/[^0-9]/g, "").slice(0, 2))}
              placeholder="2 digits"
              className="w-24 rounded bg-slate-950 p-2 text-center font-mono text-amber-200"
            />
          </div>
          <button
            type="button"
            disabled={state.escapeState.magiRerouted || !road || !flame || !pulse}
            onClick={() => onSubmitMagi(road, `${flame}-${pulse}`)}
            className="w-full rounded bg-amber-500 py-2.5 text-xs font-bold uppercase text-black disabled:opacity-40"
          >
            {state.escapeState.magiRerouted ? "Magi Rerouted ✓" : "Light Ridge Beacon"}
          </button>
        </div>
      )}

      {tab === "PATH" && (
        <div className="space-y-3 rounded-lg border border-slate-700 bg-slate-900/90 p-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-bold text-amber-300">Plot Midnight Escape (N0 → N9)</h3>
            <button
              type="button"
              onClick={() => setShowPatrolIntel((v) => !v)}
              className="rounded border border-sky-500/40 bg-sky-950/60 px-2 py-1 text-[10px] font-bold text-sky-200"
            >
              {showPatrolIntel ? "Hide Patrols" : "Garrison Intel"}
            </button>
          </div>
          <p className="text-slate-300">
            Depart <code>N0</code> at your verified arrival hour (Finding C). Each hop = +1 Hour. Respect Layer-1 Folio
            Bands (Finding A) and watch the live TV map &amp; Garrison Schedule!
          </p>

          {showPatrolIntel && (
            <div className="rounded border border-slate-700 bg-slate-950/90 p-2.5 text-[11px]">
              <div className="mb-1 font-bold uppercase tracking-wider text-amber-300">
                Herod's Garrison Patrol Schedule
              </div>
              <div className="space-y-1">
                {PATROL_SCHEDULE.map((p) => (
                  <div key={p.nodeId} className="flex justify-between border-b border-slate-800 pb-0.5">
                    <span className="font-mono text-slate-200">
                      {p.nodeId} · {p.location}
                    </span>
                    <span className="font-mono text-red-300">
                      {p.patrolHours} · {p.note}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded bg-slate-950 p-2 font-mono text-amber-200">
            Live Trail on TV: {pathNodes.join(" → ")} ({currentNode.hora})
          </div>
          <div className="flex flex-wrap gap-2">
            {currentNode.next.map((nid) => {
              const target = ESCAPE_NODES.find((x) => x.id === nid)!;
              return (
                <button
                  key={nid}
                  type="button"
                  onClick={() => pushNode(nid)}
                  className="rounded border border-amber-500/40 bg-slate-800 px-3 py-2 text-left text-xs text-white hover:border-amber-400"
                >
                  <div className="font-mono font-bold text-amber-300">
                    {target.id} ({target.hora})
                  </div>
                  <div className="text-[11px] text-slate-300">{target.name}</div>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetPath}
              className="rounded border border-slate-600 px-3 py-2 text-xs text-slate-300"
            >
              Reset
            </button>
            <button
              type="button"
              disabled={state.escapeState.pathLocked || pathNodes[pathNodes.length - 1] !== "N9"}
              onClick={() => onSubmitPath(pathNodes)}
              className="flex-1 rounded bg-amber-500 py-2 text-xs font-bold uppercase text-black disabled:opacity-40"
            >
              {state.escapeState.pathLocked ? "Route Locked ✓" : "Transmit Escape Route"}
            </button>
          </div>
        </div>
      )}

      {tab === "SEAL" && (
        <div className="space-y-3 rounded-lg border border-slate-700 bg-slate-900/90 p-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-bold text-amber-300">Border Provision Seal (Tray D)</h3>
            <button
              type="button"
              onClick={onOpenLocker}
              className="rounded border border-amber-500/40 bg-amber-950/50 px-2 py-1 text-[10px] font-bold text-amber-200"
            >
              Open Locker
            </button>
          </div>
          <p className="text-slate-300">
            Allocate escape resources from Tray D's manifest: <strong>Gold</strong> = Total Net Gold minas (exile funds);{" "}
            <strong>Frankincense</strong> = Compromised Chest Seal digits; <strong>Myrrh</strong> = Total Net Myrrh minas.
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] text-amber-300">Gold (Net)</label>
              <input
                type="number"
                value={gold}
                placeholder="?"
                onChange={(e) => setGold(e.target.value)}
                className="mt-1 w-full rounded bg-slate-950 p-2 text-center font-mono text-base text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-amber-300">Frankincense</label>
              <input
                type="number"
                value={frankincense}
                placeholder="?"
                onChange={(e) => setFrankincense(e.target.value)}
                className="mt-1 w-full rounded bg-slate-950 p-2 text-center font-mono text-base text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-amber-300">Myrrh (Net)</label>
              <input
                type="number"
                value={myrrh}
                placeholder="?"
                onChange={(e) => setMyrrh(e.target.value)}
                className="mt-1 w-full rounded bg-slate-950 p-2 text-center font-mono text-base text-white"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={state.escapeState.giftSealLocked || !gold || !frankincense || !myrrh}
            onClick={() => onSubmitGiftSeal(Number(gold), Number(frankincense), Number(myrrh))}
            className="w-full rounded bg-amber-500 py-2.5 text-xs font-bold uppercase text-black disabled:opacity-40"
          >
            {state.escapeState.giftSealLocked ? "Provision Seal Unlocked ✓" : "Unlock Border Crossing"}
          </button>
        </div>
      )}
    </div>
  );
};
