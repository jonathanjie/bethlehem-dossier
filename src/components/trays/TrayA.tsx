import React, { useState } from "react";
import { CENSUS_ROWS } from "../../../shared/puzzleData";
import { sfx } from "../../lib/sfx";

interface Props {
  readOnly: boolean;
  solved: boolean;
  guidedMode: boolean;
  onPin: (code: string) => void;
}

/* ── Roman coin currency abacus ─────────────────────────────────────────
 * 24 denarii sit on a brass rod. Each group of `exchangeRate` coins is one
 * shekel; groups are separated by a gap and underlined by a crimson tally
 * bracket. Coins glide to their new places when the rate changes.
 */
const DENARII_TOTAL = 24;
const ABACUS_WIDTH = 280;
const ABACUS_MARGIN = 12;
const COIN_RADIUS = 3.6;
const GROUP_GAP = 4;
const ROD_Y = 22;

function coinLayout(exchangeRate: number) {
  const groupCount = Math.ceil(DENARII_TOTAL / exchangeRate);
  const usable = ABACUS_WIDTH - ABACUS_MARGIN * 2 - (groupCount - 1) * GROUP_GAP;
  const coinStep = usable / (DENARII_TOTAL - 1);
  const coins = Array.from({ length: DENARII_TOTAL }, (_, i) => {
    const groupIdx = Math.floor(i / exchangeRate);
    return { x: ABACUS_MARGIN + i * coinStep + groupIdx * GROUP_GAP, groupIdx };
  });
  const groups = Array.from({ length: groupCount }, (_, g) => {
    const members = coins.filter((c) => c.groupIdx === g);
    return { from: members[0].x, to: members[members.length - 1].x };
  });
  return { coins, groups };
}

const CoinAbacus: React.FC<{ exchangeRate: number }> = ({ exchangeRate }) => {
  const { coins, groups } = coinLayout(exchangeRate);
  return (
    <svg viewBox={`0 0 ${ABACUS_WIDTH} 46`} className="my-2 h-12 w-full rounded bg-[#0B1628]" aria-hidden="true">
      {/* Brass frame rails and the coin rod */}
      <rect x="2" y="3" width={ABACUS_WIDTH - 4} height="2.5" fill="#E5A024" opacity="0.55" />
      <rect x="2" y="40.5" width={ABACUS_WIDTH - 4} height="2.5" fill="#E5A024" opacity="0.55" />
      <line x1="4" y1={ROD_Y} x2={ABACUS_WIDTH - 4} y2={ROD_Y} stroke="#DFCFAF" strokeOpacity="0.35" strokeWidth="1.2" />

      {/* Crimson tally bracket under each shekel group */}
      {groups.map((g, i) => (
        <path
          key={`${exchangeRate}-${i}`}
          d={`M ${g.from - 2} 31 L ${g.from - 2} 34 L ${g.to + 2} 34 L ${g.to + 2} 31`}
          fill="none"
          stroke="#B8282E"
          strokeWidth="1.4"
          className="panel-reveal"
        />
      ))}

      {coins.map((coin, i) => {
        const isEvenGroup = coin.groupIdx % 2 === 0;
        return (
          <g
            key={i}
            style={{
              transform: `translate(${coin.x}px, ${ROD_Y}px)`,
              transition: "transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1)"
            }}
          >
            <circle r={COIN_RADIUS} fill={isEvenGroup ? "#E5A024" : "#F4E7CE"} stroke="#060D18" strokeWidth="0.8" />
            <circle r={COIN_RADIUS - 1.4} fill="none" stroke="#060D18" strokeOpacity="0.45" strokeWidth="0.5" />
            <rect x="-0.6" y="-1.2" width="1.2" height="2.4" fill="#060D18" opacity="0.55" />
          </g>
        );
      })}
    </svg>
  );
};

/* ── Judean road survey: bearing from the Temple Mount meridian ──────── */
const SURVEY_AZIMUTH_DEG = 195;
const SURVEY_CENTER = 36;

function surveyPoint(radius: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: SURVEY_CENTER + radius * Math.sin(rad), y: SURVEY_CENTER - radius * Math.cos(rad) };
}

const RoadSurveyDiagram: React.FC = () => {
  const cairn = surveyPoint(26, SURVEY_AZIMUTH_DEG);
  const arcStart = surveyPoint(13, 0);
  const arcEnd = surveyPoint(13, SURVEY_AZIMUTH_DEG);
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const deg = i * 15;
    const isCardinal = deg % 90 === 0;
    return { outer: surveyPoint(30, deg), inner: surveyPoint(isCardinal ? 25 : 27.5, deg), isCardinal };
  });
  return (
    <svg viewBox="0 0 72 72" className="h-16 w-16 shrink-0 rounded border-2 border-[#E5A024]/60 bg-[#060D18]" aria-hidden="true">
      <circle cx={SURVEY_CENTER} cy={SURVEY_CENTER} r="30" fill="#0B1628" stroke="#E5A024" strokeOpacity="0.6" strokeWidth="1" />
      {ticks.map((t, i) => (
        <line
          key={i}
          x1={t.inner.x}
          y1={t.inner.y}
          x2={t.outer.x}
          y2={t.outer.y}
          stroke={t.isCardinal ? "#F4E7CE" : "#E5A024"}
          strokeOpacity={t.isCardinal ? 0.8 : 0.45}
          strokeWidth={t.isCardinal ? 1.2 : 0.7}
        />
      ))}
      <text x={SURVEY_CENTER} y="4.5" textAnchor="middle" dominantBaseline="hanging" fill="#F7C65E" fontSize="5.5" fontWeight="bold">
        N
      </text>

      {/* Swept angle from north, clockwise to the bearing (large arc: 195° > 180°) */}
      <path
        d={`M ${arcStart.x} ${arcStart.y} A 13 13 0 1 1 ${arcEnd.x} ${arcEnd.y}`}
        fill="none"
        stroke="#E5A024"
        strokeWidth="1.2"
        strokeDasharray="2 2"
        className="anim-dash"
      />

      {/* Bearing line to the Bethlehem Ridge cairn */}
      <line x1={SURVEY_CENTER} y1={SURVEY_CENTER} x2={cairn.x} y2={cairn.y} stroke="#B8282E" strokeWidth="2.4" strokeLinecap="round" />
      <g transform={`translate(${cairn.x}, ${cairn.y})`}>
        <polygon points="0,-4.5 4,3 -4,3" fill="#E5A024" stroke="#060D18" strokeWidth="0.8" />
        <line x1="-2.4" y1="0.6" x2="2.4" y2="0.6" stroke="#060D18" strokeWidth="0.6" />
      </g>

      {/* Temple Mount meridian origin */}
      <rect x={SURVEY_CENTER - 3} y={SURVEY_CENTER - 3} width="6" height="6" fill="#F4E7CE" stroke="#060D18" strokeWidth="0.8" transform={`rotate(45 ${SURVEY_CENTER} ${SURVEY_CENTER})`} />
    </svg>
  );
};

export const TrayA: React.FC<Props> = ({ readOnly, solved, guidedMode, onPin }) => {
  const [crossed, setCrossed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState("");
  const [exchangeRate, setExchangeRate] = useState<number>(2);

  const toggleCross = (folio: string) => {
    if (readOnly) return;
    sfx.play("click");
    setCrossed((prev) => ({ ...prev, [folio]: !prev[folio] }));
  };

  const convertedShekels = (24 / exchangeRate).toFixed(24 % exchangeRate === 0 ? 0 : 1);

  return (
    <div className="space-y-4">
      <div className="riso-card rounded-lg border-2 border-[#0B1628] bg-[#F4E7CE] p-3 text-[#0B1628]">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-sm font-bold uppercase tracking-wide text-[#B8282E]">
            Artifact A2 · Roman Procurator's Audit Slip
          </h3>
          {guidedMode && (
            <span className="rounded bg-[#0B1628] px-2 py-0.5 font-mono text-[10px] font-bold text-[#E5A024]">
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

        {/* Animated SVG Roman Coin Currency Abacus */}
        <div className="mt-3 rounded border-2 border-[#0B1628]/40 bg-[#DFCFAF] p-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[#0B1628]">
            <span>Roman Coin Currency Abacus</span>
            <span className="whitespace-nowrap font-mono text-[#B8282E]">24 Denarii ÷ {exchangeRate}</span>
          </div>

          <CoinAbacus exchangeRate={exchangeRate} />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={readOnly || exchangeRate <= 1}
                onClick={() => {
                  sfx.play("click");
                  setExchangeRate((r) => Math.max(1, r - 1));
                }}
                className="rounded border border-[#0B1628] bg-[#F4E7CE] px-2.5 py-1 font-mono text-xs font-bold text-[#0B1628] disabled:opacity-40"
              >
                −
              </button>
              <span className="rounded bg-[#0B1628] px-2.5 py-1 font-mono text-xs font-bold text-[#E5A024]">
                1 Shekel = {exchangeRate} Denarii
              </span>
              <button
                type="button"
                disabled={readOnly || exchangeRate >= 12}
                onClick={() => {
                  sfx.play("click");
                  setExchangeRate((r) => Math.min(12, r + 1));
                }}
                className="rounded border border-[#0B1628] bg-[#F4E7CE] px-2.5 py-1 font-mono text-xs font-bold text-[#0B1628] disabled:opacity-40"
              >
                +
              </button>
            </div>
            <div className="rounded border-2 border-[#B8282E] bg-[#0B1628] px-2.5 py-1 font-mono text-xs font-black text-[#F4E7CE]">
              = {convertedShekels} Shekels
            </div>
          </div>
        </div>
      </div>

      <div className="riso-card rounded-lg border-2 border-[#0B1628] bg-[#F4E7CE] p-3 text-[#0B1628]">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#B8282E]">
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
                className={`w-full rounded border-2 p-2 text-left text-xs transition ${
                  isOut
                    ? "border-[#0B1628]/20 bg-[#DFCFAF]/60 text-[#0B1628]/45 line-through"
                    : "border-[#0B1628]/40 bg-white/85 hover:border-[#B8282E]"
                }`}
              >
                <div className="flex justify-between font-bold">
                  <span className="font-mono text-[#B8282E]">{row.folio}</span>
                  <span>{row.head}</span>
                </div>
                <div className="mt-0.5 flex flex-wrap gap-x-2 text-[11px] text-[#0B1628]/80">
                  <span>{row.origin}</span>·<span>{row.trade}</span>·<span>{row.arrears}</span>·<span>{row.zone}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Diegetic Style-D Margin Sketch */}
      <div className="riso-card rounded-lg border-2 border-[#E5A024]/50 bg-[#12213A] p-3 text-[#F4E7CE]">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#E5A024]">
          <span>
            {guidedMode ? "Share Aloud → Donor Note for Tray B (Astrolabe)" : "Surveyor's Scroll Margin Sketch"}
          </span>
          <span className="shrink-0 whitespace-nowrap font-mono text-[10px]">14 BC</span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <RoadSurveyDiagram />
          <p className="text-xs leading-relaxed text-[#F4E7CE]/90">
            <strong>Judean Road Survey:</strong> Measured from Jerusalem Temple Mount Meridian (0° North), the{" "}
            <strong className="text-[#E5A024]">Bethlehem Ridge Cairn</strong> lies at{" "}
            <strong className="text-[#E5A024]">Azimuth 195°</strong> (15° West of Due South).
          </p>
        </div>
      </div>

      {!solved && !readOnly && (
        <div className="riso-card rounded-lg border-2 border-[#E5A024] bg-[#12213A] p-3">
          <label className="block font-mono text-xs font-bold uppercase tracking-wider text-[#E5A024]">
            Pin Verified Census Folio to Herod's Desk
          </label>
          <div className="mt-2 flex gap-2">
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="flex-1 rounded border border-[#E5A024]/50 bg-[#060D18] px-3 py-2 font-mono text-sm text-[#F4E7CE]"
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
