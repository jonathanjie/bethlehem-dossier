import React, { useRef, useState } from "react";
import { GATE_LOG_ROWS } from "../../../shared/puzzleData";
import { sfx } from "../../lib/sfx";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  onPin: (code: string) => void;
}

const HORAE = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export const TrayC: React.FC<Props> = ({ readOnly, solved, guidedMode, onPin }) => {
  const [lampPinned, setLampPinned] = useState(false);
  const [lampPos, setLampPos] = useState<{ x: number; y: number } | null>(null);
  const [crossed, setCrossed] = useState<Record<string, boolean>>({});
  const [markedHora, setMarkedHora] = useState<string | null>(null);
  const [selected, setSelected] = useState("");
  const marginRef = useRef<HTMLDivElement | null>(null);

  const handleLampMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lampPinned || !marginRef.current) return;
    const rect = marginRef.current.getBoundingClientRect();
    setLampPos({
      x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, e.clientY - rect.top))
    });
  };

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
          "We kept watch on the east ridge during the <strong>Middle Watch (Watch 2)</strong>. Exactly{" "}
          <strong>two hours past the start of our watch</strong>, a flash lit the ridge over Zone S. We hurried to the South Gate,
          arriving <strong>one Roman hour later</strong>, and followed the <strong>olive-oil lantern</strong> carrier to the stall
          with <strong>barley straw</strong> and an <strong>unbranded grey donkey</strong>."
        </p>

        {/* Interactive Night-Watch Timeline Strip */}
        <div className="mt-3 rounded border border-amber-900/30 bg-[#EADCC0] p-2">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#5A2D18]">
            <span>Night-Watch Time Strip (tap to mark hour)</span>
            {markedHora && <span className="font-mono text-[#7A1F1F]">Marked: Hora {markedHora}</span>}
          </div>
          <div className="mt-1.5 grid grid-cols-6 gap-1">
            {HORAE.map((h) => {
              const active = markedHora === h;
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => {
                    sfx.play("click");
                    setMarkedHora(active ? null : h);
                  }}
                  className={`rounded py-1 font-mono text-[11px] font-bold transition ${
                    active ? "bg-[#7A1F1F] text-white" : "bg-white/80 text-[#1A1410] hover:bg-amber-200"
                  }`}
                >
                  {h}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Visual Terraced Cave-Stall Map / Grid */}
      <div className="rounded-lg border border-amber-800/40 bg-[#FAF3E3] p-3 text-[#1A1410]">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold text-amber-900">
            Artifact C2 · Bethlehem South Gate &amp; Kataluma Lower Terrace Stalls
          </p>
          <span className="text-[10px] text-stone-600">Tap stall to rule out</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {GATE_LOG_ROWS.map((row) => {
            const isOut = Boolean(crossed[row.id]);
            const isOil = row.lamp.includes("Olive-Oil");
            const isBarley = row.bedding.includes("Barley");
            const isDonkey = row.animal.includes("Grey Donkey");
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => {
                  if (readOnly) return;
                  sfx.play("click");
                  setCrossed((p) => ({ ...p, [row.id]: !p[row.id] }));
                }}
                className={`rounded-lg border p-2.5 text-left text-xs transition ${
                  isOut
                    ? "border-stone-300 bg-stone-200/75 text-stone-500 opacity-60 line-through"
                    : "border-amber-900/30 bg-white shadow-sm hover:border-amber-700"
                }`}
              >
                <div className="flex items-center justify-between border-b border-amber-900/15 pb-1">
                  <span className="font-mono font-black text-[#7A1F1F]">{row.id}</span>
                  <span className="rounded bg-amber-900/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-950">
                    {row.hour}
                  </span>
                </div>
                <div className="mt-1.5 space-y-0.5 text-[11px] text-stone-700">
                  <div>{isOil ? "🪔" : "🕯️"} {row.lamp}</div>
                  <div>{isBarley ? "🌾" : "🌿"} {row.bedding}</div>
                  <div>{isDonkey ? "🫏" : "🐴"} {row.animal}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Touch-Drag Oil-Lamp Warmth Spotlight */}
      <div className="rounded-lg border border-amber-600/40 bg-[#1B140E] p-3 text-amber-100">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            {guidedMode ? "Oil-Lamp Marginalia → Notes for Trays A & D" : "Faint Iron-Gall Ledger Marginalia"}
          </span>
          <button
            type="button"
            onClick={() => {
              sfx.play("click");
              setLampPinned((v) => !v);
            }}
            className="rounded bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-black"
          >
            {lampPinned ? "Dim Lamp" : "Pin Lamp Open"}
          </button>
        </div>

        <div
          ref={marginRef}
          onPointerDown={handleLampMove}
          onPointerMove={handleLampMove}
          onPointerLeave={() => !lampPinned && setLampPos(null)}
          className="relative mt-2 overflow-hidden rounded border border-amber-700/40 bg-[#110C08] p-3 touch-none select-none"
        >
          <div
            className="space-y-2 text-xs text-amber-100 transition-opacity duration-150"
            style={
              lampPinned
                ? { opacity: 1 }
                : lampPos
                ? {
                    WebkitMaskImage: `radial-gradient(circle 85px at ${lampPos.x}px ${lampPos.y}px, rgba(0,0,0,1) 35%, rgba(0,0,0,0.08) 100%)`,
                    maskImage: `radial-gradient(circle 85px at ${lampPos.x}px ${lampPos.y}px, rgba(0,0,0,1) 35%, rgba(0,0,0,0.08) 100%)`
                  }
                : { opacity: 0.08 }
            }
          >
            <p>
              <strong>Overflow Rule{guidedMode ? " (for Tray A)" : ""}:</strong> Upper Inn (Zone N) filled at Sunset; all post-sunset
              Galilean census arrivals were redirected to <strong>Zone S (Lower Terrace)</strong>.
            </p>
            <p>
              <strong>Customs Tare Rule{guidedMode ? " (for Tray D)" : ""}:</strong> Empty Eastern cedar travel-chests weigh{" "}
              <strong>4 minas</strong>, except iron-banded <strong>Gold chests</strong>, which weigh <strong>6 minas</strong> empty.
              Any chest whose Gross − Net exceeds standard weight has a false bottom.
            </p>
          </div>

          {!lampPinned && !lampPos && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-[11px] font-medium text-amber-300/80">
              Drag finger across parchment to sweep oil-lamp warmth (or tap Pin Lamp Open)
            </div>
          )}
        </div>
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
              <option value="">-- Select Cave-Stall --</option>
              {GATE_LOG_ROWS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.id} ({r.hour})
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
