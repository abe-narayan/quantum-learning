"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { greek } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* One cell of the grid: what decides it, then circuits that sit there. */
type Cell = { verdict: string; circuits: string[]; easy: boolean };

/* Rows are the bond dimension, columns the gate set. */
const ROWS: readonly { head: string; cells: readonly Cell[] }[] = [
  {
    head: "Bond dimension χ exponential in n",
    cells: [
      { verdict: "Easy by (a)", circuits: ["Circuit A, in", "order 0 to 5;", "deep random", "Clifford"], easy: true },
      { verdict: "Neither applies", circuits: ["random-circuit", "sampling"], easy: false },
    ],
  },
  {
    head: "Bond dimension χ polynomial in n",
    cells: [
      { verdict: "Easy by (a), (b)", circuits: [], easy: true },
      { verdict: "Easy by (b)", circuits: ["Circuit B"], easy: true },
    ],
  },
];

const HEAD = 30;
const BLOCK = 132;

function draw({ width }: Frame) {
  const w = Math.min(width, 560);
  const col = w / 2;
  const block = BLOCK + HEAD;
  return {
    height: 26 + ROWS.length * block + 2,
    content: (
      <>
        {["Clifford gates only", "Any other gates"].map((name, i) => (
          <Label key={name} x={col * i + col / 2} y={16} anchor="middle">
            {name}
          </Label>
        ))}
        {ROWS.map((row, r) => {
          const top = 26 + r * block;
          return (
            <g key={row.head}>
              <Label x={0} y={top + 21} muted>
                {greek(row.head)}
              </Label>
              {row.cells.map((cell, c) => (
                <g key={cell.verdict}>
                  <rect
                    x={c * col + 1}
                    y={top + HEAD}
                    width={col - 2}
                    height={BLOCK - 4}
                    fill={cell.easy ? COLOR.fill : "none"}
                    stroke={COLOR.ink}
                    strokeWidth={cell.easy ? STROKE.line : STROKE.curve}
                  />
                  <text x={c * col + col / 2} y={top + HEAD + 24} textAnchor="middle" fontWeight={600} fill={COLOR.ink}>
                    {cell.verdict}
                  </text>
                  {cell.circuits.map((line, i) => (
                    <Label key={line} x={c * col + col / 2} y={top + HEAD + 52 + i * 19} anchor="middle">
                      {line}
                    </Label>
                  ))}
                </g>
              ))}
            </g>
          );
        })}
      </>
    ),
  };
}

/**
 * The lesson's two sufficient conditions for efficient classical simulation as
 * a two-way table: the gate set across, the bond dimension down. Both are
 * yes-or-no properties, so neither direction has a scale.
 */
export function ClassicalSimulabilityMap() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          Shaded cells are classically easy. A circuit needs only one of the two conditions: (a) Clifford gates only, or
          (b) polynomial bond dimension. The open cell is where a hardness argument can start; being there proves
          nothing by itself.
        </>
      }
    >
      <FigureCanvas
        label="A two by two table of gate set against bond dimension. Clifford only with exponential bond dimension: easy by (a), for example circuit A in qubit order 0 to 5 and deep random Clifford circuits. Clifford only with polynomial bond dimension: easy by both. Other gates with polynomial bond dimension: easy by (b), for example circuit B. Other gates with exponential bond dimension: neither condition applies, which is where random-circuit sampling sits."
        widths={[310, 560]}
        draw={draw}
      />
    </Figure>
  );
}
