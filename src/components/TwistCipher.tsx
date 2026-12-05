import React from "react";
import { TWIST_CIPHER } from "../../shared/puzzleData";
import type { RoomState, TrayId } from "../../shared/types";
import { decodeWithDials } from "../../shared/validation";
import { sfx } from "../lib/sfx";

interface Props {
  state: RoomState;
  onChangeDials: (dials: [number, number, number, number]) => void;
  onSubmit: (phrase: string) => void;
}

const DIAL_COLORS = [
  "border-amber-400 text-amber-300",
  "border-sky-400 text-sky-300",
  "border-emerald-400 text-emerald-300",
  "border-rose-400 text-rose-300"
];

export const TwistCipher: React.FC<Props> = ({ state, onChangeDials, onSubmit }) => {
  const dials = state.cipherDials ?? [0, 0, 0, 0];
  const decoded = decodeWithDials(TWIST_CIPHER.ciphertext, dials);

  const stepDial = (idx: number, delta: number) => {
    sfx.play("click");
    const next: [number, number, number, number] = [...dials] as [number, number, number, number];
    next[idx] = ((next[idx] + delta) % 10 + 10) % 10;
    onChangeDials(next);
  };

  let letterCounter = 0;

  return (
    <div className="space-y-4 rounded-xl border-2 border-red-800/70 bg-[#221111] p-4 text-xs">
      <div className="flex items-center justify-between border-b border-red-900/50 pb-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400">
            Intercepted Red Seal Annex
          </p>
          <h2 className="font-serif text-lg font-bold text-amber-200">Herod's Brass 4-Dial Cipher Box</h2>
        </div>
        <span className="rounded bg-black/50 px-2 py-1 font-mono text-[11px] text-amber-300">
          Order #9
        </span>
      </div>

      <p className="text-stone-300">
        Engraved Rule: <em>"Dial the <strong>final digit</strong> of each verified Act 2 Finding in order (A → B → C → D) to rotate the four brass rings backward."</em>
      </p>

      {/* Pinned findings reference strip */}
      <div className="grid grid-cols-4 gap-1.5">
        {(["A", "B", "C", "D"] as TrayId[]).map((t, i) => (
          <div key={t} className={`rounded border bg-black/40 p-1.5 text-center ${DIAL_COLORS[i]}`}>
            <div className="text-[10px] opacity-80">Tray {t}</div>
            <div className="font-mono text-xs font-bold text-white">
              {state.pinnedFindings[t]?.code ?? "—"}
            </div>
          </div>
        ))}
      </div>

      {/* 4 Tactile Brass Steppers */}
      <div className="grid grid-cols-4 gap-2">
        {(["A", "B", "C", "D"] as TrayId[]).map((t, idx) => (
          <div
            key={t}
            className="flex flex-col items-center rounded-lg border border-amber-500/40 bg-gradient-to-b from-[#2E2115] to-[#17100B] p-2 shadow-inner"
          >
            <span className="text-[10px] font-bold uppercase text-amber-400">Ring {t}</span>
            <button
              type="button"
              onClick={() => stepDial(idx, 1)}
              className="mt-1 w-full rounded bg-amber-950/80 py-1.5 text-sm font-bold text-amber-200 hover:bg-amber-800"
              aria-label={`Increase Ring ${t}`}
            >
              ▲
            </button>
            <div className="my-1.5 font-mono text-2xl font-black text-white">{dials[idx]}</div>
            <button
              type="button"
              onClick={() => stepDial(idx, -1)}
              className="w-full rounded bg-amber-950/80 py-1.5 text-sm font-bold text-amber-200 hover:bg-amber-800"
              aria-label={`Decrease Ring ${t}`}
            >
              ▼
            </button>
          </div>
        ))}
      </div>

      {/* Live Tumbler Decoded Preview */}
      <div className="rounded-lg border border-amber-500/30 bg-black/60 p-3">
        <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-amber-300/80">
          Mechanical Brass Tumbler Readout
        </div>
        <div className="flex flex-wrap justify-center gap-1">
          {decoded.split("").map((ch, i) => {
            if (ch === " ") {
              return <span key={i} className="w-2.5" />;
            }
            const ringIdx = letterCounter % 4;
            letterCounter += 1;
            const ringDotColor = ["bg-amber-400", "bg-sky-400", "bg-emerald-400", "bg-rose-400"][ringIdx];
            return (
              <div
                key={i}
                className="flex w-6 flex-col items-center rounded border border-amber-600/40 bg-[#1B140E] py-1"
              >
                <span className="font-mono text-sm font-black text-amber-100">{ch}</span>
                <span className={`mt-0.5 h-1 w-1 rounded-full ${ringDotColor}`} />
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSubmit(decoded)}
        className="w-full rounded-lg bg-[#7A1F1F] py-3 text-sm font-bold uppercase tracking-wider text-white hover:bg-[#992626]"
      >
        Break Red Seal ({decoded})
      </button>
    </div>
  );
};
