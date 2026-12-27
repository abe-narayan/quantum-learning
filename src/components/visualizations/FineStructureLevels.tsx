"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* alpha² × 13.605693 eV / n³ at n = 2, in µeV. */
const ALPHA = 1 / 137.035999;
const SCALE = (ALPHA * ALPHA * 13.605693e6) / 8;
/** dE = -(alpha² Ry / n³)(1/(j + 1/2) - 3/(4n)) */
const shift = (j: number) => -SCALE * (1 / (j + 0.5) - 3 / 8);
const UPPER = shift(1.5);
const LOWER = shift(0.5);

const print = (v: number) => v.toFixed(1).replace("-", "−");

/** The n = 2 level of hydrogen before and after fine structure, to scale. */
export function FineStructureLevels() {
  function draw({ width, narrow }: Frame) {
    const height = narrow ? 320 : 340;
    const plot = plotFrame({
      width,
      height,
      x: { name: "", domain: undefined },
      y: { name: "shift from E₂, µeV", domain: [-70, 8], ticks: [-60, -40, -20, 0] },
    });
    const room = plot.right - plot.left;
    // The unshifted level on the left, the two it becomes on the right.
    const before = [plot.left + 8, plot.left + room * (narrow ? 0.3 : 0.34)];
    const after = [plot.left + room * (narrow ? 0.45 : 0.55), plot.right];
    const level = (x1: number, x2: number, value: number) => (
      <line
        x1={x1}
        y1={plot.y(value)}
        x2={x2}
        y2={plot.y(value)}
        stroke={COLOR.ink}
        strokeWidth={STROKE.curve}
        strokeDasharray={LEVEL_DASH}
      />
    );
    return {
      // There is no horizontal axis, so the room left for its name is cut off.
      height: height - 36,
      content: (
        <>
          <Axes plot={plot} xName={false} zero={false} />
          {[UPPER, LOWER].map((v) => (
            <line
              key={v}
              x1={before[1]}
              y1={plot.y(0)}
              x2={after[0]}
              y2={plot.y(v)}
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
            />
          ))}
          {level(before[0], before[1], 0)}
          {level(after[0], after[1], UPPER)}
          {level(after[0], after[1], LOWER)}
          <Tex x={before[0]} y={plot.y(0) + 24}>
            n = 2
          </Tex>
          <Label x={before[0]} y={plot.y(0) + 46}>
            before
          </Label>
          <Tex x={after[1]} y={plot.y(UPPER) - 8} anchor="end">
            {`2p_{3/2}: ${print(UPPER)}`}
          </Tex>
          <Tex x={after[1]} y={plot.y(LOWER) - 8} anchor="end">
            {narrow ? print(LOWER) : `2s_{1/2}, 2p_{1/2}: ${print(LOWER)}`}
          </Tex>
          {narrow && (
            <Tex x={after[1]} y={plot.y(LOWER) + 22} anchor="end">
              {"2s_{1/2}, 2p_{1/2}"}
            </Tex>
          )}
        </>
      ),
    };
  }

  return (
    <Figure
      caption={
        <>
          The <i>n</i> = 2 level of hydrogen and the two levels it becomes, drawn to scale. Both move down, <i>j</i> = 1/2
          by five times as much as <i>j</i> = 3/2. The level itself sits at −3.40 eV, some sixty thousand times farther
          from zero than the larger shift, and the much smaller Lamb shift, which separates 2<i>s</i>
          <sub>1/2</sub> from 2<i>p</i>
          <sub>1/2</sub>, is left out.
        </>
      }
    >
      <FigureCanvas
        label={`Energy levels drawn to scale, as shifts from the unperturbed n = 2 energy in micro electron volts. On the left the single n = 2 level at 0. On the right two levels below it: 2p three halves at ${print(UPPER)}, and the pair 2s one half and 2p one half together at ${print(LOWER)}.`}
        draw={draw}
      />
    </Figure>
  );
}
