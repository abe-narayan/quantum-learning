"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Leader } from "@/components/figure/marks";
import { linearScale } from "@/components/figure/scale";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/*
 * How far the best point of an n × n grid over θ and φ (both from 0 to 2π, ends
 * included) stays above the ground energy −1 of H = 0.6Z + 0.8X, for the ansatz
 * Rz(φ)Ry(θ)|0⟩: ⟨H⟩ = 0.6 cos θ + 0.8 sin θ cos φ.
 */
function gap(n: number) {
  const angle = (i: number) => (2 * Math.PI * i) / (n - 1);
  // For a fixed θ the best φ is the one with the largest or smallest cosine.
  const cosines = Array.from({ length: n }, (_, j) => Math.cos(angle(j)));
  const [low, high] = [Math.min(...cosines), Math.max(...cosines)];
  let best = Infinity;
  for (let i = 0; i < n; i++) {
    const s = 0.8 * Math.sin(angle(i));
    best = Math.min(best, 0.6 * Math.cos(angle(i)) + s * (s > 0 ? low : high));
  }
  return 1 + best;
}

const FIRST = 5;
const LAST = 225;
const SIZES = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);
const LOGS = SIZES.map((n) => Math.log10(gap(n)));
/* Each grid holds every point of the one before. */
const NESTED = [15, 29, 57, 113, 225];

const TICKS = [
  [-1, "10%"],
  [-3, "0.1%"],
  [-5, "0.001%"],
  [-7, "0.00001%"],
] as const;

function draw({ width, narrow }: Frame) {
  const height = narrow ? 300 : 320;
  const left = 82;
  const right = width - 16;
  const top = 34;
  const bottom = height - 52;
  const x = linearScale([FIRST, LAST], [left, right]);
  const y = linearScale([-8, 0], [bottom, top]);
  const px = (v: number) => Math.round(v * 100) / 100;
  const nested = NESTED.map((n) => [px(x(n)), px(y(LOGS[n - FIRST]))] as const);
  const rule = (x1: number, y1: number, x2: number, y2: number) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={STROKE.line} />
  );
  const noteY = y(-6.6);
  return {
    height,
    content: (
      <>
        <Label x={0} y={16} muted>
          gap above −1
        </Label>
        {rule(left, top, left, bottom)}
        {rule(left, bottom, right, bottom)}
        {TICKS.map(([at, text]) => (
          <g key={at}>
            {rule(left - TICK_LENGTH, y(at), left, y(at))}
            <Label x={left - TICK_LENGTH - 4} y={px(y(at) + 5.5)} anchor="end" muted>
              {text}
            </Label>
          </g>
        ))}
        {[FIRST, 57, 113, 169, LAST].map((n) => (
          <g key={n}>
            {rule(x(n), bottom, x(n), bottom + TICK_LENGTH)}
            <Label x={px(Math.min(x(n), width - 14))} y={bottom + 24} anchor="middle" muted>
              {n}
            </Label>
          </g>
        ))}
        <Label x={(left + right) / 2} y={bottom + 46} anchor="middle" muted>
          grid points per angle
        </Label>
        <g fill={COLOR.ink}>
          {SIZES.map((n, i) => (
            <circle key={n} cx={px(x(n))} cy={px(y(LOGS[i]))} r={narrow ? 1.5 : 2} opacity={0.55} />
          ))}
        </g>
        <polyline points={nested.join(" ")} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        {nested.map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r={5} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        ))}
        <Leader
          points={[
            [nested[1][0], nested[1][1] + 7],
            [nested[1][0], noteY - 5],
            [nested[1][0] + 10, noteY - 5],
          ]}
        />
        <Label x={nested[1][0] + 14} y={noteY} halo="ground">
          15, 29, 57, 113, 225
        </Label>
      </>
    ),
  };
}

export function GridResidualGap() {
  return (
    <Figure
      className="not-prose"
      caption="The lowest ⟨H⟩ on an n × n grid minus the true minimum of −1, for every n from 5 to 225, on a logarithmic scale. The joined rings are five grids that each contain the one before: the first three give the same gap."
    >
      <FigureCanvas
        label="Scatter of the grid search's residual gap against the number of grid points per angle. The dots jump up and down between about 10 percent and below a millionth of a percent, with no smooth trend. The nested grids of 15, 29 and 57 points all leave a gap of 0.044 percent, 113 points leaves 0.035 percent, and 225 points leaves 0.00014 percent."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
