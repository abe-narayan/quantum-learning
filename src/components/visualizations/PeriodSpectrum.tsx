"use client";

/**
 * The probability of every outcome of the counting register, as computed by the
 * lesson. Zero outcomes keep a small dot, so none of them is left out. With
 * several bases the reader picks one; `fractions` writes x/2^t over each peak.
 */
import { useState, type ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR } from "@/components/figure/spec";
import { BaseChoice } from "./BaseChoice";

export type OutcomeSet = {
  a: number;
  /** The order of a mod N. */
  r: number;
  /** One probability for each outcome x, from 0 up. */
  p: readonly number[];
};

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const fraction = (x: number, of: number) => (x === 0 ? "0" : `${x / gcd(x, of)}/${of / gcd(x, of)}`);

export function PeriodSpectrum({
  sets,
  initial = sets[0].a,
  fractions = false,
  caption,
}: {
  sets: readonly OutcomeSet[];
  initial?: number;
  fractions?: boolean;
  caption: ReactNode;
}) {
  const [a, setA] = useState(initial);
  const set = sets.find((s) => s.a === a) ?? sets[0];
  const count = set.p.length;
  const peaks = set.p.flatMap((p, x) => (p > 1e-9 ? [x] : []));
  const choose = sets.length > 1;

  const draw = ({ width, narrow }: Frame) => {
    const height = 268;
    const quarter = count / 4;
    const plot = plotFrame({
      width,
      height,
      x: { name: "measured outcome x", domain: [-1, count], ticks: [0, quarter, 2 * quarter, 3 * quarter, count - 1] },
      y: { name: "probability", format: percentTick, domain: [0, 0.62], ticks: [0, 0.25, 0.5] },
    });
    const pitch = plot.x(1) - plot.x(0);
    const bar = Math.max(3, pitch - 3);
    const base = plot.y(0);
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          {set.p.map((p, x) =>
            p > 1e-9 ? (
              <rect key={x} x={plot.x(x) - bar / 2} y={plot.y(p)} width={bar} height={base - plot.y(p)} fill={COLOR.ink} />
            ) : (
              <circle key={x} cx={plot.x(x)} cy={base} r={narrow ? 1.3 : 2} fill={COLOR.ink} />
            ),
          )}
          {peaks.map((x) => (
            <Label key={x} x={Math.max(plot.x(x), plot.left + (fractions && !narrow ? 44 : 24))} y={plot.y(set.p[x]) - 9} anchor="middle">
              {fractions ? `${narrow ? "" : `x/${count} = `}${fraction(x, count)}` : `${Math.round(100 * set.p[x])}%`}
            </Label>
          ))}
        </>
      ),
    };
  };

  const label = `Probability of each of the ${count} outcomes for base ${set.a}: ${Math.round(100 * set.p[peaks[0]])}% at x = ${peaks.join(", ")}, and zero at the other ${count - peaks.length}.`;

  return (
    <Figure panel={choose} className="not-prose" caption={caption}>
      <div className="@container">
        <FigureCanvas label={label} draw={draw} />
        {choose && (
          <>
            <BaseChoice bases={sets.map((s) => s.a)} value={set.a} onChange={setA} />
            <p className="mt-2 font-sans" role="status">
              Order r = {set.r}: {peaks.length} peaks, {count / set.r} apart.
            </p>
          </>
        )}
      </div>
    </Figure>
  );
}
