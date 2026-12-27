"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";

const fall = (x: number) => Math.exp(-x);
const rise = (x: number) => Math.exp(x);

/* e^(−x) solves p†ψ = +iψ and e^(x) solves p†ψ = −iψ; an index counts the one
   that is square-integrable on the interval shown. */
const DOMAINS = [
  {
    title: "Whole line",
    x: [-2.5, 2.5] as const,
    ticks: [-2, 0, 2],
    from: -2.5,
    to: 2.5,
    walls: [],
    verdicts: ["not in L²", "not in L²"],
    indices: "(n_+, n_−) = (0, 0)",
    fallAt: [-1.15, 4.2] as const,
    riseAt: [1.1, 4.2] as const,
  },
  {
    title: "Half-line x > 0",
    x: [0, 2.5] as const,
    ticks: [0, 1, 2],
    from: 0,
    to: 2.5,
    walls: [0],
    verdicts: ["in L²", "not in L²"],
    indices: "(n_+, n_−) = (1, 0)",
    fallAt: [1.2, 1] as const,
    riseAt: [1.1, 4.2] as const,
  },
  {
    title: "Interval [0, L]",
    x: [0, 2.5] as const,
    ticks: [0],
    from: 0,
    to: 1.6,
    walls: [0, 1.6],
    verdicts: ["in L²", "in L²"],
    indices: "(n_+, n_−) = (1, 1)",
    fallAt: [1.05, 0.9] as const,
    riseAt: [0.85, 3.2] as const,
  },
];

const PLOT = 200;
const WORDS = 92;

function draw({ width, narrow }: Frame) {
  const gap = 28;
  const panel = narrow ? width : (width - 2 * gap) / 3;
  const block = 24 + PLOT + WORDS;
  return {
    height: narrow ? 3 * block + 24 : block,
    content: (
      <>
        {DOMAINS.map((domain, i) => {
          const left = narrow ? 0 : i * (panel + gap);
          const top = narrow ? i * (block + 12) : 0;
          const plot = plotFrame({
            width: panel,
            height: PLOT,
            at: [left, top + 24],
            x: { name: "x", domain: domain.x, ticks: domain.ticks },
            y: { name: "", domain: [0, 6], ticks: [0, 2, 4, 6] },
          });
          return (
            <g key={domain.title}>
              <Label x={left} y={top + 16}>
                {domain.title}
              </Label>
              <Axes plot={plot} yName={false} />
              <Curve plot={plot} data={fall} from={domain.from} to={domain.to} />
              <Curve plot={plot} data={rise} from={domain.from} to={domain.to} dashed />
              {domain.walls.map((w, k) => (
                <ApparatusRect key={w} x={plot.x(w) - (k === 0 ? 6 : 0)} y={plot.top} width={6} height={plot.bottom - plot.top} />
              ))}
              <Tex x={plot.x(domain.fallAt[0])} y={plot.y(domain.fallAt[1]) - 4} anchor={i === 0 ? "start" : "middle"} halo="ground">
                {"e^{−x}"}
              </Tex>
              <Tex x={plot.x(domain.riseAt[0])} y={plot.y(domain.riseAt[1])} anchor="end" halo="ground">
                {"e^{x}"}
              </Tex>
              {domain.walls.length === 2 && (
                <Tex x={plot.x(domain.to)} y={plot.bottom + 24} anchor="middle">
                  L
                </Tex>
              )}
              {domain.verdicts.map((verdict, k) => (
                <g key={k}>
                  <Tex x={left + 8} y={top + 24 + PLOT + 20 + k * 26}>
                    {k === 0 ? "e^{−x}" : "e^{x}"}
                  </Tex>
                  <Label x={left + 46} y={top + 24 + PLOT + 20 + k * 26}>
                    {verdict}
                  </Label>
                </g>
              ))}
              <Tex x={left + 8} y={top + 24 + PLOT + 20 + 2 * 26}>
                {domain.indices}
              </Tex>
            </g>
          );
        })}
      </>
    ),
  };
}

export function ThreeDomains() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          The two candidate solutions on three domains, with ħ = 1: <i>e</i>
          <sup>
            −<i>x</i>
          </sup>{" "}
          (solid) solves p̂†ψ = iψ and <i>e</i>
          <sup>
            <i>x</i>
          </sup>{" "}
          (dashed) solves p̂†ψ = −iψ. Each deficiency index counts the one that is square-integrable there. Curves leave the
          frame where they grow.
        </>
      }
    >
      <FigureCanvas
        label="Three graphs of e to the minus x and e to the x. On the whole line each blows up at one end, so neither is square-integrable and the deficiency indices are zero and zero. On the half-line x greater than zero only e to the minus x is, giving one and zero. On a finite interval both are, giving one and one."
        draw={draw}
      />
    </Figure>
  );
}
