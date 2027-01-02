"use client";

import { useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { BlochSlice } from "@/components/visualizations/BlochSlice";
import { densityMatrixToBlochVector } from "@/lib/quantum/bloch";
import { Complex } from "@/lib/quantum/complex";
import { evolveDensityMatrix, pureStateDensityMatrix, purity } from "@/lib/quantum/densityMatrix";
import { HADAMARD } from "@/lib/quantum/gates";
import { applyKrausChannel, dephasingChannel } from "@/lib/quantum/openSystems";
import { StateVector } from "@/lib/quantum/state";

const LAMBDA = 0.2;
const GATES = 3;

type Stage = { name: string; x: number; z: number; purity: number };

/* |0⟩, then H and dephasing three times: the loop of runNoisyCircuit, kept
   after each of its two operations instead of only at the end. */
function stages(): Stage[] {
  const channel = dephasingChannel(LAMBDA);
  let rho = pureStateDensityMatrix(new StateVector([Complex.ONE, Complex.ZERO]));
  const read = (name: string): Stage => {
    const { x, z } = densityMatrixToBlochVector(rho);
    return { name, x, z, purity: purity(rho) };
  };
  const out = [read("start in |0⟩")];
  for (let gate = 1; gate <= GATES; gate++) {
    rho = evolveDensityMatrix(rho, HADAMARD);
    out.push(read(`H, gate ${gate}`));
    rho = applyKrausChannel(rho, channel);
    out.push(read(`dephasing ${gate}`));
  }
  return out;
}

const STAGES = stages();

/* The noise on the last bits of a double would print as −0.00. */
const two = (value: number) => (Math.abs(value) < 0.005 ? 0 : value).toFixed(2);

function draw(step: number, { width, narrow }: Frame) {
  const now = STAGES[step];
  const before = step > 0 ? STAGES[step - 1] : null;

  const discWidth = narrow ? width : Math.round(width * 0.4);
  const r = Math.min(112, Math.floor(discWidth / 2) - 48);
  const cx = discWidth / 2;
  const cy = r + 34;
  const discHeight = cy + r + 34;
  const tip = (stage: Stage) => [cx + stage.x * r, cy - stage.z * r] as const;

  const plotHeight = narrow ? 240 : discHeight;
  const plot = plotFrame({
    width: narrow ? width : width - discWidth - 24,
    height: plotHeight,
    at: narrow ? [0, discHeight + 16] : [discWidth + 24, 0],
    x: { name: "noisy H gates applied", domain: [0, GATES], ticks: [0, 1, 2, 3] },
    y: { name: "purity", domain: [0.5, 1], ticks: [0.5, 0.75, 1] },
    right: 24,
  });
  /* Purity changes only when the channel acts, at whole numbers of gates. */
  const path = (last: number) => {
    let d = `M${plot.x(0)} ${plot.y(1)}`;
    for (let s = 1; s <= last; s++) {
      d += `H${plot.x(s / 2)}`;
      if (s % 2 === 0) d += `V${plot.y(STAGES[s].purity)}`;
    }
    return d;
  };

  return {
    height: narrow ? discHeight + 16 + plotHeight : Math.max(discHeight, plotHeight),
    content: (
      <>
        <BlochSlice cx={cx} cy={cy} r={r} />
        {before && (
          <g>
            <line x1={cx} y1={cy} x2={tip(before)[0]} y2={tip(before)[1]} stroke={COLOR.ink2} strokeWidth={STROKE.line} />
            <circle cx={tip(before)[0]} cy={tip(before)[1]} r={5} fill="none" stroke={COLOR.ink2} strokeWidth={STROKE.outline} />
          </g>
        )}
        <Arrow from={[cx, cy]} to={tip(now)} width={STROKE.curve} />

        <path d={path(step)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <Axes plot={plot} />
        {[2, 4, 6].filter((s) => s <= step).map((s) => (
          <Label key={s} x={plot.x(s / 2)} y={plot.y(STAGES[s].purity) + 22} anchor={s === 6 ? "end" : "middle"}>
            {two(STAGES[s].purity)}
          </Label>
        ))}
        <circle cx={plot.x(step / 2)} cy={plot.y(now.purity)} r={5} fill={COLOR.ink} />
      </>
    ),
  };
}

/**
 * H followed by dephasing, three times over, one operation at a time: the Bloch
 * vector in the x–z plane beside the purity it leaves. H swaps x and z, the
 * channel shrinks x, so the arrow loses length only while it lies along x.
 */
export function NoisyHadamards() {
  /* Starts before any gate, and draws only what has been stepped through: the
     lesson has just asked what the second noisy gate costs. */
  const [step, setStep] = useState(0);
  const now = STAGES[step];
  const costs = [2, 4, 6]
    .filter((s) => s <= step)
    .map((s) => `${two(STAGES[s].purity)} after noisy gate ${s / 2}`);

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The state <span className="font-serif">|0⟩</span> under H followed by dephasing with λ = {LAMBDA}, three times. The
          disc shows the Bloch vector in the <var>x</var>–<var>z</var> plane; the open circle marks where it was one operation earlier.
          The graph shows the purity, (1 + <var>r</var>²)/2 for an arrow of length <var>r</var>. Each operation is drawn as a jump.
        </>
      }
    >
      <FigureCanvas
        label={`At step ${step}, ${now.name}: Bloch vector x = ${two(now.x)}, z = ${two(now.z)}, purity ${two(now.purity)}. A plot shows the purity so far: 1 at the start${costs.map((cost) => `, ${cost}`).join("")}.`}
        draw={(frame) => draw(step, frame)}
      />
      <Slider
        label="Operation"
        className="mt-3 max-w-md font-sans"
        value={step}
        min={0}
        max={STAGES.length - 1}
        step={1}
        ends={false}
        format={(value) => STAGES[value].name}
        reserve={STAGES.map((stage) => stage.name)}
        onChange={setStep}
      />
      <div aria-live="polite" aria-atomic="true">
        <Readouts
          className="mt-4 max-w-md font-sans text-t1 [&_var]:font-serif [&_var]:text-[1.08em]"
          items={[
            {
              label: (
                <>
                  Arrow <var>x</var>, <var>z</var>
                </>
              ),
              value: `${two(now.x)}, ${two(now.z)}`,
            },
            { label: "P(0)", value: two((1 + now.z) / 2), outcome: 0 },
            { label: "P(1)", value: two((1 - now.z) / 2), outcome: 1 },
            { label: "Purity", value: two(now.purity) },
          ]}
        />
      </div>
    </Figure>
  );
}
