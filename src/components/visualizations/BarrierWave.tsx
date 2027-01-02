"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts, Slider } from "@/components/figure/controls";
import { Dimension, Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame, StepPath } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* A stationary state on a rectangular barrier from x = 0 to x = a, in natural
   units (ħ = m = 1). */
const E = 2;
const V0 = 3;
const K = Math.sqrt(2 * E);
const KAPPA = Math.sqrt(2 * (V0 - E));
const FROM = -6;
const TO = 7;
const GAP = 26;

type C = readonly [re: number, im: number];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const scale = (a: C, s: number): C => [a[0] * s, a[1] * s];
const inverse = (a: C): C => scale([a[0], -a[1]], 1 / (a[0] * a[0] + a[1] * a[1]));
const phase = (angle: number): C => [Math.cos(angle), Math.sin(angle)];

/*
 * ψ = e^{ikx} + r e^{−ikx} before the barrier, A e^{κx} + B e^{−κx} inside and
 * t e^{ik(x−a)} after it. ψ and ψ′ are matched at both edges, and the whole
 * state is turned so that ψ(0) is real.
 */
function solve(a: number) {
  const growing = scale([1, K / KAPPA], Math.exp(-KAPPA * a) / 2);
  const decaying = scale([1, -K / KAPPA], Math.exp(KAPPA * a) / 2);
  const incident = add(mul(growing, [1, -KAPPA / K]), mul(decaying, [1, KAPPA / K]));
  const t = mul([2, 0], inverse(incident));
  const A = mul(t, growing);
  const B = mul(t, decaying);
  const atEntry = add(A, B);
  const r = add(atEntry, [-1, 0]);
  const turn = phase(-Math.atan2(atEntry[1], atEntry[0]));
  const wave = (x: number): number => {
    const psi =
      x < 0
        ? add(phase(K * x), mul(r, phase(-K * x)))
        : x <= a
          ? add(scale(A, Math.exp(KAPPA * x)), scale(B, Math.exp(-KAPPA * x)))
          : mul(t, phase(K * (x - a)));
    return mul(turn, psi)[0];
  };
  return { wave, T: t[0] * t[0] + t[1] * t[1] };
}

const percentish = (value: number) => (value < 0.01 ? value.toFixed(4) : value.toFixed(3));

function draw({ width, narrow }: Frame, a: number) {
  const top = narrow ? 210 : 240;
  const under = narrow ? 172 : 188;
  const x = { name: "position x, natural units", domain: [FROM, TO] as const, ticks: [-6, -4, -2, 0, 2, 4, 6] };
  const upper = plotFrame({ width, height: top + 40, x, y: { name: "Re ψ", domain: [-2.3, 2.3], ticks: [-2, 0, 2] } });
  const panel = (indent: number) =>
    plotFrame({
      width: width - indent,
      height: under,
      // Clear of the tick labels of the panel above.
      at: [indent, top + GAP],
      x,
      y: { name: "energy", domain: [0, 4.2], ticks: [0, 2, 3] },
    });
  /* The two panels share one horizontal axis, so they need one left edge. */
  const potential = panel(upper.left - panel(0).left);
  const { wave } = solve(a);
  const px = upper.x;

  return {
    height: top + GAP + under,
    content: (
      <>
        {/* The barrier region, carried up through the wave. */}
        <rect x={px(0)} y={upper.top} width={px(a) - px(0)} height={upper.bottom - upper.top} fill={COLOR.fill} />
        <Axes plot={upper} xName={false} />
        <Curve plot={upper} data={wave} />
        <StepPath plot={potential} edges={[FROM, 0, a, TO]} values={[0, V0, 0]} apparatus />
        <Axes plot={potential} />
        <line
          x1={potential.left}
          y1={potential.y(E)}
          x2={potential.right}
          y2={potential.y(E)}
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
          strokeDasharray={LEVEL_DASH}
        />
        <Tex x={potential.right} y={potential.y(E) - 8} anchor="end">
          E = 2
        </Tex>
        <Tex x={potential.x(a) + 8} y={potential.y(V0) + 6}>
          V_0 = 3
        </Tex>
        <Dimension from={[potential.x(0), potential.y(V0)]} to={[potential.x(a), potential.y(V0)]} offset={-16} value={`a = ${a.toFixed(2)}`} />
        {!narrow && (
          <>
            <Label x={px(-3)} y={upper.top + 4} anchor="middle" halo="ground">
              incident and reflected
            </Label>
            <Label x={px((a + TO) / 2)} y={upper.top + 4} anchor="middle" halo="ground">
              transmitted
            </Label>
          </>
        )}
      </>
    ),
  };
}

/**
 * One energy eigenstate across a barrier, with the width in the reader's hands:
 * the ripple past the barrier shrinks exponentially as the barrier widens.
 */
export function BarrierWave() {
  const [a, setA] = useState(2);
  const { T } = solve(a);
  const estimate = Math.exp(-2 * KAPPA * a);

  return (
    <Figure
      panel
      className="not-prose"
      caption="A stationary state with E = 2 on a barrier of height V₀ = 3, in natural units (ħ = m = 1). The real part of ψ is drawn at one instant, for an incident wave of amplitude 1. Ahead of the barrier the reflected wave adds to the incident one, which is why the swing there reaches about 2 once the barrier is wide enough to reflect most of it."
    >
      <FigureCanvas
        label={`Above, the real part of the wavefunction: a large wave ahead of the barrier, a smooth fall inside it, and a wave of the same wavelength but smaller size beyond. Below, the barrier of height 3 and width ${a.toFixed(2)}, with the energy 2 as a dashed line. The transmission probability is ${percentish(T)}.`}
        draw={(frame) => draw(frame, a)}
      />
      <div className="mt-4 grid items-start gap-x-10 gap-y-3 sm:grid-cols-2">
        <Slider label="Barrier width a" value={a} min={0.25} max={3} step={0.25} format={(v) => v.toFixed(2)} onChange={setA} />
        <Readouts
          items={[
            { label: "Transmitted share T", value: percentish(T) },
            { label: <span className="font-serif">exp(−2κa)</span>, value: percentish(estimate) },
          ]}
        />
      </div>
    </Figure>
  );
}
