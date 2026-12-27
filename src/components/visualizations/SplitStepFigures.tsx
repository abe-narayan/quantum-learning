"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR } from "@/components/figure/spec";
import { STEP_ERRORS, TALL_WALL_ENERGY } from "./splitStepData";

/* The leading terms the computed points follow, read off the smallest step. */
const last = STEP_ERRORS[STEP_ERRORS.length - 1];
const SLOPE = last.naive / last.dt;
const CURVATURE = last.symmetric / last.dt ** 2;

function drawError({ width, narrow }: Frame) {
  const height = narrow ? 300 : 340;
  const plot = plotFrame({
    width,
    height,
    x: { name: "time step Δt", domain: [0, 0.21], ticks: [0, 0.05, 0.1, 0.15, 0.2] },
    y: { name: "error at time T = 2", domain: [0, 0.16], ticks: [0, 0.05, 0.1, 0.15] },
  });
  const dots = (key: "naive" | "symmetric") =>
    STEP_ERRORS.map((row) => <circle key={row.dt} cx={plot.x(row.dt)} cy={plot.y(row[key])} r={4} fill={COLOR.ink} />);
  return {
    height,
    content: (
      <>
        <Axes plot={plot} />
        <Curve plot={plot} data={(dt) => SLOPE * dt} to={0.2} />
        <Curve plot={plot} data={(dt) => CURVATURE * dt * dt} to={0.2} dashed />
        {dots("naive")}
        {dots("symmetric")}
        <Label x={plot.x(0.1) - 8} y={plot.y(SLOPE * 0.1) - 10} anchor="end" halo="ground">
          simple split
        </Label>
        <Label x={plot.x(0.2)} y={plot.y(CURVATURE * 0.04) - 14} anchor="end" halo="ground">
          symmetric split
        </Label>
      </>
    ),
  };
}

export function SplitStepError() {
  return (
    <Figure
      className="not-prose"
      caption="The error after a fixed time T = 2 for a Gaussian released at x = −2 in a harmonic well with ω = 1. The simple split applies the potential step and then the kinetic step. Dots are computed against a run with a very small step, ignoring an overall phase; the lines are proportional to Δt and to Δt². Halving Δt halves the simple split's error and quarters the symmetric split's."
    >
      <FigureCanvas
        label="Error against time step. The simple split's points lie on a straight line rising to about 0.15 at a step of 0.2. The symmetric split's points lie on a parabola that reaches only 0.01 there."
        widths={[350, 620]}
        draw={drawError}
      />
    </Figure>
  );
}

const TIMES = TALL_WALL_ENERGY.map((v, i) => [i * 0.04, v] as const);

function drawDrift({ width, narrow }: Frame) {
  const top = narrow ? 130 : 140;
  const bottom = narrow ? 260 : 280;
  const x = { name: "time t", domain: [0, 5.2] as const, ticks: [0, 1, 2, 3, 4, 5] };
  const norm = plotFrame({ width, height: top, x, y: { name: "norm", domain: [0, 1.5], ticks: [0, 1] } });
  const energy = plotFrame({
    width,
    height: bottom,
    x,
    /* The room under zero is for the low wall's name, where no curve goes. */
    y: { name: "energy ⟨H⟩, in units of E₁", domain: [-160, 1000], ticks: [0, 500, 1000] },
    at: [0, top + 10],
  });
  /* The two plots have different tick widths, so the narrower one is moved to match. */
  const inset = energy.left - norm.left;
  const aligned = plotFrame({
    width: width - inset,
    height: top,
    x,
    y: { name: "norm", domain: [0, 1.5], ticks: [0, 1] },
    at: [inset, 0],
  });
  return {
    height: top + 10 + bottom,
    content: (
      <>
        <Axes plot={aligned} xName={false} />
        <Curve plot={aligned} data={() => 1} />
        <Label x={aligned.right} y={aligned.y(1) - 10} anchor="end">
          both walls
        </Label>
        <Axes plot={energy} />
        <Curve plot={energy} data={() => 0.998} />
        <Curve plot={energy} data={TIMES} dashed />
        <Label x={energy.x(1.2)} y={energy.y(890)} anchor="middle" halo="ground">
          wall 10⁶
        </Label>
        <Label x={energy.right} y={energy.y(0) + 19} anchor="end">
          wall 200
        </Label>
      </>
    ),
  };
}

export function TallWallDrift() {
  return (
    <Figure
      className="not-prose"
      caption="The ground state of the well of width 10, stepped with Δt = 0.0002 behind two walls. The norm stays at 1 both times. With a wall of height 200 the energy stays at E₁. With a wall of 10⁶ (dashed) it climbs to hundreds of times E₁ and swings. How wrong it gets depends on the wall height and the time step."
    >
      <FigureCanvas
        label="Two plots against time. The norm is a flat line at 1. The energy is flat at E1 for the low wall, and for the tall wall it rises and falls between about 1 and 850 times E1."
        widths={[350, 620, 880]}
        draw={drawDrift}
      />
    </Figure>
  );
}
