"use client";

import { useState } from "react";
import { HeldText, Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { Correction, EDGES, HALF_EDGES, ToyChecks, ToyEdges, toyFrame } from "./toyLattice";

/*
 * Four defects on the toy lattice with a boundary on the left and right. Every
 * qubit costs 1, so a pair costs its grid distance and a defect costs its
 * distance to the nearer side: 2 from the middle column, 1 from an outer one.
 */

const DEFECTS = ["N01", "N11", "N12", "N22"];

const MATCHINGS = [
  {
    id: "a",
    label: "1 + 1",
    qubits: ["V01", "V12"],
    text: "N01 with N11 (1) and N12 with N22 (1): total 2. No matching of these four defects costs less.",
  },
  {
    id: "b",
    label: "2 + 2",
    qubits: ["H01", "V02", "V11", "H21"],
    text: "N01 with N12 (2) and N11 with N22 (2): total 4.",
  },
  {
    id: "c",
    label: "3 + 1",
    qubits: ["H01", "V02", "V12", "H11"],
    text: "N01 with N22 (3) and N11 with N12 (1): total 4.",
  },
  {
    id: "d",
    label: "1 + 1 + 1",
    qubits: ["V01", "R1", "R2"],
    text: "N01 with N11 (1), and N12 and N22 each with the right boundary (1 and 1): total 3.",
  },
];

const PAIRS = [
  ["N01, N11", 1],
  ["N01, N12", 2],
  ["N01, N22", 3],
  ["N11, N12", 1],
  ["N11, N22", 2],
  ["N12, N22", 1],
] as const;
const SIDES = [
  ["N01", 2],
  ["N11", 2],
  ["N12", 1],
  ["N22", 1],
] as const;

export function MatchingGraph() {
  const [chosen, setChosen] = useState("a");
  const matching = MATCHINGS.find((m) => m.id === chosen) ?? MATCHINGS[0];

  const draw = ({ width, narrow }: Frame) => {
    const u = narrow ? 100 : 108;
    const stub = narrow ? 56 : 72;
    const toy = toyFrame((width - 2 * u) / 2, 46, u, stub);
    const [x0, y0] = toy.vertex("N00");
    const size = 2 * u;
    const sides = [x0 - stub, x0 + size + stub];
    return {
      height: 46 + size + 46,
      content: (
        <>
          <ToyEdges toy={toy} halves />
          {sides.map((x) => (
            <line key={x} x1={x} y1={y0 - 16} x2={x} y2={y0 + size + 16} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          ))}
          <Correction toy={toy} qubits={matching.qubits} />
          {[...EDGES, ...HALF_EDGES]
            .filter((q) => !matching.qubits.includes(q))
            .map((q) => {
              const [x, y] = toy.middle(q);
              return <circle key={q} cx={x} cy={y} r={4} fill={COLOR.ink} />;
            })}
          <ToyChecks toy={toy} lit={DEFECTS} r={narrow ? 11 : 13} />
          <Label x={sides[0] - 16} y={y0 + size + 38}>
            boundary
          </Label>
          <Label x={sides[1] + 16} y={y0 + size + 38} anchor="end">
            boundary
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Four defects (red discs) on a 3 by 3 grid of Z checks with a boundary on the left and on the right. The double lines are one choice of correction. Every qubit (small dot) is given the same error probability, so a weight is a number of qubits."
    >
      <div className="grid items-center gap-x-8 gap-y-4 min-[701px]:grid-cols-[minmax(0,1fr)_13rem]">
        <FigureCanvas
          label={`Four lit checks, N01, N11, N12 and N22, on the toy lattice. ${matching.text}`}
          draw={draw}
          widths={[350, 440]}
        />
        <table className="mx-auto w-full max-w-60 font-sans text-t1 tabular-nums">
          <caption className="pb-1 text-left font-semibold">Edge weights</caption>
          <tbody>
            {PAIRS.map(([pair, weight]) => (
              <tr key={pair} className="border-t border-rule">
                <th scope="row" className="text-left font-normal">
                  {pair}
                </th>
                <td className="text-right">{weight}</td>
              </tr>
            ))}
            {SIDES.map(([defect, weight]) => (
              <tr key={defect} className="border-t border-rule">
                <th scope="row" className="text-left font-normal">
                  {defect}, boundary
                </th>
                <td className="text-right">{weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Segmented
        label="Matching to draw"
        className="mt-4"
        options={MATCHINGS.map((m) => ({ value: m.id, label: m.label }))}
        value={chosen}
        onChange={setChosen}
      />
      <HeldText className="mt-3" texts={MATCHINGS.map((m) => m.text)} current={MATCHINGS.indexOf(matching)} />
    </Figure>
  );
}
