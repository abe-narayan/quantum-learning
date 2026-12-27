"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* The recursion's threshold, as in the lesson: p_th = 1/c = 10^-4. */
const LOG_P_TH = -4;
const LEVELS = [1, 2, 3, 4, 5];

/* log10 of p_L = p_th * ratio^(2^L). */
const logRate = (ratio: number, level: number) => LOG_P_TH + 2 ** level * Math.log10(ratio);

/** Logical error rate across the threshold, one curve for each number of levels. */
function draw({ width, narrow }: Frame) {
  const height = narrow ? 370 : 430;
  const plot = plotFrame({
    width: Math.min(width, 720),
    height,
    right: 52,
    x: { name: "physical error rate ÷ threshold", domain: [0.5, 1.5], ticks: [0.5, 0.75, 1, 1.25, 1.5] },
    y: { name: "log₁₀ of logical error rate", domain: [-10, 0], ticks: [-10, -8, -6, -4, -2, 0] },
  });
  const { x, y, left, right, top } = plot;
  /* Names just past the right end, nudged apart where two curves run close. */
  const nudge = [12, -2, 5, 5];
  // Where L = 5 leaves the frame, at p_L = 1.
  const exit = 10 ** (-LOG_P_TH / 2 ** 5);

  return {
    height,
    content: (
      <g>
        <line x1={left} y1={y(LOG_P_TH)} x2={right} y2={y(LOG_P_TH)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        <Axes plot={plot} zero={false} />
        {LEVELS.map((level) => (
          <Curve key={level} plot={plot} data={(ratio) => logRate(ratio, level)} />
        ))}
        {LEVELS.slice(0, 4).map((level, i) => (
          <Label key={level} x={right + 6} y={y(logRate(1.5, level)) + nudge[i]}>
            {`L = ${level}`}
          </Label>
        ))}
        <Label x={x(exit) + 6} y={top + 14} halo="ground">
          L = 5
        </Label>
        <circle cx={x(1)} cy={y(LOG_P_TH)} r={5} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <Tex x={x(0.52)} y={y(LOG_P_TH) - 10} halo="ground">
          {"p_L = p_{th}"}
        </Tex>
      </g>
    ),
  };
}

export function ConcatenationCrossing() {
  return (
    <Figure
      className="not-prose"
      caption="The logical error rate after L levels of concatenation, taken from the recursion with c = 10⁴. All five curves pass through one point, where the physical error rate equals the threshold, and more levels only make them steeper. A curve that reaches the top has passed 1, where it is the recursion's formal output and no longer a probability."
    >
      <FigureCanvas
        label="Log of the logical error rate against the physical error rate divided by the threshold, from 0.5 to 1.5, for 1 to 5 levels of concatenation. All curves cross where the ratio is 1. To the left, more levels give a much lower error rate; to the right, a much higher one."
        widths={[350, 720]}
        wideFrom={600}
        draw={draw}
      />
    </Figure>
  );
}
