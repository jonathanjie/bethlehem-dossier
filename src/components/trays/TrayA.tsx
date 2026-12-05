import React, { useState } from "react";
import { CENSUS_ROWS } from "../../../shared/puzzleData";
import { sfx } from "../../lib/sfx";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  onPin: (code: string) => void;
}

export const TrayA: React.FC<Props> = ({ readOnly, solved, guidedMode, onPin }) => {
  const [crossed, setCrossed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState("");
  const [exchangeRate, setExchangeRate] = useState<number>(2);

  const toggleCross = (folio: string) => {
    if (readOnly) return;
    sfx.play("click");
    setCrossed((prev) => ({ ...prev, [folio]: !prev[folio] }));
  };

  const convertedShekels = (24 / exchangeRate).toFixed(exchangeRate === 4 || exchangeRate === 3 || exchangeRate === 6 || exchangeRate === 8 || exchangeRate === 2 || exchangeRate === 1 ? 0 : 1);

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
          <li>
            <strong>Tax Arrears Warrant:</strong> Exactly <strong>24 Roman Denarii</strong>
            {guidedMode && <em> (ask Tray D for Exchange Rate)</em>}.
          </li>
          <li>
            <strong>Arrival Note:</strong> Reached Bethlehem gate <strong>after sunset</strong>
            {guidedMode && <em> (ask Tray C for Billet Zone)</em>}.
          </li>
        </ul>

        {/* Interactive Roman Coin Currency Abacus */}
        <div className="mt-3 rounded border border-amber-900/30 bg-[#EADCC0] p-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#5A2D18]">
            <span>Roman Coin Currency Abacus</span>
            <span className="font-mono">24 Denarii ÷ Rate</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={readOnly || exchangeRate <= 1}
                onClick={() => {
                  sfx.play("click");
                  setExchangeRate((r) => Math.max(1, r - 1));
                }}
                className="rounded border border-amber-900/40 bg-white/80 px-2.5 py-1 font-mono text-xs font-bold disabled:opacity-40"
              >
                −
              </button>
              <span className="rounded bg-[#2A1D13] px-2.5 py-1 font-mono text-xs font-bold text-amber-200">
                1 Shekel = {exchangeRate} Denarii
              </span>
              <button
                type="button"
                disabled={readOnly || exchangeRate >= 12}
                onClick={() => {
                  sfx.play("click");
                  setExchangeRate((r) => Math.min(12, r + 1));
                }}
                className="rounded border border-amber-900/40 bg-white/80 px-2.5 py-1 font-mono text-xs font-bold disabled:opacity-40"
              >
                +
              </button>
            </div>
            <div className="rounded border border-[#7A1F1F]/40 bg-white px-2.5 py-1 font-mono text-xs font-black text-[#7A1F1F]">
              = {convertedShekels} Shekels
            </div>
          </div>
        </div>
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

      {/* Diegetic Margin Sketch */}
      <div className="rounded-lg border border-amber-700/40 bg-[#231B14] p-3 text-amber-100">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-300">
          <span>
            {guidedMode ? "Share Aloud → Donor Note for Tray B (Astrolabe)" : "Surveyor's Scroll Margin Sketch"}
          </span>
          <span className="font-mono text-[10px] text-amber-400/80">14 BC</span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <svg viewBox="0 0 64 64" className="h-12 w-12 shrink-0 rounded border border-amber-600/40 bg-[#140F0B]">
            <circle cx="32" cy="32" r="24" fill="none" stroke="#8C6D32" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="32" y1="6" x2="32" y2="58" stroke="#4B3E2E" strokeWidth="1" />
            <line x1="6" y1="32" x2="58" y2="32" stroke="#4B3E2E" strokeWidth="1" />
            <text x="32" y="13" textAnchor="middle" fill="#9A8B76" fontSize="6">0°N</text>
            <line x1="32" y1="32" x2="25.8" y2="55.2" stroke="#F59E0B" strokeWidth="2" />
            <circle cx="25.8" cy="55.2" r="2.5" fill="#FBBF24" />
          </svg>
          <p className="text-xs leading-relaxed text-stone-200">
            <strong>Judean Road Survey:</strong> Measured from Jerusalem Temple Mount Meridian (0° North), the{" "}
            <strong>Bethlehem Ridge Cairn</strong> lies at <strong>Azimuth 195°</strong> (15° West of Due South).
          </p>
        </div>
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
              <option value="">-- Select Folio --</option>
              {CENSUS_ROWS.map((r) => (
                <option key={r.folio} value={r.folio}>
                  {r.folio} — {r.head}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selected}
              onClick={() => onPin(selected)}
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
