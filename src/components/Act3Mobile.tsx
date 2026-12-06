import React, { useState } from "react";
import type { RoomState } from "../../shared/types";
import { ESCAPE_NODES, MAGI_ROADS, PATROL_SCHEDULE } from "../../shared/puzzleData";
import { sfx } from "../lib/sfx";
import { GiftChestIcon, MidnightTrailSvg, RidgeBeaconSvg, UiActionIcon, type TrailHop, type UiActionName } from "./art/PhoneAssets";

interface Props {
  state: RoomState;
  onOpenLocker: () => void;
  onPreviewPath: (nodes: string[]) => void;
  onSubmitMagi: (road: string, signal: string) => void;
  onSubmitPath: (nodes: string[]) => void;
  onSubmitGiftSeal: (gold: number, frankincense: number, myrrh: number) => void;
}

/** Gift-to-flame mapping from Order #9: each gift lights the beacon in one colour. */
const FLAME_OPTIONS = [
  { flame: "WHITE", gift: "Gold", swatch: "#F4E7CE" },
  { flame: "AMBER", gift: "Frankincense", swatch: "#E5A024" },
  { flame: "VIOLET", gift: "Myrrh", swatch: "#A78BFA" }
] as const;

const TAB_ICONS: Record<"MAGI" | "PATH" | "SEAL", UiActionName> = {
  MAGI: "magiFire",
  PATH: "escapeTrail",
  SEAL: "giftChests"
};

/** The escape route crosses one layer per hour: N0 at layer 0 to N9 at layer 4. */
const TRAIL_LAYERS = [0, 1, 2, 3, 4];
const FINAL_LAYER = TRAIL_LAYERS[TRAIL_LAYERS.length - 1];
const LAYER_HORAS = TRAIL_LAYERS.map((layer) => ESCAPE_NODES.find((n) => n.layer === layer)!.hora.replace("Hora ", ""));
const FINAL_NODE_ID = ESCAPE_NODES.find((n) => n.layer === FINAL_LAYER)!.id;

function trailHops(pathNodes: string[]): TrailHop[] {
  return TRAIL_LAYERS.map((layer) => {
    const reachedId = pathNodes[layer];
    return {
      label: reachedId ?? (layer === FINAL_LAYER ? FINAL_NODE_ID : "?"),
      hora: LAYER_HORAS[layer],
      reached: Boolean(reachedId)
    };
  });
}

/** Reads the flame and pulse from the server's "ROAD / FLAME-PULSE" code, so every phone shows the lit signal. */
function parseMagiSignal(magiCode: string | null) {
  const signal = magiCode?.split(" / ")[1] ?? "";
  const [flame = "", pulse = ""] = signal.split("-");
  return { flame, pulse };
}

/** Steps a numeric text field by delta, treating an empty field as 0 and never going below 0. */
function stepAmount(value: string, delta: number) {
  const current = Number(value) || 0;
  return String(Math.max(0, current + delta));
}

const PROVISION_FIELDS = [
  { key: "gold", label: "Gold (Net)", category: "Gold" },
  { key: "frankincense", label: "Frankincense", category: "Frankincense" },
  { key: "myrrh", label: "Myrrh (Net)", category: "Myrrh" }
] as const;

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

  // Once the route is locked, show the transmitted route rather than this phone's draft.
  const trailNodes = state.escapeState.pathLocked ? state.escapeState.pathNodes : pathNodes;
  const trailEnd = ESCAPE_NODES.find((n) => n.id === trailNodes[trailNodes.length - 1]) ?? currentNode;

  const beaconLit = state.escapeState.magiRerouted;
  const beaconSignal = beaconLit ? parseMagiSignal(state.escapeState.magiCode) : { flame, pulse };

  const provisions = { gold, frankincense, myrrh };
  const setProvision = { gold: setGold, frankincense: setFrankincense, myrrh: setMyrrh };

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
            className={`flex flex-col items-center gap-0.5 rounded py-1.5 text-xs font-bold transition ${
              tab === id ? "bg-[#E5A024] text-[#060D18]" : "bg-[#12213A] text-[#F4E7CE]"
            }`}
          >
            <UiActionIcon name={TAB_ICONS[id]} className="h-5 w-5 shrink-0" />
            <span>
              {done ? "✓ " : ""}
              {label}
            </span>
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
          <div className="overflow-hidden rounded-md border-2 border-[#060D18] shadow-[3px_3px_0_#060D18]">
            <RidgeBeaconSvg flame={beaconSignal.flame} pulse={beaconSignal.pulse} lit={beaconLit} />
          </div>
          {beaconLit ? (
            <div className="rounded-lg border-2 border-[#E5A024] bg-[#060D18] p-3 text-center">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#E5A024]">
                Magi Rerouted ✓
              </div>
              <div className="mt-1 font-mono text-base font-black text-[#F4E7CE]">
                {state.escapeState.magiCode ?? "Verified Signal Lit"}
              </div>
              <p className="mt-1 text-[11px] text-[#DFCFAF]">
                Eastern caravan diverted around Herod's checkpoint via the Ridge Beacon.
              </p>
            </div>
          ) : (
            <>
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
              <div role="group" aria-label="Flame colour" className="grid grid-cols-3 gap-2">
                {FLAME_OPTIONS.map((option) => {
                  const selected = flame === option.flame;
                  return (
                    <button
                      key={option.flame}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        sfx.play("click");
                        setFlame(selected ? "" : option.flame);
                      }}
                      className={`flex flex-col items-center rounded-lg border-2 px-1 pb-1.5 pt-1 transition ${
                        selected
                          ? "border-[#E5A024] bg-[#060D18] shadow-[2px_2px_0_#B8282E]"
                          : "border-[#F4E7CE]/20 bg-[#0B1628] hover:border-[#E5A024]/60"
                      }`}
                    >
                      <GiftChestIcon category={option.gift} className="h-10 w-10" />
                      <span className="flex items-center gap-1 font-mono text-[11px] font-bold text-[#F4E7CE]">
                        <span
                          className="inline-block h-2.5 w-2.5 rotate-45 border border-[#060D18]"
                          style={{ backgroundColor: option.swatch }}
                        />
                        {option.flame}
                      </span>
                      <span className="text-[10px] text-[#DFCFAF]">{option.gift}</span>
                    </button>
                  );
                })}
              </div>
              <label className="flex items-center justify-between gap-2 rounded border border-[#E5A024]/30 bg-[#060D18] px-2.5 py-1.5">
                <span className="font-mono text-[11px] font-bold uppercase text-[#E5A024]">Seal digits</span>
                <input
                  value={pulse}
                  inputMode="numeric"
                  onChange={(e) => setPulse(e.target.value.replace(/[^0-9]/g, "").slice(0, 2))}
                  placeholder="2 digits"
                  className="w-24 rounded border border-[#E5A024]/40 bg-[#0B1628] p-2 text-center font-mono text-[#F4E7CE]"
                />
              </label>
              <button
                type="button"
                disabled={!road || !flame || !pulse}
                onClick={() => onSubmitMagi(road, `${flame}-${pulse}`)}
                className="w-full rounded bg-[#E5A024] py-2.5 text-xs font-bold uppercase text-[#060D18] disabled:opacity-40"
              >
                Light Ridge Beacon
              </button>
            </>
          )}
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
                  <div key={p.nodeId} className="border-b border-[#12213A] pb-1.5 last:border-b-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono font-bold text-[#F4E7CE]">
                        {p.nodeId} · {p.location}
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-mono font-semibold text-red-300">
                        {p.patrolHours}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#DFCFAF]">{p.note}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded border border-[#E5A024]/30 bg-[#060D18] px-2 pb-1.5 pt-2">
            <MidnightTrailSvg hops={trailHops(trailNodes)} />
            <p className="mt-1 text-center font-mono text-[10px] text-[#E5A024]">
              Live Trail on TV: {trailNodes.join(" → ")} ({trailEnd.hora})
            </p>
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
          {state.escapeState.giftSealLocked ? (
            <div className="rounded-lg border-2 border-[#E5A024] bg-[#060D18] p-3 text-center">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#E5A024]">
                Provision Seal Unlocked ✓
              </div>
              <div className="mt-1 font-mono text-base font-black text-[#F4E7CE]">
                {state.escapeState.giftSealCode ?? "Verified"}
              </div>
              <p className="mt-1 text-[11px] text-[#DFCFAF]">
                Exile provisions sealed and cleared for the Egyptian border crossing.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                {PROVISION_FIELDS.map((field) => {
                  const value = provisions[field.key];
                  const setValue = setProvision[field.key];
                  const step = (delta: number) => {
                    sfx.play("click");
                    setValue(stepAmount(value, delta));
                  };
                  return (
                    <div key={field.key} className="flex min-w-0 flex-col items-center rounded-lg border border-[#E5A024]/30 bg-[#0B1628] p-1.5">
                      <GiftChestIcon category={field.category} className="h-10 w-10" />
                      <label htmlFor={`seal-${field.key}`} className="text-[11px] font-bold text-[#E5A024]">
                        {field.label}
                      </label>
                      <div className="mt-1 grid w-full grid-cols-[1.5rem_minmax(0,1fr)_1.5rem] items-stretch gap-1">
                        <button
                          type="button"
                          aria-label={`Decrease ${field.label}`}
                          onClick={() => step(-1)}
                          className="rounded border border-[#E5A024]/50 bg-[#12213A] font-mono text-sm font-bold text-[#F4E7CE] active:bg-[#E5A024] active:text-[#060D18]"
                        >
                          −
                        </button>
                        <input
                          id={`seal-${field.key}`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          value={value}
                          placeholder="?"
                          onChange={(e) => setValue(e.target.value)}
                          className="w-full min-w-0 rounded border border-[#E5A024]/40 bg-[#060D18] px-0 py-2 text-center font-mono text-base text-[#F4E7CE] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          aria-label={`Increase ${field.label}`}
                          onClick={() => step(1)}
                          className="rounded border border-[#E5A024]/50 bg-[#12213A] font-mono text-sm font-bold text-[#F4E7CE] active:bg-[#E5A024] active:text-[#060D18]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={!gold || !frankincense || !myrrh}
                onClick={() => onSubmitGiftSeal(Number(gold), Number(frankincense), Number(myrrh))}
                className="w-full rounded bg-[#E5A024] py-2.5 text-xs font-bold uppercase text-[#060D18] disabled:opacity-40"
              >
                Unlock Border Crossing
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
