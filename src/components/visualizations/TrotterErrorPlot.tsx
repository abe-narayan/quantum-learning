"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, type Point } from "@/components/figure/marks";
import { greek } from "@/components/figure/plot";
import { linearScale } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

export type TrotterPoint = { n: number; first: number; strang: number };

const X_TICKS = [1, 10, 100];
const Y_TICKS: [number, string][] = [
  [1, "1"],
  [1e-2, "0.01"],
  [1e-4, "10⁻⁴"],
  [1e-6, "10⁻⁶"],
];
const TARGET = 0.01;

/**
 * Error against Trotter step count on two logarithmic axes: the computed errors
 * of the first-order and Strang splittings, their proved bounds, and the step
 * count at which each bound reaches the target. The lesson computes the errors.
 */
export function TrotterErrorPlot({
  points,
  firstBound,
  strangBound,
  caption,
  ariaLabel,
}: {
  points: TrotterPoint[];
  /** The first-order bound is `firstBound / n`. */
  firstBound: number;
  /** The Strang bound is `strangBound / n²`. */
  strangBound: number;
  caption: string;
  ariaLabel: string;
}) {
  const nMax = points[points.length - 1].n;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 340 : 380;
    const left = 48;
    const right = width - 14;
    const top = 34;
    const bottom = height - 52;
    const x = linearScale([0, Math.log10(nMax)], [left, right]);
    const y = linearScale([-6, 0.6], [bottom, top]);
    const at = (n: number, error: number): Point => [x(Math.log10(n)), y(Math.log10(error))];
    const path = (list: Point[]) => `M${list.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L")}`;
    const solid = { fill: "none", stroke: COLOR.ink, strokeWidth: STROKE.curve } as const;
    const thin = { stroke: COLOR.ink, strokeWidth: STROKE.line } as const;
    // Each bound meets the target at the first whole step count below it.
    const steps = [Math.ceil(strangBound ** 0.5 / TARGET ** 0.5), Math.ceil(firstBound / TARGET)];
    const series = [
      { error: (p: TrotterPoint) => p.first, bound: (n: number) => firstBound / n, name: "first order", nameAt: 24 },
      { error: (p: TrotterPoint) => p.strang, bound: (n: number) => strangBound / n ** 2, name: "Strang", nameAt: 32 },
    ];

    return {
      height,
      content: (
        <>
          <line x1={left} x2={left} y1={top} y2={bottom} {...thin} />
          <line x1={left} x2={right} y1={bottom} y2={bottom} {...thin} />
          {Y_TICKS.map(([value, text]) => (
            <g key={text}>
              <line x1={left - TICK_LENGTH} x2={left} y1={y(Math.log10(value))} y2={y(Math.log10(value))} {...thin} />
              <Label x={left - TICK_LENGTH - 4} y={y(Math.log10(value)) + 5.5} anchor="end" muted>
                {greek(text)}
              </Label>
            </g>
          ))}
          {X_TICKS.map((n) => (
            <g key={n}>
              <line x1={x(Math.log10(n))} x2={x(Math.log10(n))} y1={bottom} y2={bottom + TICK_LENGTH} {...thin} />
              <Label x={x(Math.log10(n))} y={bottom + 24} anchor="middle" muted>
                {n}
              </Label>
            </g>
          ))}
          <Label x={0} y={16} muted>
            error (Frobenius norm)
          </Label>
          <Label x={(left + right) / 2} y={bottom + 46} anchor="middle" muted>
            Trotter steps n
          </Label>

          <line x1={left} x2={right} y1={y(-2)} y2={y(-2)} strokeDasharray={LEVEL_DASH} {...thin} />
          {/* Below the line at the left is the one corner no curve crosses. */}
          <Label x={left + 8} y={y(-2) + 20}>
            target 0.01
          </Label>
          {steps.map((n) => {
            const at = x(Math.log10(n));
            const fits = at + 68 < width;
            return (
              <g key={n}>
                <line x1={at} x2={at} y1={y(-2)} y2={bottom} {...thin} />
                <Label x={fits ? at + 5 : at - 5} y={bottom - 8} anchor={fits ? "start" : "end"} halo="ground">
                  n = {n}
                </Label>
              </g>
            );
          })}

          {series.map((s) => (
            <g key={s.name}>
              <path d={path([at(1, s.bound(1)), at(nMax, s.bound(nMax))])} {...solid} strokeWidth={STROKE.outline} strokeDasharray="10 5" />
              <path d={path(points.map((p) => at(p.n, s.error(p))))} {...solid} />
              {points.map((p) => {
                const [cx, cy] = at(p.n, s.error(p));
                return <circle key={p.n} cx={cx} cy={cy} r={3.5} fill={COLOR.ink} />;
              })}
            </g>
          ))}
          {series.map((s) => (
            <Label key={s.name} x={at(s.nameAt, s.bound(s.nameAt))[0] + 4} y={at(s.nameAt, s.bound(s.nameAt))[1] - 8} halo="ground">
              {s.name}
            </Label>
          ))}
        </>
      ),
    };
  };

  return (
    <Figure caption={caption}>
      <FigureCanvas label={ariaLabel} draw={draw} />
    </Figure>
  );
}
