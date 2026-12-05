import React, { useRef, useState } from "react";
import { ASTROLABE_BEACONS, HEBREW_WATCHES, ZODIAC_HOUSES } from "../../../shared/puzzleData";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  onPin: (code: string) => void;
  onProjectBearing: (deg: number) => void;
}

export const TrayB: React.FC<Props> = ({ readOnly, solved, guidedMode, onPin, onProjectBearing }) => {
  const [rotation, setRotation] = useState<number>(() => {
    const saved = localStorage.getItem("trayB_astrolabe_rot");
    return saved ? Number(saved) : 0;
  });
  const [showBezel, setShowBezel] = useState(false);
  const [selectedBeacon, setSelectedBeacon] = useState("B-31");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragging = useRef(false);

  const updateRotation = (deg: number) => {
    if (readOnly) return;
    const norm = ((Math.round(deg / 15) * 15) % 360 + 360) % 360;
    setRotation(norm);
    localStorage.setItem("trayB_astrolabe_rot", String(norm));
  };

  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (readOnly || !dragging.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angleRad = Math.atan2(e.clientY - cy, e.clientX - cx);
    const angleDeg = (angleRad * 180) / Math.PI + 90;
    updateRotation(angleDeg);
  };

  // Current azimuth of LE-5 (base 120°) and TA-2 (base 30°)
  const le5Az = (120 + rotation) % 360;
  const ta2Az = (30 + rotation) % 360;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-amber-700/50 bg-[#1B1712] p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-serif text-sm font-bold text-amber-300">
            Artifact B1 · Brass Astrolabe (Drag Ring or Tap)
          </h3>
          {guidedMode && (
            <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
              Needs Tray A (195°)
            </span>
          )}
        </div>

        {/* Interactive SVG Brass Astrolabe */}
        <div className="flex flex-col items-center">
          <svg
            ref={svgRef}
            viewBox="0 0 320 320"
            className="h-64 w-64 touch-none select-none"
            onPointerDown={(e) => {
              if (readOnly) return;
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={handlePointer}
            onPointerUp={() => {
              dragging.current = false;
            }}
          >
            {/* Outer Fixed Horizon Ring */}
            <circle cx="160" cy="160" r="150" fill="#14110E" stroke="#C59B47" strokeWidth="2.5" />
            <circle cx="160" cy="160" r="110" fill="#211A13" stroke="#8C6D32" strokeWidth="1.5" />

            {ASTROLABE_BEACONS.map((b) => {
              const rad = ((b.deg - 90) * Math.PI) / 180;
              const tx = 160 + 131 * Math.cos(rad);
              const ty = 160 + 131 * Math.sin(rad);
              const highlight = b.deg === ta2Az || b.deg === le5Az;
              return (
                <g key={b.deg}>
                  <text
                    x={tx}
                    y={ty - 4}
                    textAnchor="middle"
                    fill={highlight ? "#FCD34D" : "#D6CBB9"}
                    fontSize="7.5"
                    fontWeight="bold"
                  >
                    {b.deg}°
                  </text>
                  <text
                    x={tx}
                    y={ty + 6}
                    textAnchor="middle"
                    fill={highlight ? "#F59E0B" : "#9A8B76"}
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {b.code}
                  </text>
                </g>
              );
            })}

            {/* Inner Rotatable Zodiac Ring */}
            <g transform={`rotate(${rotation} 160 160)`}>
              <circle cx="160" cy="160" r="102" fill="#2A2016" stroke="#E2BE72" strokeWidth="2" />
              <circle cx="160" cy="160" r="56" fill="#17120D" stroke="#8C6D32" strokeWidth="1" />
              {ZODIAC_HOUSES.map((z) => {
                const rad = ((z.baseDeg - 90) * Math.PI) / 180;
                const zx = 160 + 79 * Math.cos(rad);
                const zy = 160 + 79 * Math.sin(rad);
                const isKey = z.code === "LE-5" || z.code === "TA-2";
                return (
                  <g key={z.code}>
                    <text
                      x={zx}
                      y={zy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={isKey ? "#FDE68A" : "#C8B89D"}
                      fontSize={isKey ? "9.5" : "8"}
                      fontWeight={isKey ? "bold" : "normal"}
                    >
                      {z.code}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Center Telemetry */}
            <text x="160" y="153" textAnchor="middle" fill="#E2BE72" fontSize="10" fontWeight="bold">
              LE-5 → {le5Az}°
            </text>
            <text x="160" y="169" textAnchor="middle" fill="#93C5FD" fontSize="9.5" fontFamily="monospace">
              TA-2 → {ta2Az}°
            </text>
          </svg>

          {/* Accessible Tap Fallbacks + Project to TV */}
          {!readOnly && (
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <button onClick={() => updateRotation(rotation - 15)} className="rounded border border-amber-700 bg-[#261D15] px-3 py-1.5 text-xs font-bold text-amber-200">−15°</button>
              <button onClick={() => updateRotation(rotation + 15)} className="rounded border border-amber-700 bg-[#261D15] px-3 py-1.5 text-xs font-bold text-amber-200">+15°</button>
              <button
                onClick={() => onProjectBearing(ta2Az)}
                className="rounded bg-amber-600/80 px-3 py-1.5 text-xs font-bold text-black hover:bg-amber-500"
              >
                Project {ta2Az}° to TV
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-amber-800/40 bg-[#F5EBD6] p-3 text-xs text-[#1A1410]">
        <p className="font-serif font-bold text-[#7A1F1F]">Artifacts B2 &amp; B3 · Scroll of the Scepter &amp; Ephemeris</p>
        <p className="mt-1">
          Rotate the Zodiac Ring until <strong>LE-5 (Lion)</strong> aligns with the <strong>true Azimuth of Bethlehem Ridge</strong> from Jerusalem <em>(ask Tray A)</em>.
          Then read the Ridge Beacon at <strong>exact quadrature: 90° counter-clockwise</strong> from LE-5. Check: <strong>TA-2 (Bull)</strong> must sit directly beneath it.
        </p>
        <p className="mt-1.5 text-[11px] italic text-stone-700">
          Emergency Protocol: Our caravan will ONLY trust a courier lighting the verified Ridge Beacon on its aligned bearing.
        </p>
      </div>

      <div className="rounded-lg border border-sky-700/40 bg-sky-950/60 p-3 text-sky-100">
        <button
          type="button"
          onClick={() => setShowBezel(!showBezel)}
          className="flex w-full items-center justify-between text-left text-[11px] font-bold uppercase tracking-wider text-sky-300"
        >
          <span>Share Aloud → Donor Bezel for Tray C (Hebrew Night Watches)</span>
          <span>{showBezel ? "Hide" : "Show"}</span>
        </button>
        {showBezel && (
          <div className="mt-2 space-y-1 text-xs">
            {HEBREW_WATCHES.map((w) => (
              <div key={w.code} className="flex justify-between border-b border-sky-800/50 pb-1">
                <span className="font-bold">{w.label}</span>
                <span className="font-mono">{w.horae} ({w.clock})</span>
              </div>
            ))}
            <p className="pt-1 text-[11px] text-sky-200">Sunset = 18:00 (Hora I). Each Roman Hour = 60 min. Dawn = Hora XII (05:00).</p>
          </div>
        )}
      </div>

      {!solved && !readOnly && (
        <div className="rounded-lg border border-amber-500/40 bg-[#251C16] p-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
            Pin Verified Ridge Beacon Code
          </label>
          <div className="mt-2 flex gap-2">
            <select
              value={selectedBeacon}
              onChange={(e) => setSelectedBeacon(e.target.value)}
              className="flex-1 rounded border border-amber-700 bg-[#140F0C] px-3 py-2 font-mono text-sm text-amber-100"
            >
              {ASTROLABE_BEACONS.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.code} ({b.deg}°)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onPin(selectedBeacon)}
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
