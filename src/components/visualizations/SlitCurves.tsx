"use client";

/**
 * Two slits in the far field, slit width a and separation d = 4a. Each path
 * carries ψ_k = 0.5 sinc(θ/8) e^{±iθ/2}, where θ is the relative phase at that
 * point of the screen. One slit alone gives 0.25 sinc², the classical sum
 * 0.5 sinc², and both slits |ψ₁+ψ₂|² = sinc² cos²(θ/2): at the centre these
 * are the numbers of the lesson's table.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Leader } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE, TEXT } from "@/components/figure/spec";

const PI = Math.PI;
const EDGE = 6 * PI;

const envelope = (theta: number) => (theta === 0 ? 1 : Math.sin(theta / 8) / (theta / 8));
const oneSlit = (theta: number) => 0.25 * envelope(theta) ** 2;
const classical = (theta: number) => 2 * oneSlit(theta);
const quantum = (theta: number) => (envelope(theta) * Math.cos(theta / 2)) ** 2;

function draw({ width, narrow }: Frame) {
  const height = narrow ? 320 : 330;
  const plot = plotFrame({
    width,
    height,
    x: { name: "relative phase θ across the screen", domain: [-EDGE, EDGE], ticks: [-4 * PI, -2 * PI, 0, 2 * PI, 4 * PI], unit: PI },
    y: { name: "relative probability", domain: [0, 1.4], ticks: [0, 0.5, 1] },
  });
  const at = (theta: number, value: number) => [Math.round(plot.x(theta) * 100) / 100, Math.round(plot.y(value) * 100) / 100] as const;

  const points = Math.ceil(plot.right - plot.left);
  const green = Array.from({ length: points + 1 }, (_, i) => {
    const theta = -EDGE + (2 * EDGE * i) / points;
    return `${i ? "L" : "M"}${at(theta, classical(theta)).join(" ")}`;
  }).join("");

  /* Each name sits above its curve and points down to it where the fringes are
     dark, at an odd multiple of π. */
  const sum = at(-3 * PI, classical(3 * PI));
  const single = at(5 * PI, oneSlit(5 * PI));
  const top = at(0, 1);

  return {
    height,
    content: (
      <g>
        <Axes plot={plot} />
        <Curve plot={plot} data={oneSlit} dashed />
        <path d={green} fill="none" stroke={COLOR.classical} strokeWidth={STROKE.curve} />
        <Curve plot={plot} data={quantum} />

        <Leader points={[[top[0], at(0, 1.2)[1] + 6], [top[0], top[1] - 3]]} />
        <Label x={top[0]} y={at(0, 1.2)[1]} anchor="middle" halo="ground">
          both slits open
          {!narrow && <tspan style={{ fontFamily: "var(--serif)", fontSize: TEXT.math }}>, |ψ₁ + ψ₂|²</tspan>}
        </Label>

        <Leader points={[[sum[0], at(0, 0.92)[1] + 6], [sum[0], sum[1] - 3]]} />
        <Label x={sum[0]} y={at(0, 0.92)[1]} anchor="middle" halo="ground">
          {narrow ? "P₁ + P₂" : "classical sum, P₁ + P₂"}
        </Label>

        <Leader points={[[single[0], at(0, 0.92)[1] + 6], [single[0], single[1] - 3]]} />
        <Label x={plot.right} y={at(0, 0.92)[1]} anchor="end" halo="ground">
          {narrow ? "one slit" : "one slit alone, P₁ or P₂"}
        </Label>
      </g>
    ),
  };
}

export function SlitCurves() {
  return (
    <Figure
      className="not-prose"
      caption="Relative probability of landing at each point of the screen, far from two slits of width a whose centers are 4a apart, with the central two-slit peak taken as 1. At the center, where the two paths are in step, both slits together give twice the classical sum. Half a turn of phase away they give nothing, although each slit alone would put particles there. The slow fall toward the edges comes from the width of each slit."
    >
      <FigureCanvas
        label="Three curves of relative probability against relative phase, with the central two-slit peak taken as 1. With both slits open the curve swings between fringes that reach 1 at the center and 0 at odd multiples of pi. The classical sum of the two single-slit curves is a smooth hump reaching 0.5, and each single-slit curve alone reaches 0.25."
        draw={draw}
      />
    </Figure>
  );
}
