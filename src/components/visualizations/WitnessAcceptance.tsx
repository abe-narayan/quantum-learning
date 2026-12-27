"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* Two example verifiers on a 2-qubit witness, given by the eigenvalues of
   their acceptance operators. A witness with weights w_i on the eigenvectors
   is accepted with probability sum of w_i times the eigenvalue. */
const CASES = [
  { name: "A YES input", eigenvalues: [0.92, 0.45, 0.2, 0.05] },
  { name: "A NO input", eigenvalues: [0.3, 0.22, 0.1, 0.03] },
];
const WITNESSES = 160;

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Witnesses chosen uniformly at random: their squared amplitudes are
   exponential variates divided by their sum. */
const CLOUDS = CASES.map(({ eigenvalues }) => {
  const random = mulberry32(7);
  return Array.from({ length: WITNESSES }, () => {
    const weights = eigenvalues.map(() => -Math.log(1 - random()));
    const sum = weights.reduce((a, b) => a + b, 0);
    return weights.reduce((total, weight, i) => total + (weight / sum) * eigenvalues[i], 0);
  });
});

function draw({ width, narrow }: Frame) {
  const w = Math.min(width, 620);
  const left = 12;
  const right = w - 12;
  // Rounded so server and browser print the same attribute.
  const x = (p: number) => Math.round((left + p * (right - left)) * 100) / 100;
  const band = 76;
  const tops = [24, 24 + band + 30];
  const axis = tops[1] + band + 6;
  const height = axis + 52;

  return {
    height,
    content: (
      <>
        {[1 / 3, 2 / 3].map((p) => (
          <line key={p} x1={x(p)} x2={x(p)} y1={8} y2={axis} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        ))}
        {CASES.map(({ name, eigenvalues }, row) => {
          const top = tops[row];
          const best = eigenvalues[0];
          return (
            <g key={name}>
              <Label x={left} y={top} halo="ground">
                {name}
              </Label>
              {CLOUDS[row].map((p, i) => (
                <circle
                  key={i}
                  cx={x(p)}
                  cy={Math.round((top + 30 + ((i * 0.618034) % 1) * (band - 34)) * 100) / 100}
                  r={2.2}
                  fill={COLOR.ink}
                />
              ))}
              <circle cx={x(best)} cy={top + 46} r={6.5} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
              <circle cx={x(best)} cy={top + 46} r={2.2} fill={COLOR.ink} />
              {/* Above the YES ring; for NO, past the 1/3 line where nothing is drawn.
                  On a phone each takes two lines, to stay clear of the dashed lines. */}
              {(narrow ? ["best witness", best.toFixed(2)] : [`best witness, ${best.toFixed(2)}`]).map((text, line, all) => (
                <Label
                  key={text}
                  x={row === 0 ? (narrow ? right : x(best) + 8) : x(1 / 3) + 8}
                  y={(row === 0 ? top + 28 - (all.length - 1) * 20 : top + 52 - (all.length - 1) * 10) + line * 20}
                  anchor={row === 0 ? "end" : "start"}
                  halo="ground"
                >
                  {text}
                </Label>
              ))}
            </g>
          );
        })}
        <line x1={left} x2={right} y1={axis} y2={axis} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {(
          [
            [0, "0", "start"],
            [1 / 3, "1/3", "middle"],
            [2 / 3, "2/3", "middle"],
            [1, "1", "end"],
          ] as const
        ).map(([p, text, anchor]) => (
          <g key={text}>
            <line x1={x(p)} x2={x(p)} y1={axis} y2={axis + 6} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Label x={x(p)} y={axis + 24} anchor={anchor} muted>
              {text}
            </Label>
          </g>
        ))}
        <Label x={(left + right) / 2} y={axis + 46} anchor="middle" muted>
          probability that Arthur accepts
        </Label>
      </>
    ),
  };
}

export function WitnessAcceptance() {
  return (
    <Figure
      className="not-prose"
      caption="Each dot is one 2-qubit witness, 160 of them drawn at random, and the ringed dot is the best of all witnesses. For the YES input most random witnesses fail, and the few above 2/3 (with the best one) are all that completeness needs. For the NO input no witness at all gets past 1/3. The two verifiers are made-up examples."
    >
      <FigureCanvas
        label="Acceptance probabilities of random witnesses on a scale from 0 to 1, with dashed lines at one third and two thirds. For a YES input the dots spread from about 0.1 to 0.8, the best witness sits at 0.92, and only a few pass two thirds. For a NO input every dot, including the best witness at 0.30, lies below one third."
        draw={draw}
        widths={[350, 620]}
      />
    </Figure>
  );
}
