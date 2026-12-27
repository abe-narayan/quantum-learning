"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Label, Tex } from "@/components/figure/marks";
import { greek } from "@/components/figure/plot";
import { linearScale } from "@/components/figure/scale";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/* Infinite well on [−1, 1]; hydrogen u = rR for l = 0 in atomic units. */
export const wellState = (n: number) => (x: number) => Math.sin((n * Math.PI * (x + 1)) / 2);
export const hydrogenStates = [
  (r: number) => 2 * r * Math.exp(-r),
  (r: number) => (r * (1 - r / 2) * Math.exp(-r / 2)) / Math.SQRT2,
  (r: number) => (2 / (3 * Math.sqrt(3))) * r * (1 - (2 * r) / 3 + (2 * r * r) / 27) * Math.exp(-r / 3),
];

const ROW = 76;
const HEAD = 30;
const FOOT = 50;
const R_MAX = 24;

function column(
  left: number,
  width: number,
  top: number,
  title: string,
  domain: readonly [number, number],
  inner: readonly [number, number],
  waves: ((x: number) => number)[],
  symbol: string,
  axis: string,
  ticks: number[],
  walls: number[],
) {
  const x = linearScale(domain, [left + 44, left + width - 8]);
  const bottom = top + HEAD + waves.length * ROW;
  return (
    <g>
      <Label x={left} y={top + 16}>
        {title}
      </Label>
      {waves.map((wave, i) => {
        const zero = top + HEAD + i * ROW + ROW / 2;
        const points = Math.round(x(inner[1]) - x(inner[0])) * 2;
        const values = Array.from({ length: points + 1 }, (_, k) => {
          const at = inner[0] + ((inner[1] - inner[0]) * k) / points;
          return [at, wave(at)] as const;
        });
        /* Each curve is scaled to fill its row. */
        const tallest = Math.max(...values.map(([, v]) => Math.abs(v)));
        const path = values
          .map(([at, v], k) => `${k === 0 ? "M" : "L"}${x(at).toFixed(1)} ${(zero - (v / tallest) * (ROW / 2 - 8)).toFixed(1)}`)
          .join("");
        return (
          <g key={i}>
            <line x1={x(domain[0])} y1={zero} x2={x(domain[1])} y2={zero} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <path d={path} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
            <Tex x={left} y={zero + 6}>{`${symbol}_${i + 1}`}</Tex>
          </g>
        );
      })}
      {walls.map((at) => (
        <ApparatusRect key={at} x={x(at) - (at === inner[0] ? 8 : 0)} y={top + HEAD} width={8} height={bottom - top - HEAD} />
      ))}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} y1={bottom} x2={x(t)} y2={bottom + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Label x={x(t)} y={bottom + 24} anchor="middle" muted>
            {t < 0 ? `−${-t}` : String(t)}
          </Label>
        </g>
      ))}
      <Label x={(x(domain[0]) + x(domain[1])) / 2} y={bottom + 46} anchor="middle" muted>
        {greek(axis)}
      </Label>
    </g>
  );
}

function draw({ width, narrow }: Frame) {
  const gap = 32;
  const panel = narrow ? width : (width - gap) / 2;
  const block = HEAD + 3 * ROW + FOOT;
  return {
    height: narrow ? 2 * block + 20 : block,
    content: (
      <>
        {column(
          0,
          panel,
          0,
          "Infinite well, walls at ±1",
          [-1.25, 1.25],
          [-1, 1],
          [1, 2, 3].map(wellState),
          "ψ",
          "position x",
          [-1, 0, 1],
          [-1, 1],
        )}
        {column(
          narrow ? 0 : panel + gap,
          panel,
          narrow ? block + 20 : 0,
          "Hydrogen, l = 0, u = rR",
          [0, R_MAX],
          [0, R_MAX],
          hydrogenStates,
          "u",
          "distance r, Bohr radii",
          [0, 8, 16, 24],
          [],
        )}
      </>
    ),
  };
}

export function BoundEigenfunctions() {
  return (
    <Figure
      className="not-prose"
      caption="The first three eigenfunctions of each problem, each curve scaled to its own row. The well's vanish at both walls, y(±1) = 0. Hydrogen's u(r) vanish at r = 0 and die away as r grows."
    >
      <FigureCanvas
        label="Left: the infinite well's first three eigenfunctions, one, two and three half waves, all zero at the two walls. Right: the first three hydrogen radial functions u for l equals zero against distance, all zero at the origin and decaying at large distance, with zero, one and two sign changes."
        draw={draw}
      />
    </Figure>
  );
}
