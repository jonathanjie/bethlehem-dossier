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

const DIAL_ACCENTS = [
  "border-[#E5A024] text-[#E5A024]",
  "border-[#F4E7CE] text-[#F4E7CE]",
  "border-[#B8282E] text-[#F7C65E]",
  "border-[#DFCFAF] text-[#DFCFAF]"
];

/** Ring colours, shared by the pinned-finding strip, the drums and the readout tiles. */
const RING_COLORS = ["#E5A024", "#F4E7CE", "#B8282E", "#DFCFAF"];

const ChevronGlyph: React.FC<{ direction: "up" | "down" }> = ({ direction }) => (
  <svg viewBox="0 0 16 10" className="h-2.5 w-4" aria-hidden="true">
    <polygon points={direction === "up" ? "8,1 15,9 1,9" : "1,1 15,1 8,9"} fill="currentColor" />
  </svg>
);

/**
 * Brass tumbler drum. The current digit sits in a gold-framed window, with
 * the next digit above and the previous digit below, as on a real drum.
 * Knurled notches run down both edges; the coloured band names the ring.
 */
const DRUM_NOTCH_ROWS = [12, 20, 28, 45, 53, 61]; // skips the window pointers at y≈36

const TumblerDrum: React.FC<{ value: number; ringColor: string }> = ({ value, ringColor }) => {
  const above = (value + 1) % 10;
  const below = (value + 9) % 10;
  return (
    <svg viewBox="0 0 60 72" className="my-1.5 h-[72px] w-full max-w-[64px]" aria-hidden="true">
      <defs>
        <linearGradient id="tumbler-drum" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#060D18" />
          <stop offset="30%" stopColor="#16284A" />
          <stop offset="50%" stopColor="#1B3156" />
          <stop offset="70%" stopColor="#16284A" />
          <stop offset="100%" stopColor="#060D18" />
        </linearGradient>
      </defs>

      <rect x="8" y="4" width="44" height="64" fill="url(#tumbler-drum)" stroke="#E5A024" strokeWidth="1.2" />
      {/* Ring colour band */}
      <rect x="8" y="4" width="44" height="4" fill={ringColor} />
      <rect x="8" y="64" width="44" height="4" fill={ringColor} />

      {/* Knurled notches on both edges */}
      {DRUM_NOTCH_ROWS.map((y) => (
        <g key={y} fill="#E5A024">
          <polygon points={`8,${y - 2.5} 3,${y} 8,${y + 2.5}`} />
          <polygon points={`52,${y - 2.5} 57,${y} 52,${y + 2.5}`} />
        </g>
      ))}

      <g key={value} className="anim-tumbler" fontFamily="ui-monospace, monospace" fontWeight="900" textAnchor="middle">
        <text x="30" y="19" fontSize="10" fill="#F4E7CE" fillOpacity="0.28">
          {above}
        </text>
        <text x="30" y="44" fontSize="22" fill="#F4E7CE">
          {value}
        </text>
        <text x="30" y="62" fontSize="10" fill="#F4E7CE" fillOpacity="0.28">
          {below}
        </text>
      </g>

      {/* Sight window frame */}
      <rect x="11" y="24" width="38" height="25" fill="none" stroke="#F7C65E" strokeWidth="1.6" />
      <polygon points="11,36.5 6,33 6,40" fill="#B8282E" />
      <polygon points="49,36.5 54,33 54,40" fill="#B8282E" />
    </svg>
  );
};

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
    <div className="riso-card space-y-4 rounded-xl border-2 border-[#B8282E] bg-[#12213A] p-4 text-xs text-[#F4E7CE]">
      <div className="flex items-center justify-between border-b border-[#B8282E]/50 pb-2">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#B8282E]">
            Intercepted Red Seal Annex
          </p>
          <h2 className="font-serif text-lg font-bold text-[#F4E7CE]">Herod's Brass 4-Dial Cipher Box</h2>
        </div>
        <span className="rounded border border-[#E5A024] bg-[#060D18] px-2 py-1 font-mono text-[11px] font-bold text-[#E5A024]">
          Order #9
        </span>
      </div>

      <p className="text-[#DFCFAF]">
        Engraved Rule: <em>"Dial the <strong>final digit</strong> of each verified Act 2 Finding in order (A → B → C → D) to rotate the four brass rings backward."</em>
      </p>

      {/* Pinned findings reference strip */}
      <div className="grid grid-cols-4 gap-1.5">
        {(["A", "B", "C", "D"] as TrayId[]).map((t, i) => (
          <div key={t} className={`rounded border-2 bg-[#060D18] p-1.5 text-center ${DIAL_ACCENTS[i]}`}>
            <div className="font-mono text-[10px] opacity-80">Tray {t}</div>
            <div className="font-mono text-xs font-bold text-[#F4E7CE]">
              {state.pinnedFindings[t]?.code ?? "—"}
            </div>
          </div>
        ))}
      </div>

      {/* 4 Tactile Brass Tumblers */}
      <div className="grid grid-cols-4 gap-2">
        {(["A", "B", "C", "D"] as TrayId[]).map((t, idx) => (
          <div
            key={t}
            className="flex flex-col items-center rounded-lg border-2 border-[#E5A024]/70 bg-[#060D18] p-2"
          >
            <span className="font-mono text-[10px] font-bold uppercase text-[#E5A024]">Ring {t}</span>
            <button
              type="button"
              onClick={() => stepDial(idx, 1)}
              className="mt-1 flex w-full justify-center rounded bg-[#12213A] py-1.5 text-[#F4E7CE] hover:bg-[#E5A024] hover:text-[#060D18]"
              aria-label={`Increase Ring ${t}`}
            >
              <ChevronGlyph direction="up" />
            </button>
            <TumblerDrum value={dials[idx]} ringColor={RING_COLORS[idx]} />
            <button
              type="button"
              onClick={() => stepDial(idx, -1)}
              className="flex w-full justify-center rounded bg-[#12213A] py-1.5 text-[#F4E7CE] hover:bg-[#E5A024] hover:text-[#060D18]"
              aria-label={`Decrease Ring ${t}`}
            >
              <ChevronGlyph direction="down" />
            </button>
          </div>
        ))}
      </div>

      {/* Live Tumbler Decoded Preview */}
      <div className="rounded-lg border-2 border-[#E5A024]/40 bg-[#060D18] p-3">
        <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#E5A024]">
          Mechanical Brass Tumbler Readout
        </div>
        <div className="flex flex-wrap justify-center gap-1">
          {decoded.split("").map((ch, i) => {
            if (ch === " ") {
              return <span key={i} className="w-2.5" />;
            }
            const ringIdx = letterCounter % 4;
            letterCounter += 1;
            return (
              <div
                key={i}
                className="flex w-6 flex-col items-center overflow-hidden rounded border border-[#E5A024]/40 bg-[#12213A] pt-1"
              >
                <span className="font-mono text-sm font-black text-[#F4E7CE]">{ch}</span>
                <span className="mt-1 h-1 w-full" style={{ backgroundColor: RING_COLORS[ringIdx] }} />
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSubmit(decoded)}
        className="w-full rounded-lg bg-[#B8282E] py-3 text-sm font-bold uppercase tracking-wider text-[#F4E7CE] hover:bg-[#9E1F25]"
      >
        Break Red Seal ({decoded})
      </button>
    </div>
  );
};
