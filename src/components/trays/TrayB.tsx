import React, { useRef, useState } from "react";
import { ASTROLABE_BEACONS, HEBREW_WATCHES, ZODIAC_HOUSES } from "../../../shared/puzzleData";
import { sfx } from "../../lib/sfx";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  rotation: number;
  onRotateAstrolabe: (deg: number) => void;
  onPin: (code: string) => void;
  onProjectBearing: (deg: number) => void;
}

export const TrayB: React.FC<Props> = ({
  readOnly,
  solved,
  guidedMode,
  rotation,
  onRotateAstrolabe,
  onPin,
  onProjectBearing
}) => {
  const [flippedBack, setFlippedBack] = useState(false);
  const [selectedBeacon, setSelectedBeacon] = useState("");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragging = useRef(false);

  const updateRotation = (deg: number) => {
    if (readOnly) return;
    const norm = ((Math.round(deg / 15) * 15) % 360 + 360) % 360;
    if (norm !== rotation) {
      sfx.play("click");
      onRotateAstrolabe(norm);
    }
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

  const le5Az = (120 + rotation) % 360;
  const ta2Az = (30 + rotation) % 360;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-amber-700/50 bg-[#1B1712] p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="font-serif text-sm font-bold text-amber-300">
            {flippedBack ? "Astrolabe Backplate · Night Watches" : "Artifact B1 · Brass Astrolabe"}
          </h3>
          <div className="flex items-center gap-1.5">
            {guidedMode && !flippedBack && (
              <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                Needs Tray A (195°)
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                sfx.play("click");
                setFlippedBack((v) => !v);
              }}
              className="rounded border border-amber-500/50 bg-amber-950/60 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-900/70"
            >
              {flippedBack ? "Flip to Front Star-Ring" : "Flip Astrolabe Over"}
            </button>
          </div>
        </div>

        {!flippedBack ? (
          <div className="flex flex-col items-center">
            <svg
              ref={svgRef}
              viewBox="0 0 320 320"
              className="h-72 w-72 touch-none select-none"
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
              <circle cx="160" cy="160" r="152" fill="#14110E" stroke="#C59B47" strokeWidth="2.5" />
              <circle cx="160" cy="160" r="112" fill="#211A13" stroke="#8C6D32" strokeWidth="1.5" />

              {ASTROLABE_BEACONS.map((b) => {
                const rad = ((b.deg - 90) * Math.PI) / 180;
                const tx = 160 + 132 * Math.cos(rad);
                const ty = 160 + 132 * Math.sin(rad);
                const tickInX = 160 + 112 * Math.cos(rad);
                const tickInY = 160 + 112 * Math.sin(rad);
                const tickOutX = 160 + 117 * Math.cos(rad);
                const tickOutY = 160 + 117 * Math.sin(rad);
                return (
                  <g key={b.deg}>
                    <line x1={tickInX} y1={tickInY} x2={tickOutX} y2={tickOutY} stroke="#8C6D32" strokeWidth="1" />
                    <text
                      x={tx}
                      y={ty - 3}
                      textAnchor="middle"
                      fill="#E6D8C3"
                      fontSize="7.2"
                      fontWeight="bold"
                    >
                      {b.deg}°
                    </text>
                    <text
                      x={tx}
                      y={ty + 6}
                      textAnchor="middle"
                      fill="#B5A184"
                      fontSize="6.8"
                      fontFamily="monospace"
                    >
                      {b.code}
                    </text>
                  </g>
                );
              })}

              {/* Inner Rotatable Zodiac Ring (no pre-highlighted answer houses!) */}
              <g transform={`rotate(${rotation} 160 160)`}>
                <circle cx="160" cy="160" r="103" fill="#2A2016" stroke="#E2BE72" strokeWidth="2" />
                <circle cx="160" cy="160" r="54" fill="#17120D" stroke="#8C6D32" strokeWidth="1" />
                {ZODIAC_HOUSES.map((z) => {
                  const rad = ((z.baseDeg - 90) * Math.PI) / 180;
                  const zx = 160 + 78 * Math.cos(rad);
                  const zy = 160 + 78 * Math.sin(rad);
                  const ptrX = 160 + 99 * Math.cos(rad);
                  const ptrY = 160 + 99 * Math.sin(rad);
                  return (
                    <g key={z.code}>
                      <circle cx={ptrX} cy={ptrY} r="2" fill="#C59B47" />
                      <text
                        x={zx}
                        y={zy - 3}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#EFE2CA"
                        fontSize="8.2"
                        fontWeight="bold"
                      >
                        {z.code}
                      </text>
                      <text
                        x={zx}
                        y={zy + 6}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#A79476"
                        fontSize="6.2"
                      >
                        {z.name}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Clean Brass Hub Sighting Reticle (no answer azimuth spoilers) */}
              <circle cx="160" cy="160" r="36" fill="#140F0B" stroke="#C59B47" strokeWidth="1.5" />
              <text x="160" y="156" textAnchor="middle" fill="#E2BE72" fontSize="8.5" fontWeight="bold" letterSpacing="1">
                RING OFFSET
              </text>
              <text x="160" y="170" textAnchor="middle" fill="#F5EBD6" fontSize="13" fontWeight="bold" fontFamily="monospace">
                {rotation}°
              </text>
            </svg>

            {!readOnly && (
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => updateRotation(rotation - 15)}
                  className="rounded border border-amber-700 bg-[#261D15] px-3 py-1.5 text-xs font-bold text-amber-200"
                >
                  −15° CCW
                </button>
                <button
                  type="button"
                  onClick={() => updateRotation(rotation + 15)}
                  className="rounded border border-amber-700 bg-[#261D15] px-3 py-1.5 text-xs font-bold text-amber-200"
                >
                  +15° CW
                </button>
                <button
                  type="button"
                  onClick={() => onProjectBearing(ta2Az)}
                  className="rounded bg-amber-600/90 px-3 py-1.5 text-xs font-bold text-black hover:bg-amber-500"
                >
                  Pulse Beacon Sighting (LE-5 @ {le5Az}°)
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-amber-600/40 bg-gradient-to-br from-[#2C2115] to-[#140F0B] p-4 text-xs text-amber-100">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Engraved Brass Backplate · Judean Night Watches
            </div>
            <p className="mt-1 text-[11px] text-stone-300">
              {guidedMode
                ? "Share Aloud with Tray C: Convert Hebrew Night Watches into Roman Hours."
                : "Jerusalem Temple Sentry Standard — Conversion Table"}
            </p>
            <div className="mt-3 space-y-2">
              {HEBREW_WATCHES.map((w) => (
                <div key={w.code} className="flex items-center justify-between rounded border border-amber-700/40 bg-black/35 px-3 py-2">
                  <div>
                    <div className="font-bold text-amber-200">{w.label}</div>
                    <div className="text-[10px] text-stone-400">{w.clock}</div>
                  </div>
                  <span className="font-mono text-xs font-bold text-amber-300">{w.horae}</span>
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] text-stone-300">
              Sunset = 18:00 (Hora I). Each Roman Hour = 60 min. Dawn = Hora XII (05:00).
            </p>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-amber-800/40 bg-[#F5EBD6] p-3 text-xs text-[#1A1410]">
        <p className="font-serif font-bold text-[#7A1F1F]">Artifacts B2 &amp; B3 · Scroll of the Scepter &amp; Ephemeris</p>
        <p className="mt-1">
          Rotate the Zodiac Ring until <strong>LE-5 (Lion)</strong> aligns with the <strong>true Azimuth of Bethlehem Ridge</strong> from Jerusalem
          {guidedMode ? <em> (ask Tray A)</em> : ""}. Then read the outer Ridge Beacon at <strong>exact quadrature: 90° counter-clockwise</strong> from LE-5, directly above <strong>TA-2 (Bull)</strong>.
        </p>
        <p className="mt-1.5 text-[11px] italic text-stone-700">
          Emergency Protocol: Our caravan will ONLY trust a courier lighting the verified Ridge Beacon on its aligned bearing.
        </p>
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
              <option value="">-- Select Ridge Beacon --</option>
              {ASTROLABE_BEACONS.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.code} ({b.deg}°)
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedBeacon}
              onClick={() => onPin(selectedBeacon)}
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
