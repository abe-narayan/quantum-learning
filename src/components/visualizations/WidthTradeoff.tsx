"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Area, Axes, Curve, plotFrame } from "@/components/figure/plot";

/* The lesson's packet, ψ ∝ exp(−x²/4σ²), in both bases. */
const position = (s: number) => (x: number) => Math.exp((-x * x) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const momentum = (s: number) => (k: number) => s * Math.sqrt(2 / Math.PI) * Math.exp(-2 * s * s * k * k);

const WIDTHS = [0.5, 2];

function draw({ width, narrow }: Frame) {
  const gap = narrow ? 12 : 40;
  const column = (width - gap) / 2;
  const panel = narrow ? 168 : 196;
  const titles = 26;
  const height = WIDTHS.length * (panel + titles);
  return {
    height,
    content: (
      <>
        {WIDTHS.map((s, row) => {
          const top = row * (panel + titles);
          const panels = [
            {
              data: position(s),
              spread: s,
              title: `Δx = ${s}`,
              x: { name: "position x", domain: [-6, 6] as const, ticks: [-4, 0, 4] },
              y: { name: "|ψ(x)|²", domain: [0, 0.9] as const, ticks: [0, 0.4, 0.8] },
            },
            {
              data: momentum(s),
              spread: 1 / (2 * s),
              title: `Δk = ${1 / (2 * s)}`,
              x: { name: "wavenumber k", domain: [-3, 3] as const, ticks: [-2, 0, 2] },
              y: { name: "|φ(k)|²", domain: [0, 1.8] as const, ticks: [0, 0.8, 1.6] },
            },
          ];
          return panels.map((p, i) => {
            const plot = plotFrame({ width: column, height: panel, x: p.x, y: p.y, at: [i * (column + gap), top + titles], right: 8 });
            return (
              <g key={p.title}>
                <Label x={plot.right} y={top + titles + 16} anchor="end">
                  {p.title}
                </Label>
                <Area plot={plot} data={p.data} />
                <Area plot={plot} data={p.data} from={-p.spread} to={p.spread} strong />
                <Axes plot={plot} />
                <Curve plot={plot} data={p.data} />
              </g>
            );
          });
        })}
      </>
    ),
  };
}

export function WidthTradeoff() {
  return (
    <Figure
      className="not-prose"
      caption="One Gaussian packet seen in position (left) and in wavenumber (right), for two widths. The darker band spans one spread on each side of zero, Δx = σ and Δk = 1/(2σ). Every panel encloses an area of 1, and each column keeps the same axes."
    >
      <FigureCanvas
        label="Four bell curves in two rows. In the top row the position curve is narrow and tall and the wavenumber curve is wide and low. In the bottom row it is the other way round."
        widths={[350, 620, 880]}
        draw={draw}
      />
    </Figure>
  );
}
