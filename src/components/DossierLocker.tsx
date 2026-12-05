import React from "react";
import { CARAVAN_CHESTS, TRAY_META } from "../../shared/puzzleData";
import type { RoomState, TrayId } from "../../shared/types";

interface Props {
  state: RoomState;
  open: boolean;
  onClose: () => void;
}

export const DossierLocker: React.FC<Props> = ({ state, open, onClose }) => {
  if (!open) return null;

  const goldTotal = CARAVAN_CHESTS.filter((c) => c.category === "Gold").reduce((a, b) => a + b.net, 0);
  const myrrhTotal = CARAVAN_CHESTS.filter((c) => c.category === "Myrrh").reduce((a, b) => a + b.net, 0);

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-end bg-black/75 backdrop-blur-sm">
      <div className="max-h-[82vh] overflow-y-auto rounded-t-2xl border-t-2 border-amber-500/60 bg-[#18120E] p-4 text-xs text-[#F5EBD6] shadow-2xl">
        <div className="flex items-center justify-between border-b border-amber-800/40 pb-2.5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
              Persistent Case Archive
            </p>
            <h3 className="font-serif text-base font-bold text-white">Dossier Evidence Locker</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-600 px-3 py-1.5 font-bold text-stone-200 hover:bg-stone-800"
          >
            Close
          </button>
        </div>

        {/* 4 Pinned Findings */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(["A", "B", "C", "D"] as TrayId[]).map((t) => {
            const pin = state.pinnedFindings[t];
            return (
              <div key={t} className="rounded-lg border border-amber-700/40 bg-black/40 p-2.5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase text-amber-400">
                  <span>{TRAY_META[t].shape} Tray {t}</span>
                  <span className="font-mono text-white">{pin?.code ?? TRAY_META[t].expectedCode}</span>
                </div>
                <div className="mt-1 text-[11px] text-stone-200">
                  {pin?.label ?? TRAY_META[t].pinnedLabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tray D Caravan Manifest Reference (prevents Act 3 soft-lock) */}
        <div className="mt-4 rounded-lg border border-amber-700/40 bg-[#221912] p-3">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-sm font-bold text-amber-300">
              Tray D · Caravan Gift Manifest (Recovered)
            </h4>
            <span className="font-mono text-[10px] text-stone-400">6 Chests</span>
          </div>
          <div className="mt-2 space-y-1">
            {CARAVAN_CHESTS.map((c) => {
              const tare = c.gross - c.net;
              const compromised = c.seal === "F-13";
              return (
                <div
                  key={c.id}
                  className={`flex items-center justify-between rounded px-2 py-1 ${
                    compromised ? "border border-red-500/40 bg-red-950/30" : "bg-black/30"
                  }`}
                >
                  <div>
                    <span className="font-mono font-bold text-amber-200">{c.id}</span>{" "}
                    <span className="text-stone-300">· {c.gift}</span>
                  </div>
                  <div className="font-mono text-[11px]">
                    <span className="text-emerald-300">Net {c.net}m</span>{" "}
                    <span className="text-stone-400">· Gross {c.gross}m (Tare {tare}m)</span>{" "}
                    <span className="font-bold text-amber-300">[{c.seal}]</span>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-stone-400">
            Note: Gold chests total {goldTotal}m Net; Myrrh chests total {myrrhTotal}m Net; CHEST-5 carries compromised seal F-13.
          </p>
        </div>

        {/* Quick Key Facts from Trays A–C */}
        <div className="mt-3 rounded-lg border border-slate-700 bg-slate-900/70 p-3 text-[11px] text-slate-300">
          <p><strong className="text-amber-300">Tray A Folio:</strong> F-47 (Band F-41–F-60) · Bethlehem Ridge 195°</p>
          <p className="mt-1"><strong className="text-amber-300">Tray B Beacon:</strong> B-31 at Azimuth 105° (Quadrature 195° − 90°)</p>
          <p className="mt-1"><strong className="text-amber-300">Tray C Arrival:</strong> CAVE-06 at Hora VIII (Departure time for N0)</p>
        </div>
      </div>
    </div>
  );
};
