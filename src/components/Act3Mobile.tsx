import React, { useState } from "react";
import type { RoomState } from "../../shared/types";
import { ESCAPE_NODES, MAGI_ROADS } from "../../shared/puzzleData";

interface Props {
  state: RoomState;
  onSubmitMagi: (road: string, signal: string) => void;
  onSubmitPath: (nodes: string[]) => void;
  onSubmitGiftSeal: (gold: number, frankincense: number, myrrh: number) => void;
}

export const Act3Mobile: React.FC<Props> = ({ state, onSubmitMagi, onSubmitPath, onSubmitGiftSeal }) => {
  const [tab, setTab] = useState<"MAGI" | "PATH" | "SEAL">("MAGI");
  const [road, setRoad] = useState("RD-3");
  const [flame, setFlame] = useState("AMBER");
  const [pulse, setPulse] = useState("13");

  const [pathNodes, setPathNodes] = useState<string[]>(["N0"]);
  const [gold, setGold] = useState(34);
  const [frankincense, setFrankincense] = useState(13);
  const [myrrh, setMyrrh] = useState(26);

  const currentNode = ESCAPE_NODES.find((n) => n.id === pathNodes[pathNodes.length - 1])!;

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
          <h3 className="font-serif text-sm font-bold text-amber-300">Reroute the Eastern Scholars</h3>
          <p className="text-slate-300">
            Select the clear Eastern road matching Finding B (<code>B-31 / 105°</code>), map Finding D's compromised gift
            to flame color (Gold=WHITE, Frankincense=AMBER, Myrrh=VIOLET), and append its 2-digit seal.
          </p>
          <select value={road} onChange={(e) => setRoad(e.target.value)} className="w-full rounded bg-slate-950 p-2 font-mono text-amber-200">
            {MAGI_ROADS.map((r) => (
              <option key={r.code} value={r.code}>
                {r.code} · {r.name} ({r.bearing}, {r.beacon}) — {r.status}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select value={flame} onChange={(e) => setFlame(e.target.value)} className="flex-1 rounded bg-slate-950 p-2 font-mono text-amber-200">
              <option value="WHITE">WHITE (Gold)</option>
              <option value="AMBER">AMBER (Frankincense)</option>
              <option value="VIOLET">VIOLET (Myrrh)</option>
            </select>
            <input
              value={pulse}
              onChange={(e) => setPulse(e.target.value)}
              placeholder="13"
              className="w-20 rounded bg-slate-950 p-2 text-center font-mono text-amber-200"
            />
          </div>
          <button
            disabled={state.escapeState.magiRerouted}
            onClick={() => onSubmitMagi(road, `${flame}-${pulse}`)}
            className="w-full rounded bg-amber-500 py-2.5 text-xs font-bold uppercase text-black disabled:opacity-40"
          >
            {state.escapeState.magiRerouted ? "Magi Rerouted ✓" : "Light Ridge Beacon"}
          </button>
        </div>
      )}

      {tab === "PATH" && (
        <div className="space-y-3 rounded-lg border border-slate-700 bg-slate-900/90 p-3 text-xs">
          <h3 className="font-serif text-sm font-bold text-amber-300">Plot Midnight Escape (N0 → N9)</h3>
          <p className="text-slate-300">
            Depart <code>N0</code> at <strong>Hora VIII</strong> (Finding C). Each hop = +1 Hour. Respect Layer-1 Folio
            Band (Finding A = <code>F-47</code>) and avoid patrol hours on the TV map.
          </p>
          <div className="rounded bg-slate-950 p-2 font-mono text-amber-200">
            Path: {pathNodes.join(" → ")}
          </div>
          <div className="flex flex-wrap gap-2">
            {currentNode.next.map((nid) => {
              const target = ESCAPE_NODES.find((x) => x.id === nid)!;
              return (
                <button
                  key={nid}
                  onClick={() => setPathNodes([...pathNodes, nid])}
                  className="rounded border border-amber-500/40 bg-slate-800 px-3 py-2 text-left text-xs text-white"
                >
                  <div className="font-mono font-bold text-amber-300">{target.id} ({target.hora})</div>
                  <div className="text-[11px] text-slate-300">{target.name}</div>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setPathNodes(["N0"])} className="rounded border border-slate-600 px-3 py-2 text-xs text-slate-300">
              Reset
            </button>
            <button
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
          <h3 className="font-serif text-sm font-bold text-amber-300">Border Provision Seal (Tray D)</h3>
          <p className="text-slate-300">
            Allocate escape resources: <strong>Gold</strong> = Total Net Gold minas (exile funds);{" "}
            <strong>Frankincense</strong> = Compromised Chest Seal digits; <strong>Myrrh</strong> = Total Net Myrrh minas.
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] text-amber-300">Gold (Net)</label>
              <input type="number" value={gold} onChange={(e) => setGold(Number(e.target.value))} className="mt-1 w-full rounded bg-slate-950 p-2 text-center font-mono text-base text-white" />
            </div>
            <div>
              <label className="text-[11px] text-amber-300">Frankincense</label>
              <input type="number" value={frankincense} onChange={(e) => setFrankincense(Number(e.target.value))} className="mt-1 w-full rounded bg-slate-950 p-2 text-center font-mono text-base text-white" />
            </div>
            <div>
              <label className="text-[11px] text-amber-300">Myrrh (Net)</label>
              <input type="number" value={myrrh} onChange={(e) => setMyrrh(Number(e.target.value))} className="mt-1 w-full rounded bg-slate-950 p-2 text-center font-mono text-base text-white" />
            </div>
          </div>
          <button
            disabled={state.escapeState.giftSealLocked}
            onClick={() => onSubmitGiftSeal(gold, frankincense, myrrh)}
            className="w-full rounded bg-amber-500 py-2.5 text-xs font-bold uppercase text-black disabled:opacity-40"
          >
            {state.escapeState.giftSealLocked ? "Provision Seal Unlocked ✓" : "Unlock Border Crossing"}
          </button>
        </div>
      )}
    </div>
  );
};
