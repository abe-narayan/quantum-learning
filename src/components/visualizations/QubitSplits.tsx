"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { ProbabilityStrip, STRIP_HEIGHT } from "./ProbabilityStrip";

const chanceOfZero = (alpha: Complex, beta: Complex) => new StateVector([alpha, beta]).probabilities()[0];

const EQUAL = chanceOfZero(new Complex(Math.SQRT1_2), new Complex(Math.SQRT1_2));
const LOPSIDED = chanceOfZero(new Complex(0.6), new Complex(0, 0.8));

function draw({ width }: Frame) {
  const rows = [
    { p0: EQUAL, title: "(|0⟩ + |1⟩)/√2" },
    {
      p0: LOPSIDED,
      title: (
        <>
          0.6|0⟩ + 0.8<tspan fontStyle="italic">i</tspan>|1⟩
        </>
      ),
    },
  ];
  return {
    height: 2 * (STRIP_HEIGHT + 42),
    content: rows.map((row, i) => (
      <ProbabilityStrip
        key={i}
        x={1}
        y={32 + i * (STRIP_HEIGHT + 42)}
        width={width - 2}
        p0={row.p0}
        // The kets need the math face, which a label does not use.
        title={<tspan style={{ fontFamily: "var(--serif)", fontSize: 18 }}>{row.title}</tspan>}
      />
    )),
  };
}

/** An even split beside an uneven one. */
export function QubitSplits() {
  return (
    <Figure caption="The chance of reading 0 and of reading 1 for two states.">
      <FigureCanvas
        label="Two bars, each split into the chance of reading 0 and of reading 1. For the equal superposition the split is 50 percent and 50 percent. For the state 0.6 ket 0 plus 0.8 i ket 1 it is 36 percent and 64 percent."
        draw={draw}
        widths={[300, 640]}
      />
    </Figure>
  );
}
