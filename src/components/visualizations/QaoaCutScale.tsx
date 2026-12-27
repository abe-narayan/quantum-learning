"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { linearScale } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/** The largest cut a triangle has. */
const MAX_CUT = 2;
/* The measured mean, on the whole line and on the magnified end of it. */
const WHOLE = [1.4, 2] as const;
const END = [1.98, 2.002] as const;
const BAND = 14;

/**
 * The mean cut a run has to beat: two worst-case standard errors around random
 * guessing at two shot counts, then the ideal circuit's own band, magnified.
 */
export function QaoaCutScale({
  baseline,
  ideal,
  few,
  many,
}: {
  baseline: number;
  ideal: number;
  few: number;
  many: number;
}) {
  // A cut is 0 or 2, so σ is at most 1 and the worst-case SE is 1/√N.
  const rows = [few, many].map((shots) => ({ shots, half: 2 / Math.sqrt(shots) }));
  const q = ideal / MAX_CUT;
  const idealHalf = 2 * MAX_CUT * Math.sqrt((q * (1 - q)) / many);
  const off = 1.99;

  const draw = ({ width, narrow }: Frame) => {
    const left = narrow ? 14 : 110;
    const right = width - (narrow ? 16 : 24);
    const x = linearScale(WHOLE, [left, right]);
    const zoom = linearScale(END, [left, right]);
    const first = narrow ? 62 : 56;
    const step = narrow ? 52 : 44;
    const axis = first + step + 26;
    const zoomRow = axis + 92;
    const zoomAxis = zoomRow + 26;
    const rule = (key: string, x1: number, y1: number, x2: number, y2: number, dash?: string) => (
      <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={dash} />
    );
    const band = (from: number, to: number, y: number, openLeft: boolean, openRight: boolean) => (
      <>
        <rect x={from} y={y - BAND / 2} width={to - from} height={BAND} fill={COLOR.fill2} />
        <path
          d={`${openLeft ? "" : `M${from} ${y - BAND / 2}v${BAND}`}${openRight ? "" : `M${to} ${y - BAND / 2}v${BAND}`}`}
          stroke={COLOR.ink}
          strokeWidth={STROKE.curve}
          fill="none"
        />
      </>
    );

    return {
      height: zoomAxis + 52,
      content: (
        <>
          {/* The two levels the whole figure is read against. */}
          {rule("base", x(baseline), 24, x(baseline), axis, LEVEL_DASH)}
          {rule("ideal", x(ideal), 24, x(ideal), axis)}
          <Label x={x(baseline)} y={16} anchor="middle">
            {`random: ${baseline}`}
          </Label>
          <Label x={right} y={16} anchor="end">
            {`ideal circuit: ${ideal}`}
          </Label>

          {rows.map(({ shots, half }, i) => {
            const y = first + i * step;
            const low = baseline - half;
            const top = baseline + half;
            const open = low < WHOLE[0];
            // The number of a band that ends near the ideal line goes above it.
            const above = top > 1.8;
            return (
              <g key={shots}>
                <Label x={narrow ? x(baseline) + 8 : 0} y={narrow ? y - 13 : y + 5.5} halo="ground">
                  {`${shots.toLocaleString("en-US")} shots`}
                </Label>
                {band(x(Math.max(low, WHOLE[0])), x(top), y, open, false)}
                <Label
                  x={above ? x(top) : x(top) + 7}
                  y={above ? y - 13 : y + 5.5}
                  anchor={above ? "end" : "start"}
                  halo="ground"
                >
                  {top.toFixed(3)}
                </Label>
              </g>
            );
          })}
          <circle cx={x(1.6)} cy={first} r={4} fill={COLOR.ink} />
          <Label x={x(1.6) + 9} y={first + 5.5}>
            1.6
          </Label>

          {rule("axis", left, axis, right, axis)}
          {(narrow ? [1.4, 1.6, 1.8, 2] : [1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2]).map((t) => (
            <g key={t}>
              {rule("tick", x(t), axis, x(t), axis + TICK_LENGTH)}
              <Label x={x(t)} y={axis + 24} anchor="middle" muted>
                {t.toFixed(1)}
              </Label>
            </g>
          ))}
          <Label x={(left + x(END[0])) / 2} y={axis + 46} anchor="middle" muted>
            measured mean cut
          </Label>

          {/* The stretch that is magnified underneath. */}
          <line x1={x(END[0])} x2={right} y1={axis} y2={axis} stroke={COLOR.ink} strokeWidth={BAND / 2} />
          {band(zoom(ideal - idealHalf), zoom(Math.min(MAX_CUT, ideal + idealHalf)), zoomRow, false, false)}
          {rule("ideal-zoom", zoom(ideal), zoomRow - 9, zoom(ideal), zoomAxis)}
          <Label x={zoom(MAX_CUT)} y={zoomRow - 15} anchor="end" halo="ground">
            {narrow ? "ideal band" : `ideal band, ${many.toLocaleString("en-US")} shots`}
          </Label>
          <circle cx={zoom(off)} cy={zoomRow} r={4} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Label x={zoom(off)} y={zoomRow - 13} anchor="middle">
            {`a run at ${off}`}
          </Label>
          {rule("zoom-axis", left, zoomAxis, right, zoomAxis)}
          {[1.98, 1.99, 2].map((t) => (
            <g key={t}>
              {rule("tick", zoom(t), zoomAxis, zoom(t), zoomAxis + TICK_LENGTH)}
              <Label x={zoom(t)} y={zoomAxis + 24} anchor="middle" muted>
                {t.toFixed(2)}
              </Label>
            </g>
          ))}
          <Label x={(left + right) / 2} y={zoomAxis + 46} anchor="middle" muted>
            1.98 to 2, magnified
          </Label>
        </>
      ),
    };
  };

  const [a, b] = rows.map((r) => (baseline + r.half).toFixed(3));

  return (
    <Figure
      className="not-prose"
      caption={`Each upper band is two worst-case standard errors either side of random guessing, and the number at its right end is the mean a run must beat. The ${few}-shot band runs on past the left edge. Below, the thick end of that line magnified, with the ideal circuit's own band, ${ideal} ± ${idealHalf.toFixed(3)} at ${many.toLocaleString("en-US")} shots, cut off at the largest possible cut, 2.`}
    >
      <FigureCanvas
        label={`Number line of the measured mean cut. Random guessing averages ${baseline} and the ideal circuit ${ideal}. With ${few} shots the two-standard-error band around ${baseline} reaches ${a}, so a mean of 1.6 lies inside it. With ${many} shots it reaches only ${b}. Magnified near 2, the ideal circuit's band is about ${idealHalf.toFixed(3)} either side of ${ideal}, and a mean of ${off} lies well below it.`}
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
