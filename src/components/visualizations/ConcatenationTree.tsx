"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Seven qubits of one block, around a center. */
const SEVEN: readonly Point[] = [[0, 0], [-1, 0], [1, 0], [-0.5, -0.87], [0.5, -0.87], [-0.5, 0.87], [0.5, 0.87]];

/** A level-2 Steane block: one logical qubit, its seven level-1 blocks, their 49 qubits. */
function draw({ width, narrow }: Frame) {
  const own = Math.min(width, 700);
  const left = (width - own) / 2;
  const middle = width / 2;
  const pitch = own / 7;
  const box = pitch - (narrow ? 5 : 16);
  const step = narrow ? 11 : 20;
  const top = 42;
  const blockY = narrow ? 156 : 166;
  const tall = narrow ? 50 : 66;
  const wire = { stroke: COLOR.ink, strokeWidth: STROKE.line };
  const blocks = Array.from({ length: 7 }, (_, i) => left + pitch * (i + 0.5));

  return {
    height: blockY + tall + 56,
    content: (
      <g>
        <Label x={middle} y={16} anchor="middle">
          one logical qubit (level 2)
        </Label>
        <rect
          x={middle - 22}
          y={top - 12}
          width={44}
          height={44}
          fill={COLOR.ground}
          stroke={COLOR.ink}
          strokeWidth={STROKE.outline}
        />
        <Tex x={middle + 34} y={top + 16}>
          {"c^3p^4"}
        </Tex>

        {blocks.map((x, i) => (
          <line key={i} x1={middle} y1={top + 32} x2={x} y2={blockY} {...wire} />
        ))}
        {blocks.map((x, i) => (
          <g key={i}>
            <rect
              x={x - box / 2}
              y={blockY}
              width={box}
              height={tall}
              fill={COLOR.ground}
              stroke={COLOR.ink}
              strokeWidth={STROKE.outline}
            />
            {SEVEN.map(([dx, dy], k) => (
              <circle key={k} cx={x + dx * step} cy={blockY + tall / 2 + dy * step} r={narrow ? 3.5 : 5} fill={COLOR.ink} />
            ))}
          </g>
        ))}
        <Label x={middle} y={blockY + tall + 22} anchor="middle">
          7 blocks (level 1), each with error
        </Label>
        <Tex x={middle + 116} y={blockY + tall + 22}>
          {"cp^2"}
        </Tex>
        <Label x={middle} y={blockY + tall + 46} anchor="middle">
          49 physical qubits, each with error
        </Label>
        <Tex x={middle + 124} y={blockY + tall + 46}>
          p
        </Tex>
      </g>
    ),
  };
}

export function ConcatenationTree() {
  return (
    <Figure
      className="not-prose"
      caption="Two levels of the Steane code. Each dot is a physical qubit, each box one level-1 logical qubit, and the seven boxes encode one level-2 qubit. The expressions are the leading-order logical error rates; ancillas and the correction circuits are left out."
    >
      <FigureCanvas
        label="One logical qubit at level 2 opens into seven level-1 blocks, and each block holds seven physical qubits, 49 in all. A physical qubit has error p, a level-1 block about c p squared, and the level-2 qubit about c cubed p to the fourth."
        widths={[350, 700]}
        wideFrom={600}
        draw={draw}
      />
    </Figure>
  );
}
