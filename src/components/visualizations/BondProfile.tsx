"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const QUBITS = 20;
const CUTS = Array.from({ length: QUBITS - 1 }, (_, i) => i + 1);
/* log₂ of the bond dimension after qubit k. A generic state fills the smaller
   side of the cut; a one-item Grover search is a sum of two product states. */
const generic = (k: number) => Math.min(k, QUBITS - k);
const GROVER = 1;
const CHOSEN = 4;

function draw({ width, narrow }: Frame) {
  const plot = plotFrame({
    width,
    height: narrow ? 300 : 340,
    x: { name: "cut after qubit k", domain: [1, QUBITS - 1], ticks: [1, 5, 10, 15, 19] },
    y: { name: "log₂ of the bond dimension χ", domain: [0, QUBITS / 2], ticks: [0, 2, 4, 6, 8, 10] },
    right: 18,
  });
  const points = (value: (k: number) => number) => CUTS.map((k) => `${plot.x(k)},${plot.y(value(k))}`).join(" ");

  return {
    height: narrow ? 300 : 340,
    content: (
      <>
        <LevelLine x1={plot.left} x2={plot.right} y={plot.y(CHOSEN)} />
        <Axes plot={plot} />
        <polyline points={points(generic)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <polyline points={points(() => GROVER)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        {CUTS.map((k) => (
          <g key={k}>
            <circle cx={plot.x(k)} cy={plot.y(generic(k))} r={3.5} fill={COLOR.ink} />
            <circle cx={plot.x(k)} cy={plot.y(GROVER)} r={3} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          </g>
        ))}
        <Label x={plot.x(10) + 18} y={plot.y(10) + 3} halo="ground">
          χ = 1,024
        </Label>
        <Label x={plot.x(10)} y={plot.y(5.9)} anchor="middle" halo="ground">
          generic state
        </Label>
        <Label x={plot.x(10)} y={plot.y(CHOSEN) - 8} anchor="middle" halo="ground">
          D = 16
        </Label>
        <Label x={plot.x(10)} y={plot.y(GROVER) - 12} anchor="middle" halo="ground">
          Grover, one marked item: χ = 2
        </Label>
      </>
    ),
  };
}

/**
 * The bond dimension each cut of a 20-qubit chain needs: a triangle reaching
 * 2¹⁰ for a generic state, a flat line at 2 for a Grover search with one
 * marked item, and the lesson's D = 16 between them.
 */
export function BondProfile() {
  return (
    <Figure
      className="not-prose max-w-[720px]"
      caption={
        <>
          The bond dimension an exact matrix product state of {QUBITS} qubits needs at each cut, on a doubling scale. A generic
          state needs all that the smaller side can use, 2 to the power min(<var>k</var>, {QUBITS} − <var>k</var>). A Grover
          search for one item needs 2 at every cut, counted between iterations. A bond dimension of 16 covers the generic state
          only near the two ends.
        </>
      }
    >
      <FigureCanvas
        label="Bond dimension needed at each cut of a 20-qubit chain. For a generic state it doubles with each cut from 2 at the first to 1,024 in the middle and falls back to 2. For a one-item Grover search it is 2 at every cut. A dashed line marks bond dimension 16, which the generic state exceeds from cut 5 to cut 15."
        widths={[320, 720]}
        draw={draw}
      />
    </Figure>
  );
}
