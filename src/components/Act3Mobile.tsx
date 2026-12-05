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
      <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[#E5A024]/30 bg-[#060D18] p-1">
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
              tab === id ? "bg-[#E5A024] text-[#060D18]" : "bg-[#12213A] text-[#F4E7CE]"
            }`}
          >
            {done ? "✓ " : ""}
            {label}
          </button>
        ))}
      </div>

      {tab === "MAGI" && (
        <div className="riso-card space-y-3 rounded-lg border-2 border-[#E5A024]/50 bg-[#12213A] p-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-bold text-[#E5A024]">Reroute the Eastern Scholars</h3>
            <button
              type="button"
              onClick={onOpenLocker}
              className="rounded border border-[#E5A024]/50 bg-[#060D18] px-2 py-1 text-[10px] font-bold text-[#E5A024]"
            >
              Open Locker
            </button>
          </div>
          <p className="text-[#DFCFAF]">
            Select the clear Eastern road matching Finding B, map Finding D's compromised gift to flame color
            (Gold=WHITE, Frankincense=AMBER, Myrrh=VIOLET), and append its 2-digit seal.
          </p>
          <select
            value={road}
            onChange={(e) => setRoad(e.target.value)}
            className="w-full rounded border border-[#E5A024]/40 bg-[#060D18] p-2 font-mono text-[#F4E7CE]"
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
              className="flex-1 rounded border border-[#E5A024]/40 bg-[#060D18] p-2 font-mono text-[#F4E7CE]"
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
              className="w-24 rounded border border-[#E5A024]/40 bg-[#060D18] p-2 text-center font-mono text-[#F4E7CE]"
            />
          </div>
          <button
            type="button"
            disabled={state.escapeState.magiRerouted || !road || !flame || !pulse}
            onClick={() => onSubmitMagi(road, `${flame}-${pulse}`)}
            className="w-full rounded bg-[#E5A024] py-2.5 text-xs font-bold uppercase text-[#060D18] disabled:opacity-40"
          >
            {state.escapeState.magiRerouted ? "Magi Rerouted ✓" : "Light Ridge Beacon"}
          </button>
        </div>
      )}

      {tab === "PATH" && (
        <div className="riso-card space-y-3 rounded-lg border-2 border-[#E5A024]/50 bg-[#12213A] p-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-bold text-[#E5A024]">Plot Midnight Escape (N0 → N9)</h3>
            <button
              type="button"
              onClick={() => setShowPatrolIntel((v) => !v)}
              className="rounded border border-[#B8282E] bg-[#060D18] px-2 py-1 text-[10px] font-bold text-[#F4E7CE]"
            >
              {showPatrolIntel ? "Hide Patrols" : "Garrison Intel"}
            </button>
          </div>
          <p className="text-[#DFCFAF]">
            Depart <code>N0</code> at your verified arrival hour (Finding C). Each hop = +1 Hour. Respect Layer-1 Folio
            Bands (Finding A) and watch the live TV map &amp; Garrison Schedule!
          </p>

          {showPatrolIntel && (
            <div className="rounded border border-[#E5A024]/40 bg-[#060D18] p-2.5 text-[11px]">
              <div className="mb-1 font-bold uppercase tracking-wider text-[#E5A024]">
                Herod's Garrison Patrol Schedule
              </div>
              <div className="space-y-1">
                {PATROL_SCHEDULE.map((p) => (
                  <div key={p.nodeId} className="flex justify-between border-b border-[#12213A] pb-0.5">
                    <span className="font-mono text-[#F4E7CE]">
                      {p.nodeId} · {p.location}
                    </span>
                    <span className="font-mono text-[#B8282E]">
                      {p.patrolHours} · {p.note}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded border border-[#E5A024]/30 bg-[#060D18] p-2 font-mono text-[#E5A024]">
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
                  className="rounded border-2 border-[#E5A024]/50 bg-[#0B1628] px-3 py-2 text-left text-xs text-[#F4E7CE] hover:border-[#E5A024]"
                >
                  <div className="font-mono font-bold text-[#E5A024]">
                    {target.id} ({target.hora})
                  </div>
                  <div className="text-[11px] text-[#DFCFAF]">{target.name}</div>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetPath}
              className="rounded border border-[#F4E7CE]/30 px-3 py-2 text-xs text-[#DFCFAF]"
            >
              Reset
            </button>
            <button
              type="button"
              disabled={state.escapeState.pathLocked || pathNodes[pathNodes.length - 1] !== "N9"}
              onClick={() => onSubmitPath(pathNodes)}
              className="flex-1 rounded bg-[#E5A024] py-2 text-xs font-bold uppercase text-[#060D18] disabled:opacity-40"
            >
              {state.escapeState.pathLocked ? "Route Locked ✓" : "Transmit Escape Route"}
            </button>
          </div>
        </div>
      )}

      {tab === "SEAL" && (
        <div className="riso-card space-y-3 rounded-lg border-2 border-[#E5A024]/50 bg-[#12213A] p-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-bold text-[#E5A024]">Border Provision Seal (Tray D)</h3>
            <button
              type="button"
              onClick={onOpenLocker}
              className="rounded border border-[#E5A024]/50 bg-[#060D18] px-2 py-1 text-[10px] font-bold text-[#E5A024]"
            >
              Open Locker
            </button>
          </div>
          <p className="text-[#DFCFAF]">
            Allocate escape resources from Tray D's manifest: <strong>Gold</strong> = Total Net Gold minas (exile funds);{" "}
            <strong>Frankincense</strong> = Compromised Chest Seal digits; <strong>Myrrh</strong> = Total Net Myrrh minas.
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] text-[#E5A024]">Gold (Net)</label>
              <input
                type="number"
                value={gold}
                placeholder="?"
                onChange={(e) => setGold(e.target.value)}
                className="mt-1 w-full rounded border border-[#E5A024]/40 bg-[#060D18] p-2 text-center font-mono text-base text-[#F4E7CE]"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#E5A024]">Frankincense</label>
              <input
                type="number"
                value={frankincense}
                placeholder="?"
                onChange={(e) => setFrankincense(e.target.value)}
                className="mt-1 w-full rounded border border-[#E5A024]/40 bg-[#060D18] p-2 text-center font-mono text-base text-[#F4E7CE]"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#E5A024]">Myrrh (Net)</label>
              <input
                type="number"
                value={myrrh}
                placeholder="?"
                onChange={(e) => setMyrrh(e.target.value)}
                className="mt-1 w-full rounded border border-[#E5A024]/40 bg-[#060D18] p-2 text-center font-mono text-base text-[#F4E7CE]"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={state.escapeState.giftSealLocked || !gold || !frankincense || !myrrh}
            onClick={() => onSubmitGiftSeal(Number(gold), Number(frankincense), Number(myrrh))}
            className="w-full rounded bg-[#E5A024] py-2.5 text-xs font-bold uppercase text-[#060D18] disabled:opacity-40"
          >
            {state.escapeState.giftSealLocked ? "Provision Seal Unlocked ✓" : "Unlock Border Crossing"}
          </button>
        </div>
      )}
    </div>
  );
};
