import React, { useState } from "react";
import { CENSUS_ROWS } from "../../../shared/puzzleData";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  onPin: (code: string) => void;
}

export const TrayA: React.FC<Props> = ({ readOnly, solved, guidedMode, onPin }) => {
  const [crossed, setCrossed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState("F-47");

  const toggleCross = (folio: string) => {
    if (readOnly) return;
    setCrossed((prev) => ({ ...prev, [folio]: !prev[folio] }));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-amber-800/40 bg-[#F5EBD6] p-3 text-[#1A1410]">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-sm font-bold uppercase tracking-wide text-[#7A1F1F]">
            Artifact A2 · Roman Procurator's Audit Slip
          </h3>
          {guidedMode && (
            <span className="rounded bg-amber-900/15 px-2 py-0.5 text-[11px] font-semibold text-amber-950">
              Pair w/ Trays C &amp; D
            </span>
          )}
        </div>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
          <li><strong>Origin Circuit:</strong> Subject traveled south from <strong>Nazareth</strong>.</li>
          <li><strong>Trade Guild:</strong> Registered <strong>Carpenter</strong> (Plumb-Square mark).</li>
          <li><strong>Tax Arrears Warrant:</strong> Exactly <strong>24 Roman Denarii</strong> <em>(ask Tray D for Exchange Rate)</em>.</li>
          <li><strong>Arrival Note:</strong> Reached Bethlehem gate <strong>after sunset</strong> <em>(ask Tray C for Billet Zone)</em>.</li>
        </ul>
      </div>

      <div className="rounded-lg border border-amber-800/40 bg-[#FAF3E3] p-3 text-[#1A1410]">
        <p className="mb-2 text-xs font-semibold text-amber-900">
          Artifact A1 · Bethlehem Davidic Census Roll (tap rows to strike out)
        </p>
        <div className="space-y-1.5">
          {CENSUS_ROWS.map((row) => {
            const isOut = Boolean(crossed[row.folio]);
            return (
              <button
                key={row.folio}
                type="button"
                onClick={() => toggleCross(row.folio)}
                className={`w-full rounded border p-2 text-left text-xs transition ${
                  isOut
                    ? "border-stone-300 bg-stone-200/70 text-stone-500 line-through"
                    : "border-amber-900/25 bg-white hover:border-amber-700"
                }`}
              >
                <div className="flex justify-between font-bold">
                  <span className="font-mono text-[#7A1F1F]">{row.folio}</span>
                  <span>{row.head}</span>
                </div>
                <div className="mt-0.5 flex flex-wrap gap-x-2 text-[11px] text-stone-700">
                  <span>{row.origin}</span>·<span>{row.trade}</span>·<span>{row.arrears}</span>·<span>{row.zone}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-sky-700/40 bg-sky-950/60 p-3 text-sky-100">
        <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
          Share Aloud → Donor Note for Tray B (Astrolabe)
        </div>
        <p className="mt-1 text-xs">
          <strong>Judean Road Survey (14 BC):</strong> Measured from Jerusalem Temple Mount Meridian (0° North),
          the <strong>Bethlehem Ridge Cairn</strong> lies at <strong>Azimuth 195°</strong> (15° West of Due South).
        </p>
      </div>

      {!solved && !readOnly && (
        <div className="rounded-lg border border-amber-500/40 bg-[#251C16] p-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
            Pin Verified Census Folio to Herod's Desk
          </label>
          <div className="mt-2 flex gap-2">
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="flex-1 rounded border border-amber-700 bg-[#140F0C] px-3 py-2 font-mono text-sm text-amber-100"
            >
              {CENSUS_ROWS.map((r) => (
                <option key={r.folio} value={r.folio}>
                  {r.folio} — {r.head}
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
