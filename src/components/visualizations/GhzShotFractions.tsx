"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

export type ShotRun = { shots: number; count000: number };

const whole = (v: number) => v.toLocaleString("en-US");

/**
 * The fraction of 000 in one run at each shot count, against the shot count on
 * a log scale, with the line 0.5 and the band 0.5 ± 1/√N.
 */
export function GhzShotFractions({ runs }: { runs: readonly ShotRun[] }) {
  const fractions = runs.map((r) => r.count000 / r.shots);
  const reach = Math.max(0.12, ...fractions.map((v) => Math.abs(v - 0.5) + 0.02));
  const first = Math.log10(runs[0].shots);
  const last = Math.log10(runs[runs.length - 1].shots);

  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 620);
    const height = narrow ? 300 : 340;
    const plot = plotFrame({
      width: w,
      height,
      right: 30,
      x: { name: "shots, N (log scale)", domain: [first, last], ticks: [] },
      y: { name: "fraction of shots that read 000", domain: [0.5 - reach, 0.5 + reach], ticks: [0.4, 0.5, 0.6] },
    });
    const edge = (sign: number) =>
      Array.from({ length: 121 }, (_, i) => {
        const u = first + ((last - first) * i) / 120;
        return `${plot.x(u).toFixed(2)} ${plot.y(0.5 + sign / Math.sqrt(10 ** u)).toFixed(2)}`;
      });
    const band = `M${edge(1).join("L")}L${edge(-1).reverse().join("L")}Z`;
    return {
      height,
      content: (
        <>
          <path d={band} fill={COLOR.fill} />
          <LevelLine x1={plot.left} x2={plot.right} y={plot.y(0.5)} />
          <Axes plot={plot} />
          {[2, 3, 4, 5].map((u) => (
            <g key={u}>
              <line
                x1={plot.x(u)}
                x2={plot.x(u)}
                y1={plot.bottom}
                y2={plot.bottom + TICK_LENGTH}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <Label x={plot.x(u)} y={plot.bottom + 24} anchor="middle" muted>
                {whole(10 ** u)}
              </Label>
            </g>
          ))}
          <Dots plot={plot} points={runs.map((r, i) => [Math.log10(r.shots), fractions[i]])} />
          <Label x={plot.x(2.45)} y={plot.y(0.5 + reach) + 16} halo="ground">
            shaded: 0.5 ± 1/√N
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="One run at each shot count, drawn when the page was built. The band is two standard deviations either side of 0.5, so about 95 runs in 100 land inside it. The fraction for 111 is one minus the fraction for 000."
    >
      <FigureCanvas
        label={`Fraction of shots reading 000 against the number of shots on a log scale, one run each: ${runs.map((r, i) => `${fractions[i].toFixed(3)} at ${r.shots}`).join(", ")}. A shaded band around 0.5 narrows as the shot count grows.`}
        draw={draw}
        widths={[350, 620]}
      />
      <table className="mt-3 w-full max-w-[38.75rem] border-y border-ink font-sans tabular-nums">
        <thead>
          <tr className="border-b border-rule">
            <th scope="col" className="py-1 text-left font-semibold">
              Shots
            </th>
            <th scope="col" className="py-1 pl-3 text-right font-semibold">
              000 count
            </th>
            <th scope="col" className="py-1 pl-3 text-right font-semibold">
              Miss from half
            </th>
            <th scope="col" className="py-1 pl-3 text-right font-semibold">
              Fraction
            </th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r, i) => (
            <tr key={r.shots}>
              <th scope="row" className="py-0.5 text-left font-normal">
                {whole(r.shots)}
              </th>
              <td className="py-0.5 pl-3 text-right">{whole(r.count000)}</td>
              <td className="py-0.5 pl-3 text-right">{whole(Math.abs(r.count000 - r.shots / 2))}</td>
              <td className="py-0.5 pl-3 text-right">{fractions[i].toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Figure>
  );
}
