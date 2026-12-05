import React, { useState } from "react";
import { CARAVAN_CHESTS } from "../../../shared/puzzleData";
import { sfx } from "../../lib/sfx";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  onPin: (code: string) => void;
}

export const TrayD: React.FC<Props> = ({ readOnly, solved, guidedMode, onPin }) => {
  const [peelStage, setPeelStage] = useState(0);
  const [weighedId, setWeighedId] = useState<string | null>(null);
  const [counterWeight, setCounterWeight] = useState(0);
  const [measuredGross, setMeasuredGross] = useState<Record<string, number>>({});
  const [selectedSeal, setSelectedSeal] = useState("");

  const activeChest = CARAVAN_CHESTS.find((c) => c.id === weighedId) ?? null;

  const selectChest = (id: string) => {
    sfx.play("click");
    setWeighedId(id);
    setCounterWeight(measuredGross[id] ?? 0);
  };

  const applyCounter = (nextWeight: number) => {
    if (!activeChest) return;
    const clamped = Math.max(0, Math.min(40, nextWeight));
    setCounterWeight(clamped);
    if (clamped === activeChest.gross) {
      sfx.play("pin");
      setMeasuredGross((prev) => ({ ...prev, [activeChest.id]: activeChest.gross }));
    } else {
      sfx.play("click");
    }
  };

  const isBalanced = activeChest ? counterWeight === activeChest.gross : false;
  const diff = activeChest ? activeChest.gross - counterWeight : 0;
  // Positive diff -> left pan heavier -> beam tilts CCW (negative angle)
  const beamAngle = activeChest ? Math.max(-14, Math.min(14, -diff * 1.4)) : 0;

  return (
    <div className="space-y-4">
      {/* 3-Tap Shattering SVG Crimson Wax Medallion */}
      <div className="rounded-lg border border-amber-800/40 bg-[#F5EBD6] p-3 text-xs text-[#1A1410]">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-sm font-bold text-[#7A1F1F]">Artifact D2 · Intercepted Palace Memo</h3>
          {guidedMode && (
            <span className="rounded bg-amber-900/15 px-2 py-0.5 text-[11px] font-semibold text-amber-950">
              Needs Tray C (Tare Rule)
            </span>
          )}
        </div>
        {peelStage < 3 ? (
          <div className="mt-2 flex flex-col items-center rounded border border-dashed border-red-900/40 bg-red-950/10 p-3 text-center">
            <svg viewBox="0 0 80 80" className="h-16 w-16">
              <circle cx="40" cy="40" r="34" fill="#7A1F1F" stroke="#4A0E0E" strokeWidth="3" />
              <circle cx="40" cy="40" r="24" fill="#992626" stroke="#D9A35E" strokeWidth="1" strokeDasharray="3 2" />
              <text x="40" y="44" textAnchor="middle" fill="#F5EBD6" fontSize="11" fontWeight="bold" fontFamily="serif">
                HEROD
              </text>
              {peelStage >= 1 && (
                <path d="M 16 24 L 38 38 L 28 58" fill="none" stroke="#1A1410" strokeWidth="2.5" strokeLinecap="round" />
              )}
              {peelStage >= 2 && (
                <path d="M 60 18 L 42 40 L 62 60" fill="none" stroke="#1A1410" strokeWidth="2.5" strokeLinecap="round" />
              )}
            </svg>
            <p className="mt-1 text-xs font-semibold text-red-950">
              Sealed with Quartermaster Wax ({peelStage}/3 fractures)
            </p>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => {
                sfx.play("wax");
                setPeelStage((s) => Math.min(3, s + 1));
              }}
              className="mt-2 rounded-full bg-[#7A1F1F] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#992626]"
            >
              Crack Wax Seal
            </button>
          </div>
        ) : (
          <p className="mt-1.5 italic">
            "Agent's Note: Our informant slipped a <strong>2-mina lead tracking plate</strong> into the false bottom of{" "}
            <strong>one non-Gold chest</strong>. Weigh chests on the scale against Gate Customs tare weights{" "}
            {guidedMode ? "(ask Tray C)" : ""} and pin its <strong>Escort Seal</strong>."
          </p>
        )}
      </div>

      {/* Caravan Chests + Interactive Balance Scale */}
      <div className="rounded-lg border border-amber-700/50 bg-[#1B1712] p-3">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
          Artifact D1 · Balance Scale Tare Inspector (Tap chest to weigh)
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {CARAVAN_CHESTS.map((c) => {
            const knownGross = measuredGross[c.id];
            const tare = knownGross !== undefined ? knownGross - c.net : null;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectChest(c.id)}
                className={`rounded border p-2 text-left text-xs transition ${
                  weighedId === c.id
                    ? "border-amber-400 bg-amber-950/60 text-amber-100"
                    : "border-stone-700 bg-[#251E18] text-stone-200"
                }`}
              >
                <div className="flex justify-between font-mono font-bold">
                  <span>{c.id}</span>
                  <span className="text-amber-400">{c.seal}</span>
                </div>
                <div className="text-[11px] text-stone-300">{c.gift}</div>
                <div className="mt-0.5 font-mono text-[10px] text-stone-400">
                  Net: {c.net}m ·{" "}
                  {knownGross !== undefined ? (
                    <span className="font-bold text-emerald-300">
                      Gross: {knownGross}m (Tare {tare}m)
                    </span>
                  ) : (
                    <span className="text-amber-300/75">Gross: Unweighed</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* SVG Two-Pan Brass Balance Scale */}
        {activeChest && (
          <div className="mt-3 rounded-lg border border-amber-500/40 bg-[#120F0C] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-amber-300">
                {activeChest.id} · {activeChest.gift}
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                  isBalanced ? "bg-emerald-900/70 text-emerald-300" : "bg-stone-800 text-amber-200"
                }`}
              >
                {isBalanced
                  ? `BALANCED · Gross ${activeChest.gross}m (Tare ${activeChest.gross - activeChest.net}m)`
                  : diff > 0
                  ? `Left Heavy (Add weights)`
                  : `Right Heavy (Too much counterweight)`}
              </span>
            </div>

            <svg viewBox="0 0 280 120" className="mx-auto mt-2 h-28 w-full max-w-xs">
              {/* Base & Pillar */}
              <rect x="95" y="106" width="90" height="8" rx="3" fill="#8C6D32" />
              <rect x="137" y="28" width="6" height="78" fill="#C59B47" />
              <circle cx="140" cy="28" r="5" fill="#FBBF24" />

              {/* Tilting Beam */}
              <g transform={`rotate(${beamAngle} 140 28)`}>
                <line x1="50" y1="28" x2="230" y2="28" stroke="#E2BE72" strokeWidth="4" strokeLinecap="round" />
                {/* Left Pan (Chest) */}
                <line x1="50" y1="28" x2="35" y2="70" stroke="#8C6D32" strokeWidth="1.5" />
                <line x1="50" y1="28" x2="65" y2="70" stroke="#8C6D32" strokeWidth="1.5" />
                <path d="M 28 70 Q 50 82 72 70 Z" fill="#C59B47" />
                <rect x="38" y="54" width="24" height="16" rx="2" fill="#7A4924" stroke="#E2BE72" strokeWidth="1" />
                <text x="50" y="65" textAnchor="middle" fill="#FAF3E3" fontSize="7.5" fontWeight="bold">
                  CHEST
                </text>

                {/* Right Pan (Counterweights) */}
                <line x1="230" y1="28" x2="215" y2="70" stroke="#8C6D32" strokeWidth="1.5" />
                <line x1="230" y1="28" x2="245" y2="70" stroke="#8C6D32" strokeWidth="1.5" />
                <path d="M 208 70 Q 230 82 252 70 Z" fill="#C59B47" />
                <text x="230" y="63" textAnchor="middle" fill="#FCD34D" fontSize="11" fontWeight="bold" fontFamily="monospace">
                  {counterWeight}m
                </text>
              </g>
            </svg>

            {!readOnly && (
              <div className="mt-1 flex flex-wrap justify-center gap-1.5">
                {[10, 5, 2, 1].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => applyCounter(counterWeight + w)}
                    className="rounded border border-amber-600/50 bg-[#251D15] px-2.5 py-1 font-mono text-xs font-bold text-amber-200 hover:bg-amber-900/50"
                  >
                    +{w}m
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => applyCounter(0)}
                  className="rounded border border-stone-600 bg-stone-900 px-2.5 py-1 text-xs font-bold text-stone-300"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => applyCounter(activeChest.gross)}
                  className="rounded bg-amber-500/85 px-2.5 py-1 text-xs font-bold text-black hover:bg-amber-400"
                >
                  Balance
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Diegetic Tyrian Silver Coin Tariff Stamp */}
      <div className="rounded-lg border border-amber-700/40 bg-[#231B14] p-3 text-amber-100">
        <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          {guidedMode ? "Share Aloud → Donor Note for Tray A (Census)" : "Caravan Moneychanger Tariff Stamp"}
        </div>
        <p className="mt-1 text-xs text-stone-200">
          <strong>4 BC Official Exchange Tariff:</strong> <strong>1 Tyrian Shekel = 4 Roman Denarii</strong>.
        </p>
      </div>

      {!solved && !readOnly && (
        <div className="rounded-lg border border-amber-500/40 bg-[#251C16] p-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
            Pin Compromised Chest Escort Seal
          </label>
          <div className="mt-2 flex gap-2">
            <select
              value={selectedSeal}
              onChange={(e) => setSelectedSeal(e.target.value)}
              className="flex-1 rounded border border-amber-700 bg-[#140F0C] px-3 py-2 font-mono text-sm text-amber-100"
            >
              <option value="">-- Select Escort Seal --</option>
              {CARAVAN_CHESTS.map((c) => (
                <option key={c.seal} value={c.seal}>
                  {c.seal} — {c.id} ({c.gift})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedSeal}
              onClick={() => onPin(selectedSeal)}
              className="rounded bg-[#7A1F1F] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#992626] disabled:opacity-40"
            >
              Pin
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
