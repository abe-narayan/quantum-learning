"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame, type Plot } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const LEVELS = [1, 2, 3, 4];

/* An infinite wall: an upright line that leaves the frame. */
function Wall({ plot, at }: { plot: Plot; at: number }) {
  return (
    <line x1={plot.x(at)} y1={plot.y(0)} x2={plot.x(at)} y2={plot.top} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
  );
}

function Level({ plot, energy, from = 0, to = 1 }: { plot: Plot; energy: number; from?: number; to?: number }) {
  return (
    <line
      x1={plot.x(from)}
      y1={plot.y(energy)}
      x2={plot.x(to)}
      y2={plot.y(energy)}
      stroke={COLOR.ink}
      strokeWidth={STROKE.line}
      strokeDasharray={LEVEL_DASH}
    />
  );
}

/*
 * The well's states, x in units of L, each on its level n²E₁. The wave heights
 * are a fixed number of energy units, chosen to clear the next level.
 */
const WAVE = 1.2;
const DENSITY = 2.2;

function drawWell({ width, narrow }: Frame) {
  const height = narrow ? 400 : 440;
  const y = { name: "energy, in E₁", domain: [0, 19] as const, ticks: [1, 4, 9, 16] };
  const x = { name: "position x", domain: [0, 1] as const, ticks: [] };
  const gap = narrow ? 14 : 44;
  /* Room at the far right for the level's number. */
  const names = 54;
  const half = (width - gap - 30 - names) / 2;
  const left = plotFrame({ width: half + 30, height, x, y, right: 6 });
  const right = plotFrame({ width: half + 30 + names, height, x, y, at: [half + gap, 0], right: names });

  const panel = (plot: Plot, density: boolean) => (
    <g>
      <Wall plot={plot} at={0} />
      <Wall plot={plot} at={1} />
      {LEVELS.map((n) => {
        const energy = n * n;
        const wave = (v: number) => {
          const s = Math.sin(n * Math.PI * v);
          return density ? energy + DENSITY * s * s : energy + WAVE * s;
        };
        /* Area fills down to zero, so the density's fill is drawn from its own level. */
        const points = Array.from({ length: 121 }, (_, i) => `${plot.x(i / 120).toFixed(2)} ${plot.y(wave(i / 120)).toFixed(2)}`);
        return (
          <g key={n}>
            {density && <path d={`M${points.join("L")}Z`} fill={COLOR.fill2} />}
            <Level plot={plot} energy={energy} />
            <Curve plot={plot} data={wave} />
            {Array.from({ length: n - 1 }, (_, i) => (
              <circle key={i} cx={plot.x((i + 1) / n)} cy={plot.y(energy)} r={4} fill={COLOR.ink} />
            ))}
          </g>
        );
      })}
    </g>
  );

  return {
    height,
    content: (
      <>
        <Axes plot={left} zero={false} xName={false} />
        {panel(left, false)}
        {panel(right, true)}
        <line x1={right.left} y1={right.bottom} x2={right.right} y2={right.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {[left, right].map((plot, i) => (
          <g key={i}>
            <Tex x={plot.x(0)} y={plot.bottom + 22} anchor="middle">
              0
            </Tex>
            <Tex x={plot.x(1)} y={plot.bottom + 22} anchor="end">
              L
            </Tex>
            <Tex x={plot.x(0.5)} y={plot.bottom + 40} anchor="middle">
              {i === 0 ? "ψ_n(x)" : "|ψ_n(x)|^2"}
            </Tex>
          </g>
        ))}
        {LEVELS.map((n) => (
          <Tex key={n} x={right.right + 8} y={right.y(n * n) + 6}>
            {`n = ${n}`}
          </Tex>
        ))}
      </>
    ),
  };
}

export function WellStates() {
  return (
    <Figure
      className="not-prose"
      caption="The first four states of the well, each drawn on its energy level, n²E₁: the wavefunction on the left, the probability density on the right. Dots mark the n − 1 nodes. The waves are drawn at a common size, which is not on the energy scale."
    >
      <FigureCanvas
        label="Two walls holding four states, one above the other at heights 1, 4, 9 and 16. State n has n half-waves between the walls, and its density has n humps with n minus 1 nodes."
        widths={[350, 620, 880]}
        draw={drawWell}
      />
    </Figure>
  );
}

/* The oscillator with m = ω = ħ = 1: V = x²/2 and E_n = n + 1/2. */
const HERMITE = [
  () => 1,
  (x: number) => 2 * x,
  (x: number) => 4 * x * x - 2,
  (x: number) => 8 * x ** 3 - 12 * x,
];
const NORM = [1, Math.SQRT2, Math.sqrt(8), Math.sqrt(48)].map((c) => c * Math.PI ** 0.25);
const state = (n: number) => (x: number) => (HERMITE[n](x) * Math.exp((-x * x) / 2)) / NORM[n];
const SIZE = 0.55;

function drawCompare({ width, narrow }: Frame) {
  const gap = 36;
  const oscWidth = narrow ? width : (width - gap) * 0.66;
  const wellWidth = narrow ? width : width - gap - oscWidth;
  const oscHeight = narrow ? 360 : 420;
  const wellHeight = narrow ? 300 : oscHeight;
  /* Room at the right of each panel for the level's number. */
  const names = 54;
  const osc = plotFrame({
    width: oscWidth,
    height: oscHeight,
    x: { name: "x, in units of √(ħ/mω)", domain: [-4.2, 4.2], ticks: [-4, -2, 0, 2, 4] },
    y: { name: "oscillator energy, in ħω", domain: [0, 4.6], ticks: [0.5, 1.5, 2.5, 3.5] },
    right: names,
  });
  const well = plotFrame({
    width: wellWidth,
    height: wellHeight,
    x: { name: "position in the well", domain: [0, 1], ticks: [] },
    y: { name: "well energy, in E₁", domain: [0, 18], ticks: [1, 4, 9, 16] },
    at: narrow ? [0, oscHeight + 20] : [oscWidth + gap, 0],
    right: names,
  });
  return {
    height: narrow ? oscHeight + 20 + wellHeight : oscHeight,
    content: (
      <>
        <Axes plot={osc} zero={false} />
        <Curve plot={osc} data={(x) => (x * x) / 2} />
        {[0, 1, 2, 3].map((n) => {
          const energy = n + 0.5;
          const turn = Math.sqrt(2 * energy);
          const wave = state(n);
          return (
            <g key={n}>
              <Level plot={osc} energy={energy} from={-4.2} to={4.2} />
              <Curve plot={osc} data={(x) => energy + SIZE * wave(x)} />
              {[-turn, turn].map((at) => (
                <circle key={at} cx={osc.x(at)} cy={osc.y(energy)} r={4} fill={COLOR.ink} />
              ))}
              <Tex x={osc.right + 6} y={osc.y(energy) + 6}>
                {`n = ${n}`}
              </Tex>
            </g>
          );
        })}
        <Tex x={osc.x(-3.15)} y={osc.y(4.25)} anchor="end">
          V(x)
        </Tex>

        <Axes plot={well} zero={false} />
        <Wall plot={well} at={0} />
        <Wall plot={well} at={1} />
        {LEVELS.map((n) => (
          <g key={n}>
            <Level plot={well} energy={n * n} />
            <Tex x={well.right + 6} y={well.y(n * n) + 6}>
              {`n = ${n}`}
            </Tex>
          </g>
        ))}
      </>
    ),
  };
}

export function OscillatorAndWell() {
  return (
    <Figure
      className="not-prose"
      caption="The first four oscillator states, each on its level (n + ½)ħω inside V(x) = ½mω²x², beside the levels of the infinite well at n²E₁. The dots are the classical turning points, x = ±√(2n + 1) in these units, and every wave reaches a little past them. The waves are drawn at a height that is not on the energy scale."
    >
      <FigureCanvas
        label="On one side, a parabola holding four evenly spaced levels, each with its wavefunction, which leaks past the points where the level meets the parabola. On the other side, two walls with four levels whose gaps grow upward."
        widths={[350, 620, 880]}
        draw={drawCompare}
      />
    </Figure>
  );
}
