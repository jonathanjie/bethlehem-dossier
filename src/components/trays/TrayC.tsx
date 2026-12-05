import React, { useState } from "react";
import { GATE_LOG_ROWS } from "../../../shared/puzzleData";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  onPin: (code: string) => void;
}

export const TrayC: React.FC<Props> = ({ readOnly, solved, guidedMode, onPin }) => {
  const [lampLit, setLampLit] = useState(false);
  const [crossed, setCrossed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState("CAVE-06");

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-amber-800/40 bg-[#F5EBD6] p-3 text-xs text-[#1A1410]">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-sm font-bold text-[#7A1F1F]">Artifact C1 · Shepherd Amos's Witness Tally</h3>
          {guidedMode && (
            <span className="rounded bg-amber-900/15 px-2 py-0.5 text-[11px] font-semibold text-amber-950">
              Needs Tray B (Watch 2)
            </span>
          )}
        </div>
        <p className="mt-1.5 italic">
          "We kept watch on the east ridge during the <strong>Middle Watch (Watch 2)</strong>. Exactly <strong>two hours past the start of our watch</strong>,
          a flash lit the ridge over Zone S. We hurried to the South Gate, arriving <strong>one Roman hour later</strong>, and followed the{" "}
          <strong>olive-oil lantern</strong> carrier to the stall with <strong>barley straw</strong> and an <strong>unbranded grey donkey</strong>."
        </p>
      </div>

      <div className="rounded-lg border border-amber-800/40 bg-[#FAF3E3] p-3 text-[#1A1410]">
        <p className="mb-2 text-xs font-semibold text-amber-900">
          Artifact C2 · Bethlehem South Gate &amp; Kataluma (Family Guest-Room) Overflow Log
        </p>
        <div className="space-y-1.5">
          {GATE_LOG_ROWS.map((row) => {
            const isOut = Boolean(crossed[row.id]);
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => !readOnly && setCrossed((p) => ({ ...p, [row.id]: !p[row.id] }))}
                className={`w-full rounded border p-2 text-left text-xs ${
                  isOut
                    ? "border-stone-300 bg-stone-200/70 text-stone-500 line-through"
                    : "border-amber-900/25 bg-white"
                }`}
              >
                <div className="flex justify-between font-bold">
                  <span className="font-mono text-[#7A1F1F]">{row.id}</span>
                  <span className="font-mono text-amber-900">{row.hour}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-stone-700">
                  {row.lamp} · {row.bedding} · {row.animal} · {row.zone}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-sky-700/40 bg-sky-950/60 p-3 text-sky-100">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
            Oil-Lamp Marginalia → Donor Notes for Trays A &amp; D
          </span>
          <button
            type="button"
            onClick={() => setLampLit(!lampLit)}
            className="rounded bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-black"
          >
            {lampLit ? "Dim Lamp" : "Hold Oil Lamp"}
          </button>
        </div>
        {lampLit ? (
          <div className="mt-2 space-y-2 text-xs">
            <p><strong>Overflow Rule (for Tray A):</strong> Upper Inn (Zone N) filled at Sunset; all post-sunset Galilean census arrivals were redirected to <strong>Zone S (Lower Terrace)</strong>.</p>
            <p><strong>Customs Tare Rule (for Tray D):</strong> Empty Eastern cedar travel-chests weigh <strong>4 minas</strong>, except iron-banded <strong>Gold chests</strong>, which weigh <strong>6 minas</strong> empty. Any chest whose Gross − Net exceeds standard weight has a false bottom.</p>
          </div>
        ) : (
          <p className="mt-1 text-xs text-sky-200/70">Tap "Hold Oil Lamp" to illuminate faint iron-gall notes along the ledger margin.</p>
        )}
      </div>

      {!solved && !readOnly && (
        <div className="rounded-lg border border-amber-500/40 bg-[#251C16] p-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
            Pin Verified Cave-Stall ID
          </label>
          <div className="mt-2 flex gap-2">
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="flex-1 rounded border border-amber-700 bg-[#140F0C] px-3 py-2 font-mono text-sm text-amber-100"
            >
              {GATE_LOG_ROWS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.id} ({r.hour})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onPin(selected)}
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
