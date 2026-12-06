import React, { useState } from "react";
import { CARAVAN_CHESTS } from "../../../shared/puzzleData";
import { sfx } from "../../lib/sfx";
import { GiftChestIcon } from "../art/PhoneAssets";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  onPin: (code: string) => void;
}

/* ── 3-tap fracturing wax seal ───────────────────────────────────────────
 * Drawn around (0, 0). Each tap adds a crack and loose shards, and the
 * seal jolts once (the jolt group is re-keyed by stage so it replays).
 */
const SEAL_DRIP =
  "0,-42 10,-36 22,-37 28,-26 38,-18 34,-5 39,8 28,17 24,29 11,28 0,35 -11,28 -24,29 -28,17 -39,8 -34,-5 -38,-18 -28,-26 -22,-37 -10,-36";

function octagon(radius: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const rad = ((i * 45 + 22.5) * Math.PI) / 180;
    return `${(radius * Math.cos(rad)).toFixed(2)},${(radius * Math.sin(rad)).toFixed(2)}`;
  }).join(" ");
}

const SEAL_DISC = octagon(27);
const SEAL_BOSS = octagon(21);
const SEAL_EMBLEM = Array.from({ length: 16 }, (_, i) => {
  const radius = i % 2 === 0 ? 12 : 4.6;
  const rad = ((i * 22.5 - 90) * Math.PI) / 180;
  return `${(radius * Math.cos(rad)).toFixed(2)},${(radius * Math.sin(rad)).toFixed(2)}`;
}).join(" ");

const SEAL_CRACKS = [
  { path: "M -26 -12 L -14 -6 L -10 4 L -2 2 L 0 14 L -6 27", shards: ["-34,22 -28,18 -30,28", "-22,34 -17,29 -15,36"] },
  { path: "M 24 -18 L 12 -8 L 14 2 L 4 6 L 10 16 L 6 27", shards: ["30,24 37,20 35,30", "18,36 23,31 26,38"] }
];

const WaxSeal: React.FC<{ stage: number }> = ({ stage }) => (
  <svg viewBox="-48 -48 96 96" className="h-[88px] w-[88px]" aria-hidden="true">
    <g key={stage} className={stage > 0 ? "anim-jolt" : undefined}>
      <polygon points={SEAL_DRIP} fill="#7E191E" stroke="#0B1628" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={SEAL_DISC} fill="#B8282E" stroke="#0B1628" strokeWidth="1.5" />
      {/* Lit upper-left bevel of the raised rim */}
      <polygon points="-24.9,-10.3 -10.3,-24.9 10.3,-24.9 7.9,-19.4 -7.9,-19.4 -19.4,-7.9" fill="#D4454B" opacity="0.7" />
      <polygon points={SEAL_BOSS} fill="#A3232A" stroke="#7E191E" strokeWidth="1.5" />
      <polygon points={SEAL_EMBLEM} fill="#E5A024" stroke="#0B1628" strokeWidth="0.8" />
      <circle r="2.4" fill="#7E191E" />

      {SEAL_CRACKS.slice(0, stage).map((crack, i) => (
        <g key={i}>
          <path d={crack.path} fill="none" stroke="#060D18" strokeWidth="2.6" strokeLinejoin="miter" strokeLinecap="square" />
          <path d={crack.path} fill="none" stroke="#F4E7CE" strokeOpacity="0.55" strokeWidth="0.6" transform="translate(0.9, -0.9)" />
          {crack.shards.map((pts) => (
            <polygon key={pts} points={pts} fill="#B8282E" stroke="#0B1628" strokeWidth="0.8" />
          ))}
        </g>
      ))}
    </g>
  </svg>
);

/* ── Two-pan brass balance scale ─────────────────────────────────────────
 * The beam rotates about the pivot. The pans do not rotate: each one is
 * translated to the end of the beam so it always hangs plumb.
 */
const PIVOT = { x: 140, y: 46 };
const ARM_LENGTH = 92;
const HANG_DEPTH = 46;
const SPRING_EASE = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const SCALE_MOTION = `transform 420ms ${SPRING_EASE}`;

/** Counterweight steps in minas. Players add and remove weights until the beam levels. */
const COUNTERWEIGHT_STEPS = [-5, -1, 1, 2, 5, 10];

const INDEX_TICKS = [-30, -20, -10, 0, 10, 20, 30].map((deg) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  const outer = 28;
  const inner = deg === 0 ? 21 : 24;
  return { deg, x1: inner * Math.cos(rad), y1: inner * Math.sin(rad), x2: outer * Math.cos(rad), y2: outer * Math.sin(rad) };
});

const PanHanger: React.FC<{ x: number; y: number; children?: React.ReactNode }> = ({ x, y, children }) => (
  <g style={{ transform: `translate(${x}px, ${y}px)`, transition: SCALE_MOTION }}>
    <g stroke="#E5A024" strokeWidth="1.2">
      <line x1="0" y1="0" x2="-22" y2={HANG_DEPTH} />
      <line x1="0" y1="0" x2="22" y2={HANG_DEPTH} />
    </g>
    <circle r="2.6" fill="#060D18" stroke="#F7C65E" strokeWidth="1.2" />
    <path d={`M -26 ${HANG_DEPTH} L 26 ${HANG_DEPTH} L 18 ${HANG_DEPTH + 8} L -18 ${HANG_DEPTH + 8} Z`} fill="#E5A024" stroke="#060D18" strokeWidth="1" />
    <line x1="-26" y1={HANG_DEPTH} x2="26" y2={HANG_DEPTH} stroke="#F7C65E" strokeWidth="1.4" />
    {children}
  </g>
);

const BalanceScale: React.FC<{
  chestLabel: string;
  counterWeight: number;
  beamAngle: number;
  weightBlocks: number;
  isBalanced: boolean;
}> = ({ chestLabel, counterWeight, beamAngle, weightBlocks, isBalanced }) => {
  const rad = (beamAngle * Math.PI) / 180;
  const leftEnd = { x: PIVOT.x - ARM_LENGTH * Math.cos(rad), y: PIVOT.y - ARM_LENGTH * Math.sin(rad) };
  const rightEnd = { x: PIVOT.x + ARM_LENGTH * Math.cos(rad), y: PIVOT.y + ARM_LENGTH * Math.sin(rad) };

  return (
    <svg viewBox="0 0 280 150" className="mx-auto mt-2 h-36 w-full max-w-xs" aria-hidden="true">
      <defs>
        <radialGradient id="scale-balance-glow">
          <stop offset="0%" stopColor="#F7C65E" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#E5A024" stopOpacity="0" />
        </radialGradient>
      </defs>

      {isBalanced && (
        <g transform={`translate(${PIVOT.x}, ${PIVOT.y + 20})`}>
          <g className="anim-lantern">
            <ellipse rx="120" ry="62" fill="url(#scale-balance-glow)" />
          </g>
        </g>
      )}

      {/* Stepped plinth and fluted pillar */}
      <polygon points="84,146 196,146 186,137 94,137" fill="#12213A" stroke="#E5A024" strokeWidth="1.2" />
      <polygon points="98,137 182,137 174,129 106,129" fill="#0B1628" stroke="#E5A024" strokeWidth="1.2" />
      <rect x="134" y={PIVOT.y + 6} width="12" height={129 - PIVOT.y - 6} fill="#E5A024" />
      <rect x="140" y={PIVOT.y + 6} width="6" height={129 - PIVOT.y - 6} fill="#B07A16" />
      <line x1="137.5" y1={PIVOT.y + 12} x2="137.5" y2="124" stroke="#F7C65E" strokeWidth="0.8" />

      {/* Fixed index arc above the pivot */}
      <g transform={`translate(${PIVOT.x}, ${PIVOT.y})`}>
        <path d="M -14 -24.2 A 28 28 0 0 1 14 -24.2" fill="none" stroke="#E5A024" strokeOpacity="0.6" strokeWidth="1" />
        {INDEX_TICKS.map((t) => (
          <line
            key={t.deg}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.deg === 0 ? (isBalanced ? "#F7C65E" : "#B8282E") : "#E5A024"}
            strokeWidth={t.deg === 0 ? 1.8 : 0.9}
          />
        ))}
      </g>

      {/* Beam and pointer needle rotate together about the pivot */}
      <g transform={`translate(${PIVOT.x}, ${PIVOT.y})`}>
        <g style={{ transform: `rotate(${beamAngle}deg)`, transformBox: "view-box", transformOrigin: "0px 0px", transition: SCALE_MOTION }}>
          <polygon
            points={`${-ARM_LENGTH - 3},-1.6 -12,-4.2 12,-4.2 ${ARM_LENGTH + 3},-1.6 ${ARM_LENGTH + 3},1.6 12,4.2 -12,4.2 ${-ARM_LENGTH - 3},1.6`}
            fill="#F4E7CE"
            stroke="#060D18"
            strokeWidth="0.8"
          />
          <line x1="0" y1="0" x2="0" y2="-22" stroke="#F4E7CE" strokeWidth="1.6" />
          <polygon points="0,-26 -2.6,-20 2.6,-20" fill={isBalanced ? "#F7C65E" : "#B8282E"} />
        </g>
      </g>

      {/* Knife-edge fulcrum and pivot cap */}
      <polygon points={`${PIVOT.x},${PIVOT.y - 1} ${PIVOT.x - 8},${PIVOT.y + 10} ${PIVOT.x + 8},${PIVOT.y + 10}`} fill="#E5A024" stroke="#060D18" strokeWidth="1" />
      <circle cx={PIVOT.x} cy={PIVOT.y} r="4.6" fill="#F4E7CE" stroke="#B8282E" strokeWidth="2" />

      {/* Left pan: the chest under inspection */}
      <PanHanger x={leftEnd.x} y={leftEnd.y}>
        <g transform={`translate(0, ${HANG_DEPTH})`}>
          <rect x="-15" y="-21" width="30" height="21" fill="#B8282E" stroke="#060D18" strokeWidth="1" />
          <rect x="-15" y="-21" width="30" height="6" fill="#7E191E" stroke="#060D18" strokeWidth="1" />
          <rect x="-10" y="-21" width="3" height="21" fill="#E5A024" opacity="0.85" />
          <rect x="7" y="-21" width="3" height="21" fill="#E5A024" opacity="0.85" />
          <text y="-4.5" textAnchor="middle" fill="#F4E7CE" fontSize="7" fontWeight="bold" fontFamily="monospace">
            {chestLabel}
          </text>
        </g>
      </PanHanger>

      {/* Right pan: stacked brass counterweight blocks */}
      <PanHanger x={rightEnd.x} y={rightEnd.y}>
        {Array.from({ length: weightBlocks }).map((_, i) => {
          const top = HANG_DEPTH - 5.5 * (i + 1);
          const halfWidth = 13 - i * 1.2;
          return (
            <g key={i}>
              <polygon
                points={`${-halfWidth},${top + 5} ${halfWidth},${top + 5} ${halfWidth - 1.5},${top} ${-halfWidth + 1.5},${top}`}
                fill={i % 2 === 0 ? "#F4E7CE" : "#DFCFAF"}
                stroke="#060D18"
                strokeWidth="0.8"
              />
              <line x1={-halfWidth + 2} y1={top + 1.2} x2={halfWidth - 2} y2={top + 1.2} stroke="#F7C65E" strokeWidth="0.6" />
            </g>
          );
        })}
        <text y={HANG_DEPTH + 20} textAnchor="middle" fill="#F7C65E" fontSize="11" fontWeight="bold" fontFamily="monospace">
          {counterWeight}m
        </text>
      </PanHanger>
    </svg>
  );
};

export const TrayD: React.FC<Props> = ({ readOnly, solved, guidedMode, onPin }) => {
  const [peelStage, setPeelStage] = useState(0);
  const [weighedId, setWeighedId] = useState<string | null>(null);
  const [counterWeight, setCounterWeight] = useState(0);
  const [measuredGross, setMeasuredGross] = useState<Record<string, number>>({});
  const [selectedSeal, setSelectedSeal] = useState("");

  const activeChest = CARAVAN_CHESTS.find((c) => c.id === weighedId) ?? null;

  const selectChest = (id: string) => {
    sfx.play("click");
    setWeighedId(id);
    setCounterWeight(measuredGross[id] ?? 0);
  };

  const applyCounter = (nextWeight: number) => {
    if (!activeChest) return;
    const clamped = Math.max(0, Math.min(40, nextWeight));
    setCounterWeight(clamped);
    if (clamped === activeChest.gross) {
      sfx.play("pin");
      setMeasuredGross((prev) => ({ ...prev, [activeChest.id]: activeChest.gross }));
    } else {
      sfx.play("click");
    }
  };

  const isBalanced = activeChest ? counterWeight === activeChest.gross : false;
  const diff = activeChest ? activeChest.gross - counterWeight : 0;
  const beamAngle = activeChest ? Math.max(-14, Math.min(14, -diff * 1.4)) : 0;
  const weightBlocks = Math.min(6, Math.max(0, Math.ceil(counterWeight / 4)));

  return (
    <div className="space-y-4">
      {/* 3-Tap Fracturing Style-D Crimson Wax Seal */}
      <div className="riso-card rounded-lg border-2 border-[#0B1628] bg-[#F4E7CE] p-3 text-xs text-[#0B1628]">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-sm font-bold text-[#B8282E]">Artifact D2 · Intercepted Palace Memo</h3>
          {guidedMode && (
            <span className="rounded bg-[#0B1628] px-2 py-0.5 font-mono text-[10px] font-bold text-[#E5A024]">
              Needs Tray C (Tare Rule)
            </span>
          )}
        </div>
        {peelStage < 3 ? (
          <div className="mt-2 flex flex-col items-center rounded border-2 border-dashed border-[#B8282E]/50 bg-[#DFCFAF]/60 p-3 text-center">
            <WaxSeal stage={peelStage} />
            <p className="mt-1 text-xs font-bold text-[#7E191E]">
              Sealed with Quartermaster Wax ({peelStage}/3 fractures)
            </p>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => {
                sfx.play("wax");
                setPeelStage((s) => Math.min(3, s + 1));
              }}
              className="mt-2 rounded-full bg-[#B8282E] px-4 py-1.5 text-xs font-bold text-[#F4E7CE] hover:bg-[#9E1F25]"
            >
              Crack Wax Seal
            </button>
          </div>
        ) : (
          <p className="mt-1.5 italic">
            "Agent's Note: Our informant slipped a <strong>2-mina lead tracking plate</strong> into the false bottom of{" "}
            <strong>one non-Gold chest</strong>. Weigh chests on the balance scale against Gate Customs tare weights{" "}
            {guidedMode ? "(ask Tray C)" : ""} and pin its <strong>Escort Seal</strong>."
          </p>
        )}
      </div>

      {/* Caravan Chests + Animated Spring-Physics Brass Balance Scale */}
      <div className="riso-card rounded-lg border-2 border-[#E5A024]/60 bg-[#12213A] p-3">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#E5A024]">
          Artifact D1 · Balance Scale Tare Inspector (Tap chest to weigh)
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {CARAVAN_CHESTS.map((c) => {
            const knownGross = measuredGross[c.id];
            const tare = knownGross !== undefined ? knownGross - c.net : null;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectChest(c.id)}
                className={`rounded border-2 p-2 text-left text-xs transition ${
                  weighedId === c.id
                    ? "border-[#E5A024] bg-[#060D18] text-[#F4E7CE]"
                    : "border-[#F4E7CE]/20 bg-[#0B1628] text-[#DFCFAF]"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <GiftChestIcon category={c.category} className="h-8 w-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between font-mono font-bold">
                      <span>{c.id}</span>
                      <span className="text-[#E5A024]">{c.seal}</span>
                    </div>
                    <div className="truncate text-[11px] text-[#F4E7CE]">{c.gift}</div>
                  </div>
                </div>
                <div className="mt-1.5 space-y-0.5 font-mono text-[10px]">
                  <div>Net: {c.net}m</div>
                  {knownGross !== undefined ? (
                    <div className="font-bold text-[#E5A024]">
                      Gross: {knownGross}m · Tare {tare}m
                    </div>
                  ) : (
                    <div className="text-[#F87171]">Gross: Unweighed</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* SVG Two-Pan Brass Balance Scale */}
        {activeChest && (
          <div className="mt-3 rounded-lg border-2 border-[#E5A024]/50 bg-[#060D18] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-[#E5A024]">
                {activeChest.id} · {activeChest.gift}
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                  isBalanced ? "bg-[#E5A024] text-[#060D18]" : "bg-[#12213A] text-[#F4E7CE]"
                }`}
              >
                {isBalanced
                  ? `BALANCED · Gross ${activeChest.gross}m (Tare ${activeChest.gross - activeChest.net}m)`
                  : diff > 0
                  ? `Left Heavy (Add weights)`
                  : `Right Heavy (Too much counterweight)`}
              </span>
            </div>

            <BalanceScale
              chestLabel={activeChest.id.replace("CHEST-", "C-")}
              counterWeight={counterWeight}
              beamAngle={beamAngle}
              weightBlocks={weightBlocks}
              isBalanced={isBalanced}
            />

            {!readOnly && (
              <div className="mt-1 flex flex-wrap justify-center gap-1.5">
                {COUNTERWEIGHT_STEPS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    disabled={w < 0 && counterWeight === 0}
                    onClick={() => applyCounter(counterWeight + w)}
                    className={`rounded border px-2.5 py-1 font-mono text-xs font-bold hover:border-[#E5A024] disabled:opacity-40 ${
                      w < 0
                        ? "border-[#B8282E]/70 bg-[#0B1628] text-[#DFCFAF]"
                        : "border-[#E5A024]/50 bg-[#12213A] text-[#F4E7CE]"
                    }`}
                  >
                    {w < 0 ? `−${Math.abs(w)}m` : `+${w}m`}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => applyCounter(0)}
                  className="rounded border border-[#F4E7CE]/30 bg-[#0B1628] px-2.5 py-1 text-xs font-bold text-[#DFCFAF]"
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Diegetic Tyrian Silver Coin Tariff Stamp */}
      <div className="riso-card rounded-lg border-2 border-[#E5A024]/50 bg-[#12213A] p-3 text-[#F4E7CE]">
        <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#E5A024]">
          {guidedMode ? "Share Aloud → Donor Note for Tray A (Census)" : "Caravan Moneychanger Tariff Stamp"}
        </div>
        <p className="mt-1 text-xs text-[#DFCFAF]">
          <strong>4 BC Official Exchange Tariff:</strong> <strong className="text-[#F4E7CE]">1 Tyrian Shekel = 4 Roman Denarii</strong>.
        </p>
      </div>

      {!solved && !readOnly && (
        <div className="riso-card rounded-lg border-2 border-[#E5A024] bg-[#12213A] p-3">
          <label className="block font-mono text-xs font-bold uppercase tracking-wider text-[#E5A024]">
            Pin Compromised Chest Escort Seal
          </label>
          <div className="mt-2 flex gap-2">
            <select
              value={selectedSeal}
              onChange={(e) => setSelectedSeal(e.target.value)}
              className="min-w-0 flex-1 rounded border border-[#E5A024]/50 bg-[#060D18] px-3 py-2 font-mono text-sm text-[#F4E7CE]"
            >
              <option value="">-- Select Escort Seal --</option>
              {CARAVAN_CHESTS.map((c) => (
                <option key={c.seal} value={c.seal}>
                  {c.seal} — {c.id} ({c.gift})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedSeal}
              onClick={() => onPin(selectedSeal)}
              className="rounded bg-[#B8282E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F4E7CE] hover:bg-[#9E1F25] disabled:opacity-40"
            >
              Pin
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
