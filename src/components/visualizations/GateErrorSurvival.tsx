"use client";

/**
 * (1 − ε)^G, the chance that none of G gates fails when each fails
 * independently with probability ε, against G on a logarithmic axis.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

const RATES = [
  { eps: 1e-2, name: "10^{−2}", at: 0.8 },
  { eps: 1e-3, name: "10^{−3}", at: 0.55 },
  { eps: 1e-4, name: "10^{−4}", at: 0.3 },
];
const DECADES = ["1", "10", "100", "1000", "10^4", "10^5"];

function draw({ width }: Frame) {
  const height = 310;
  const plot = plotFrame({
    width,
    height,
    right: 24,
    x: { name: "number of gates G", domain: [0, 5], ticks: [] },
    y: { name: "chance that no gate fails", format: percentTick, domain: [0, 1], ticks: [0, 0.5, 1] },
  });
  return {
    height,
    content: (
      <>
        <Axes plot={plot} />
        {DECADES.map((name, i) => (
          <g key={name}>
            <line x1={plot.x(i)} x2={plot.x(i)} y1={plot.bottom} y2={plot.bottom + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Tex x={plot.x(i)} y={plot.bottom + 24} anchor="middle" color={COLOR.ink2}>
              {name}
            </Tex>
          </g>
        ))}
        {RATES.map(({ eps, name, at }) => {
          /* The exponent of G at which this curve has fallen to `at`. */
          const there = Math.log10(Math.log(at) / Math.log1p(-eps));
          return (
            <g key={eps}>
              <Curve plot={plot} data={(u) => (1 - eps) ** (10 ** u)} />
              <Tex x={plot.x(there) + 6} y={plot.y(at) - 2} halo="ground">
                {name}
              </Tex>
            </g>
          );
        })}
      </>
    ),
  };
}

export function GateErrorSurvival() {
  return (
    <Figure
      className="not-prose"
      caption="(1 − ε) raised to the power G, with the error rate ε per gate marked on each curve. It treats every gate as failing independently and any failure as ruining the run. Real circuits are kinder to some errors than to others, so read it as a scale, not a prediction."
    >
      <FigureCanvas
        label="Three curves falling from 100% towards 0% as the number of gates grows from 1 to 100000 on a logarithmic axis. With error 0.01 per gate the chance of no failure is near one third at 100 gates; with 0.001, near one third at 1000 gates; with 0.0001, near one third at 10000 gates."
        widths={[350, 720]}
        draw={draw}
      />
    </Figure>
  );
}
