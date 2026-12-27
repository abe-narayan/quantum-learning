"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Leader, Tex, type Point } from "@/components/figure/marks";
import { Axes, formatValue, plotFrame, type Plot } from "@/components/figure/plot";
import { ARROWHEAD, COLOR, EXTENSION_OPACITY, STROKE } from "@/components/figure/spec";

export type PhaseSpaceEllipseFrame = {
  /** Position coordinate of the state point (x, p) for this frame. */
  x: number;
  /** Momentum coordinate. The frames step p evenly, and the slider reads it. */
  p: number;
};

export type PhaseSpaceBoxFrame = {
  /** Full box width along x. The frames step it evenly, and the slider reads it. */
  deltaX: number;
  /** Full box height along p. Callers pass ħ/(2Δx), the Heisenberg minimum. */
  deltaP: number;
};

/** The drawing on the left, its slider and numbers on the right; stacked when narrow. */
export function PhaseInstrument({ drawing, children }: { drawing: ReactNode; children: ReactNode }) {
  return (
    <Figure panel>
      <div className="@container">
        <div className="grid items-start gap-x-8 gap-y-5 @2xl:grid-cols-[minmax(0,32rem)_minmax(0,1fr)]">
          {drawing}
          <div className="grid gap-5 font-sans @2xl:pt-8">{children}</div>
        </div>
      </div>
    </Figure>
  );
}

/** The vertical axis through x = 0. `Axes` draws the line p = 0 itself. */
export function MomentumAxis({ plot }: { plot: Plot }) {
  const x = plot.x(0);
  return <line x1={x} y1={plot.top} x2={x} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />;
}

/** Where a horizontal dimension line runs: just under the shape, inside the frame. */
export const under = (plot: Plot, bottom: number) => Math.min(plot.bottom - 22, bottom + 18);

/**
 * A dimension named in math, which the kit's `Dimension` cannot set. `at` is
 * where the dimension line runs: a y below a horizontal measure, an x left of a
 * vertical one. `beside` puts the name of a horizontal measure past its right
 * end, for a middle that the momentum axis runs through.
 */
export function Measure({
  from,
  to,
  at,
  name,
  beside = false,
}: {
  from: Point;
  to: Point;
  at: number;
  name: string;
  beside?: boolean;
}) {
  const horizontal = from[1] === to[1];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (length < 0.5) return null;
  const a: Point = horizontal ? [from[0], at] : [at, from[1]];
  const b: Point = horizontal ? [to[0], at] : [at, to[1]];
  const ux = (b[0] - a[0]) / length;
  const uy = (b[1] - a[1]) / length;
  const outside = (p: Point, side: number): Point => [p[0] + side * ux * 2 * ARROWHEAD.length, p[1] + side * uy * 2 * ARROWHEAD.length];
  // Too short for two heads inside: they point in from outside.
  const short = length < 2 * ARROWHEAD.length + 4;
  return (
    <g>
      {[
        [from, a],
        [to, b],
      ].map(([p, q], i) => (
        <line
          key={i}
          x1={p[0]}
          y1={p[1]}
          x2={horizontal ? q[0] : q[0] - 6}
          y2={horizontal ? q[1] + 6 : q[1]}
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
          opacity={EXTENSION_OPACITY}
        />
      ))}
      {short ? (
        <>
          <Arrow from={outside(a, -1)} to={a} width={STROKE.line} />
          <Arrow from={outside(b, 1)} to={b} width={STROKE.line} />
        </>
      ) : (
        <Arrow from={a} to={b} width={STROKE.line} both />
      )}
      <Tex
        x={horizontal ? (beside ? b[0] + (short ? 2 * ARROWHEAD.length + 6 : 8) : (a[0] + b[0]) / 2) : at - 8}
        // Above the middle of a vertical line, where the axis p = 0 crosses.
        y={horizontal ? at + (beside ? 6 : 19) : (a[1] + b[1]) / 2 - 7}
        anchor={horizontal ? (beside ? "start" : "middle") : "end"}
        halo="ground"
      >
        {name}
      </Tex>
    </g>
  );
}

/** "area" and its formula in the top right corner, with a leader into the region. */
export function AreaName({ plot, formula, to }: { plot: Plot; formula: string; to: Point }) {
  const x = plot.right - 2;
  const y = plot.top + 18;
  return (
    <g>
      <Leader points={[[x - 26, y + 28], to]} />
      <Label x={x} y={y} anchor="end" halo="ground">
        area
      </Label>
      <Tex x={x} y={y + 21} anchor="end" halo="ground">
        {formula}
      </Tex>
    </g>
  );
}

/* The label face has only ¹ ² ³, so a "10⁻²⁵" would mix two faces in HTML. */
function raised(text: string): ReactNode {
  return text
    .split(/([⁰¹²³⁴-⁹⁻]+)/)
    .map((part, i) =>
      i % 2 ? <sup key={i}>{Array.from(part, (c) => "−0123456789"["⁻⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)])}</sup> : part,
    );
}

/**
 * A plot of the x, p plane with the same pixels per unit on both axes, so a
 * circle stays a circle. `x` and `p` bound the shape; room is kept left of and
 * below it for dimension lines.
 */
export function equalPlot(
  width: number,
  height: number,
  names: { x: string; p: string },
  x: readonly [number, number],
  p: readonly [number, number],
  /** Kept right of the shape. As much as on the left keeps the axis symmetric. */
  right = 20,
) {
  const room = { left: 56, right, bottom: 46, top: 24 };
  // 70 and 86 are what the tick labels and axis names take out of the box.
  const scale = Math.min(
    (width - 70 - room.left - room.right) / (x[1] - x[0]),
    (height - 86 - room.top - room.bottom) / (p[1] - p[0]),
  );
  const domain = (bounds: readonly [number, number], pixels: number, before: number, after: number) => {
    const spare = pixels - (bounds[1] - bounds[0]) * scale - before - after;
    const low = bounds[0] - (before + spare / 2) / scale;
    return [low, low + pixels / scale] as const;
  };
  const pDomain = domain(p, height - 86, room.bottom, room.top);
  const frame = (xDomain: readonly [number, number]) =>
    plotFrame({ width, height, x: { name: names.x, domain: xDomain }, y: { name: names.p, domain: pDomain } });
  // The left margin depends only on the p ticks, so a first pass measures it.
  const probe = frame(x);
  return frame(domain(x, probe.right - probe.left, room.left, room.right));
}

/** The slider of a set of evenly spaced frames, in the units of its parameter. */
export function ParameterSlider({
  label,
  values,
  index,
  setIndex,
}: {
  label: string;
  values: number[];
  index: number;
  setIndex: (index: number) => void;
}) {
  const min = values[0];
  const max = values[values.length - 1];
  const step = (max - min) / (values.length - 1);
  return (
    <Slider
      label={raised(label)}
      value={values[index]}
      min={min}
      max={max}
      step={step}
      onChange={(v) => setIndex(Math.round((v - min) / step))}
    />
  );
}

/** The values of the current frame, one per row. */
export function Numbers({ items }: { items: [label: ReactNode, value: ReactNode][] }) {
  return (
    <dl className="leading-relaxed tabular-nums">
      {items.map(([label, value], i) => (
        <div key={i} className="flex flex-wrap justify-between gap-x-3">
          <dt className="text-ink-2">{label}</dt>
          <dd className="ml-auto font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type Common = {
  sliderLabel: string;
  ariaLabel: string;
  /** Axis names, with their units. */
  xName: string;
  pName: string;
};

function PhaseSpaceEllipsePanel({
  frames,
  energy,
  mass,
  springK,
  sliderLabel,
  ariaLabel,
  xName,
  pName,
}: Common & { frames: PhaseSpaceEllipseFrame[]; energy: number; mass: number; springK: number }) {
  const [chosen, setIndex] = useState(0);
  const index = Math.min(chosen, frames.length - 1);
  const frame = frames[index];

  // Semi-axes of the contour p²/2m + ½kx² = E.
  const a = Math.sqrt((2 * energy) / springK);
  const b = Math.sqrt(2 * mass * energy);
  const maxX = Math.max(a, ...frames.map((f) => Math.abs(f.x)));
  const maxP = Math.max(b, ...frames.map((f) => Math.abs(f.p)));
  const stateEnergy = frame.p ** 2 / (2 * mass) + 0.5 * springK * frame.x ** 2;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 440 : 500;
    const plot = equalPlot(width, height, { x: xName, p: pName }, [-maxX, maxX], [-maxP, maxP], 56);
    const at = (x: number, p: number): Point => [plot.x(x), plot.y(p)];
    const point = at(frame.x, frame.p);
    // The point's name stands clear of the curve when the point is inside it.
    const edge = plot.x(a * Math.sqrt(Math.max(0, 1 - (frame.p / b) ** 2)));
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <MomentumAxis plot={plot} />
          <ellipse
            cx={plot.x(0)}
            cy={plot.y(0)}
            rx={plot.x(a) - plot.x(0)}
            ry={plot.y(0) - plot.y(b)}
            fill="none"
            stroke={COLOR.ink}
            strokeWidth={STROKE.curve}
          />
          <Measure from={at(0, 0)} to={at(a, 0)} at={under(plot, plot.y(-b))} name={`a = ${formatValue(a, 2)}`} beside />
          <Measure from={at(0, b)} to={at(0, 0)} at={plot.x(-a) - 18} name={`b = ${formatValue(b, 2)}`} />
          <Tex x={plot.x(a) + 9} y={plot.y(-b * 0.45)} halo="ground">
            {`E = ${energy}`}
          </Tex>
          <circle cx={point[0]} cy={point[1]} r={6} fill={COLOR.ink} />
          <Tex x={Math.max(point[0] + 11, edge + 7)} y={point[1] - 8} halo="ground">
            (x, p)
          </Tex>
        </>
      ),
    };
  };

  return (
    <PhaseInstrument drawing={<FigureCanvas label={ariaLabel} draw={draw} widths={[350, 440]} />}>
      <ParameterSlider label={sliderLabel} values={frames.map((f) => f.p)} index={index} setIndex={setIndex} />
      <Numbers
        items={[
          ["Energy of this state", formatValue(stateEnergy, 2)],
          ["Energy on the curve", String(energy)],
        ]}
      />
    </PhaseInstrument>
  );
}

function PhaseSpaceBoxPanel({
  frames,
  sliderLabel,
  ariaLabel,
  xName,
  pName,
  productSuffix = "= ħ/2",
  heightUnit = "",
}: Common & { frames: PhaseSpaceBoxFrame[]; productSuffix?: string; heightUnit?: string }) {
  const [chosen, setIndex] = useState(0);
  const index = Math.min(chosen, frames.length - 1);
  const frame = frames[index];
  const maxDx = Math.max(...frames.map((f) => f.deltaX));
  const maxDp = Math.max(...frames.map((f) => f.deltaP));

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 400 : 440;
    // Position and momentum have different units, so each axis has its own
    // scale. The domains leave room outside the largest box for dimensions.
    const half = { x: (width - 62) / 2, p: (height - 86) / 2 };
    const x = (maxDx / 2) * (half.x / (half.x - 52));
    const p = (maxDp / 2) * (half.p / (half.p - 50));
    const plot = plotFrame({
      width,
      height,
      x: { name: xName, domain: [-x, x] },
      y: { name: pName, domain: [-p, p] },
    });
    const left = plot.x(-frame.deltaX / 2);
    const right = plot.x(frame.deltaX / 2);
    const top = plot.y(frame.deltaP / 2);
    const bottom = plot.y(-frame.deltaP / 2);
    return {
      height,
      content: (
        <>
          <rect x={left} y={top} width={right - left} height={bottom - top} fill={COLOR.fill} />
          <Axes plot={plot} />
          <MomentumAxis plot={plot} />
          <rect x={left} y={top} width={right - left} height={bottom - top} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Measure from={[left, bottom]} to={[right, bottom]} at={under(plot, bottom)} name="Δx" beside />
          <Measure from={[left, top]} to={[left, bottom]} at={left - 18} name="Δp" />
          <AreaName plot={plot} formula="ΔxΔp" to={[plot.x(frame.deltaX * 0.25), plot.y(frame.deltaP * 0.25)]} />
        </>
      ),
    };
  };

  return (
    <PhaseInstrument drawing={<FigureCanvas label={ariaLabel} draw={draw} widths={[350, 512]} />}>
      <ParameterSlider label={sliderLabel} values={frames.map((f) => f.deltaX)} index={index} setIndex={setIndex} />
      <Numbers
        items={[
          [<>Height <span className="font-serif">Δ<i>p</i></span></>, raised(`${formatValue(frame.deltaP, 2)} ${heightUnit}`)],
          [<>Area <span className="font-serif">Δ<i>x</i>Δ<i>p</i></span></>, raised(`${formatValue(frame.deltaX * frame.deltaP, 2)} ${productSuffix}`)],
        ]}
      />
    </PhaseInstrument>
  );
}

/**
 * The x, p plane, in one of two pictures. `ellipse`: the constant-energy curve
 * p²/2m + ½kx² = E and a state point that the slider moves, on the curve only
 * where its energy is E. `box`: a Δx by Δp rectangle whose area the caller
 * holds at the Heisenberg minimum.
 */
export function PhaseSpacePanel(
  props: Common &
    (
      | { mode: "ellipse"; frames: PhaseSpaceEllipseFrame[]; energy: number; mass: number; springK: number }
      | {
          mode: "box";
          frames: PhaseSpaceBoxFrame[];
          /** Printed after the computed area: its unit, if any, and what it equals. */
          productSuffix?: string;
          /** Printed after the computed height, when it has a unit. */
          heightUnit?: string;
        }
    ),
) {
  return props.mode === "ellipse" ? <PhaseSpaceEllipsePanel {...props} /> : <PhaseSpaceBoxPanel {...props} />;
}
