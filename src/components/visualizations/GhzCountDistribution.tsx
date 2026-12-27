"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label } from "@/components/figure/marks";
import { Area, Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

const N = 5000;
const MEAN = N / 2;
const SIGMA = Math.sqrt(N / 4);
const LOW = 2350;
const HIGH = 2650;

/* Binomial(5000, 1/2) by the ratio of neighbouring terms, started at the mean. */
const PMF = (() => {
  /* Summed as logarithms: the running product itself would overflow. */
  let log = 0;
  for (let k = 1; k <= MEAN; k++) log += Math.log((MEAN + k) / (4 * k));
  const peak = Math.exp(log);
  const points: [number, number][] = [[MEAN, peak]];
  let p = peak;
  for (let k = MEAN + 1; k <= HIGH; k++) {
    p *= (N - k + 1) / k;
    points.push([k, p]);
  }
  return [...points.slice(1).map(([k, v]): [number, number] => [N - k, v]).reverse(), ...points];
})();

/**
 * How often each 000 count turns up in 5000 shots of the GHZ circuit, with the
 * 95% window shaded and the count one run actually gave.
 */
export function GhzCountDistribution({ observed }: { observed: number }) {
  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 620);
    const height = narrow ? 300 : 340;
    const plot = plotFrame({
      width: w,
      height,
      right: 24,
      x: { name: "000 count in 5,000 shots", domain: [LOW, HIGH], ticks: [] },
      y: { name: "probability of that count", domain: [0, 0.0148], ticks: [0, 0.004, 0.008, 0.012] },
    });
    const from = MEAN - 2 * SIGMA;
    const to = MEAN + 2 * SIGMA;
    const ticks = narrow ? [2400, 2500, 2600] : [2400, 2450, 2500, 2550, 2600];
    const x = plot.x(Math.min(HIGH, Math.max(LOW, observed)));
    /* Above the bell and clear of the y axis at phone width. */
    const nameX = Math.min(plot.right - 62, Math.max(plot.left + 68, x));
    return {
      height,
      content: (
        <>
          <Area plot={plot} data={PMF} from={from} to={to} strong />
          <Axes plot={plot} />
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={plot.x(t)}
                x2={plot.x(t)}
                y1={plot.bottom}
                y2={plot.bottom + TICK_LENGTH}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <Label x={plot.x(t)} y={plot.bottom + 24} anchor="middle" muted>
                {t.toLocaleString("en-US")}
              </Label>
            </g>
          ))}
          <Curve plot={plot} data={PMF} />
          <line x1={x} x2={x} y1={plot.y(0.0126)} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Label x={nameX} y={plot.y(0.0126) - 6} anchor="middle" halo="ground">
            this run: {observed.toLocaleString("en-US")}
          </Label>
          <Arrow from={[plot.right - 48, plot.y(0.0075)]} to={[plot.right + 20, plot.y(0.0075)]} />
          <Label x={plot.right + 20} y={plot.y(0.0075) - 28} anchor="end" halo="ground">
            4,000 is out here,
          </Label>
          <Label x={plot.right + 20} y={plot.y(0.0075) - 10} anchor="end" halo="ground">
            42σ from 2,500
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="The binomial distribution of the count. The shaded range, 2,500 ± 2σ, holds about 95 runs in 100. The count of 4,000 in Question 4 would sit more than four widths of this axis to the right."
    >
      <FigureCanvas
        label={`Probability of each possible 000 count in 5,000 shots: a narrow bell centred on 2,500, shaded between about 2,429 and 2,571. One run gave ${observed}. A count of 4,000 is far off the axis, 42 standard deviations from the mean.`}
        draw={draw}
        widths={[350, 620]}
      />
    </Figure>
  );
}
