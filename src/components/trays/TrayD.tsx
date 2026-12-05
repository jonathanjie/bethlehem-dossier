import React, { useState } from "react";
import { CARAVAN_CHESTS } from "../../../shared/puzzleData";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  onPin: (code: string) => void;
}

export const TrayD: React.FC<Props> = ({ readOnly, solved, guidedMode, onPin }) => {
  const [peelStage, setPeelStage] = useState(0);
  const [weighedId, setWeighedId] = useState<string | null>(null);
  const [selectedSeal, setSelectedSeal] = useState("F-13");

  const activeChest = CARAVAN_CHESTS.find((c) => c.id === weighedId) ?? null;

  return (
    <div className="space-y-4">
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
            <p className="text-xs font-semibold text-red-950">Sealed with Herod's Quartermaster Wax ({peelStage}/3 cracked)</p>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => setPeelStage((s) => Math.min(3, s + 1))}
              className="mt-2 rounded-full bg-[#7A1F1F] px-4 py-1.5 text-xs font-bold text-white"
            >
              Crack Wax Seal
            </button>
          </div>
        ) : (
          <p className="mt-1.5 italic">
            "Agent's Note: Our informant slipped a <strong>2-mina lead tracking plate</strong> into the false bottom of{" "}
            <strong>one non-Gold chest</strong>. Cross-check Gate Customs tare weights (ask Tray C) and pin its <strong>Escort Seal</strong>."
          </p>
        )}
      </div>

      <div className="rounded-lg border border-amber-700/50 bg-[#1B1712] p-3">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
          Artifact D1 · Balance Scale Tare Inspector (Tap any chest to weigh)
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {CARAVAN_CHESTS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setWeighedId(c.id)}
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
              <div className="mt-0.5 text-[10px] text-stone-400">Net: {c.net}m · Gross: {c.gross}m</div>
            </button>
          ))}
        </div>

        {activeChest && (
          <div className="mt-3 rounded border border-amber-500/40 bg-[#120F0C] p-2.5 text-center text-xs">
            <div className="font-mono text-amber-300">
              {activeChest.id} ({activeChest.gift}) · Seal {activeChest.seal}
            </div>
            <div className="mt-1 text-sm font-bold text-white">
              Gross ({activeChest.gross}m) − Net ({activeChest.net}m) ={" "}
              <span className="text-amber-400">{activeChest.gross - activeChest.net} minas tare</span>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-sky-700/40 bg-sky-950/60 p-3 text-sky-100">
        <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
          Share Aloud → Donor Note for Tray A (Census)
        </div>
        <p className="mt-1 text-xs">
          <strong>Caravan Moneychanger Exchange (4 BC):</strong> <strong>1 Tyrian Shekel = 4 Roman Denarii</strong>.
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
              {CARAVAN_CHESTS.map((c) => (
                <option key={c.seal} value={c.seal}>
                  {c.seal} — {c.id} ({c.gift})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onPin(selectedSeal)}
              className="rounded bg-[#7A1F1F] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#992626]"
            >
              Pin
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
