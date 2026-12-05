import React from "react";
import { CARAVAN_CHESTS, TRAY_META } from "../../shared/puzzleData";
import type { RoomState, TrayId } from "../../shared/types";
import { GiftChestIcon, TrayEmblemIcon } from "./art/PhoneAssets";

interface Props {
  state: RoomState;
  open: boolean;
  onClose: () => void;
}

export const DossierLocker: React.FC<Props> = ({ state, open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-end bg-[#060D18]/80 backdrop-blur-sm">
      <div className="max-h-[82vh] overflow-y-auto rounded-t-2xl border-t-2 border-[#E5A024] bg-[#0B1628] p-4 text-xs text-[#F4E7CE] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5A024]/30 pb-2.5">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#E5A024]">
              Persistent Case Archive
            </p>
            <h3 className="font-serif text-base font-bold text-[#F4E7CE]">Dossier Evidence Locker</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#F4E7CE]/30 px-3 py-1.5 font-bold text-[#F4E7CE] hover:bg-[#12213A]"
          >
            Close
          </button>
        </div>

        {/* 4 Pinned Findings */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(["A", "B", "C", "D"] as TrayId[]).map((t) => {
            const pin = state.pinnedFindings[t];
            return (
              <div key={t} className="rounded-lg border border-[#E5A024]/40 bg-[#12213A] p-2.5">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-[#E5A024]">
                  <span className="flex items-center gap-1.5">
                    <TrayEmblemIcon tray={t} className="h-5 w-5 shrink-0" />
                    Tray {t}
                  </span>
                  <span className="text-[#F4E7CE]">{pin?.code ?? TRAY_META[t].expectedCode}</span>
                </div>
                <div className="mt-1 text-[11px] text-[#DFCFAF]">
                  {pin?.label ?? TRAY_META[t].pinnedLabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tray D Caravan Manifest Reference */}
        <div className="mt-4 rounded-lg border-2 border-[#E5A024]/40 bg-[#12213A] p-3">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-sm font-bold text-[#E5A024]">
              Tray D · Caravan Gift Manifest (Recovered)
            </h4>
            <span className="font-mono text-[10px] text-[#DFCFAF]">6 Chests</span>
          </div>
          <div className="mt-2 space-y-1">
            {CARAVAN_CHESTS.map((c) => {
              const tare = c.gross - c.net;
              const compromised = c.seal === "F-13";
              return (
                <div
                  key={c.id}
                  className={`flex items-center gap-2 rounded px-2 py-1 ${
                    compromised ? "border border-[#B8282E] bg-[#7E191E]/35" : "bg-[#060D18]/70"
                  }`}
                >
                  <GiftChestIcon category={c.category} className="h-7 w-7 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate">
                        <span className="font-mono font-bold text-[#E5A024]">{c.id}</span>{" "}
                        <span className="text-[#F4E7CE]">· {c.gift}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-bold text-[#F4E7CE]">[{c.seal}]</span>
                    </div>
                    <div className="font-mono text-[11px]">
                      <span className="text-[#E5A024]">Net {c.net}m</span>{" "}
                      <span className="text-[#DFCFAF]">· Gross {c.gross}m (Tare {tare}m)</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-[#DFCFAF]">
            Note: CHEST-5 carries compromised seal F-13. Add up the Net weights for each gift type yourself.
          </p>
        </div>

        <div className="mt-3 rounded-lg border border-[#E5A024]/30 bg-[#060D18] p-3 text-[11px] text-[#DFCFAF]">
          <p><strong className="text-[#E5A024]">Tray A Folio:</strong> F-47 (Band F-41–F-60) · Bethlehem Ridge 195°</p>
          <p className="mt-1"><strong className="text-[#E5A024]">Tray B Beacon:</strong> B-31 at Azimuth 105° (Quadrature 195° − 90°)</p>
          <p className="mt-1"><strong className="text-[#E5A024]">Tray C Arrival:</strong> CAVE-06 at Hora VIII (Departure time for N0)</p>
        </div>
      </div>
    </div>
  );
};
