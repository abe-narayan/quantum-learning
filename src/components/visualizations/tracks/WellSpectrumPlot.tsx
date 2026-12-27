"use client";

import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, formatValue, plotFrame, type Plot } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE, TEXT } from "@/components/figure/spec";
import type { WellSpectrum } from "./wellSpectrum";

const E_DOMAIN = [-9, 9] as const;
const E_TICKS = [-8, -4, 0, 4, 8];

type Props = WellSpectrum & { depth: number; halfWidth: number; xMax: number; scatteringEnergy: number };

/* A variable inside a Barlow label, with whatever finishes the formula. */
const math = (variable: string, rest = "") => (
  <tspan style={{ fontFamily: "var(--serif)", fontSize: TEXT.math }}>
    <tspan fontStyle="italic">{variable}</tspan>
    {rest}
  </tspan>
);

const level = (x1: number, x2: number, y: number) => (
  <line x1={x1} x2={x2} y1={y} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
);

export function WellSpectrumPlot({ bound, cumulative, scattering, depth, halfWidth, xMax, scatteringEnergy }: Props) {
  /* The well, its bound states and one continuum state, against position. */
  function states(plot: Plot) {
    const zero = plot.y(0);
    const well = {
      x: plot.x(-halfWidth),
      y: zero,
      width: plot.x(halfWidth) - plot.x(-halfWidth),
      height: plot.y(-depth) - zero,
    };
    return (
      <>
        <rect x={plot.left} y={plot.top} width={plot.right - plot.left} height={zero - plot.top} fill={COLOR.fill} />
        <ApparatusRect {...well} />
        <Axes plot={plot} xName={false} />
        <Label x={(plot.left + plot.right) / 2} y={plot.bottom + 46} anchor="middle" muted>
          position {math("x")}
        </Label>
        {[...bound.map((state) => state.wave), scattering].map((wave, i) => (
          <Curve key={i} plot={plot} data={wave} />
        ))}
        {/* The ink is light in the dark theme and would vanish on the yellow. */}
        <svg {...well} viewBox={`${well.x} ${well.y} ${well.width} ${well.height}`} overflow="hidden">
          {bound.map((state, i) => (
            <path
              key={i}
              d={state.wave.map(([x, e], j) => `${j ? "L" : "M"}${plot.x(x)} ${plot.y(e)}`).join("")}
              fill="none"
              stroke={COLOR.edge}
              strokeWidth={STROKE.curve}
            />
          ))}
        </svg>
        <Label x={plot.left + 8} y={plot.top + 20}>
          continuum, every {math("E", " ≥ 0")}
        </Label>
        <Label x={plot.left + 8} y={plot.y(scatteringEnergy + 1.4)}>
          one state at {math("E", ` = ${scatteringEnergy}`)}
        </Label>
        {bound.map((state, i) => (
          <Label key={i} x={plot.left + 8} y={plot.y(state.energy) - 8} halo="ground">
            {formatValue(state.energy, 2)}
          </Label>
        ))}
      </>
    );
  }

  /* ⟨ψ|E(λ)ψ⟩, sideways: it steps at each bound energy, then rises. */
  function measure(plot: Plot) {
    let total = 0;
    let path = `M${plot.x(0)} ${plot.y(E_DOMAIN[0])}`;
    const jumps = bound.map((state, i) => {
      total += state.weight;
      path += `V${plot.y(state.energy)}H${plot.x(total)}`;
      return (
        <Label key={i} x={plot.x(total) + 8} y={plot.y(state.energy) + 20} halo="ground">
          {`+${state.weight.toFixed(2)}`}
        </Label>
      );
    });
    path += `V${plot.y(0)}` + cumulative.map(([p, e]) => `L${plot.x(p)} ${plot.y(e)}`).join("");
    const [p] = cumulative.findLast(([, e]) => e <= 6) ?? cumulative[0];
    return (
      <>
        <Axes plot={plot} />
        <line x1={plot.x(1)} x2={plot.x(1)} y1={plot.top} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        <path d={path} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
        {jumps}
        <Tex x={plot.x(p) - 10} y={plot.y(6)} anchor="end">
          ⟨ψ|E(λ)ψ⟩
        </Tex>
      </>
    );
  }

  function draw({ width, narrow }: Frame) {
    const x = { name: "position x", domain: [-xMax, xMax] as const, ticks: [-xMax, -halfWidth, 0, halfWidth, xMax] };
    const p = { name: "probability of energy ≤ λ", domain: [0, 1.04] as const, ticks: [0, 0.5, 1] };
    const energy = { name: "energy", domain: E_DOMAIN, ticks: E_TICKS };
    const lambda = { ...energy, name: "λ" };
    const gap = 28;
    const height = narrow ? 370 : 480;
    const second = narrow ? height + 24 : 0;
    const leftWidth = narrow ? width : Math.round((width - gap) * 0.6);
    const left = plotFrame({ width: leftWidth, height, x, y: energy });
    const right = plotFrame({
      width: narrow ? width : width - leftWidth - gap,
      height,
      x: p,
      y: lambda,
      at: narrow ? [0, second] : [leftWidth + gap, 0],
    });
    return {
      height: second + height,
      content: (
        <>
          {/* Each bound energy carries straight across to its step. */}
          {bound.map((state, i) =>
            narrow ? (
              <g key={i}>
                {level(left.left, left.right, left.y(state.energy))}
                {level(right.left, right.right, right.y(state.energy))}
              </g>
            ) : (
              <g key={i}>{level(left.left, right.right, left.y(state.energy))}</g>
            ),
          )}
          {states(left)}
          {measure(right)}
        </>
      ),
    };
  }

  const energies = bound.map((state) => formatValue(state.energy, 2)).join(", ");
  const weights = bound.map((state) => state.weight.toFixed(2)).join(", ");
  return (
    <FigureCanvas
      widths={[350, 600, 900, 1224]}
      draw={draw}
      label={`A square well with bound states at energies ${energies} and a continuum from 0 up. In a second graph, the probability of measuring an energy of at most λ steps up by ${weights} at the three levels and then rises smoothly toward 1.`}
    />
  );
}
