"use client";

import { useState } from "react";
import { HeldText, Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckPatterns, checkFill } from "./checkPatterns";
import { Correction, EDGES, EdgeName, flipped, HALF_EDGES, ToyChecks, ToyEdges, ToyErrors, toyFrame } from "./toyLattice";

/* The two decoding cases of the lesson, one step at a time. */

type Case = "chain" | "boundary";
type Step = {
  id: string;
  label: string;
  errors: string[];
  correction: string[];
  /** Qubits the step talks about, named on the drawing. */
  named: string[];
  text: string;
};

const CASES: Record<Case, { steps: Step[]; caption: string }> = {
  chain: {
    caption:
      "Case 2 on the 3 by 3 toy lattice. Small dots are data qubits, squares are X errors, a red disc is a Z check that reads 1, and the double line is the decoder's correction.",
    steps: [
      {
        id: "errors",
        label: "Errors",
        errors: ["V01", "H11"],
        correction: [],
        named: ["V01", "H11"],
        text: "X errors on V01 and H11. N11 touches both, so it reads 0, and only the two ends of the chain, N01 and N12, read 1.",
      },
      {
        id: "syndrome",
        label: "Syndrome",
        errors: [],
        correction: [],
        named: [],
        text: "All the decoder gets: N01 and N12 read 1. The shortest path between them has length 2, and there are two such paths.",
      },
      {
        id: "same",
        label: "Path via N11",
        errors: ["V01", "H11"],
        correction: ["V01", "H11"],
        named: ["V01", "H11"],
        text: "Correcting along N01, N11, N12 applies X to the two qubits that failed. The errors cancel exactly.",
      },
      {
        id: "other",
        label: "Path via N02",
        errors: ["V01", "H11"],
        correction: ["H01", "V02"],
        named: ["V01", "H11", "H01", "V02"],
        text: "Correcting along N01, N02, N12 leaves X on V01, H11, H01 and V02. Those are the four sides of the top right face, an X stabilizer, so the state is back in the code space unchanged.",
      },
    ],
  },
  boundary: {
    caption:
      "Case 3, with a half-edge at each end of every row. Cross-hatched regions are X checks on faces, including the four of weight 3 at the sides. Squares are X errors and the double line is the decoder's correction.",
    steps: [
      {
        id: "errors",
        label: "Errors",
        errors: ["H10", "H11"],
        correction: [],
        named: ["H10", "H11"],
        text: "X errors on H10 and H11. The middle check cancels, and N10 and N12 read 1.",
      },
      {
        id: "syndrome",
        label: "Syndrome",
        errors: [],
        correction: [],
        named: [],
        text: "The decoder sees N10 and N12. Joining them costs 2. Sending each to its own side of the patch costs 1 + 1 = 2.",
      },
      {
        id: "matched",
        label: "To the sides",
        errors: ["H10", "H11"],
        correction: ["L1", "R1"],
        named: ["H10", "H11"],
        text: "The tie is broken the wrong way: the decoder applies X on the half-edge at each side, one for each lit check.",
      },
      {
        id: "net",
        label: "What is left",
        errors: ["L1", "H10", "H11", "R1"],
        correction: [],
        named: ["H00", "H10", "H20"],
        text: "Errors and corrections together are one chain of X from the left side to the right. No check reads 1. It crosses the Z string on H00, H10 and H20 exactly once, so it is a logical X.",
      },
    ],
  },
};

export function ToyDecode({ scenario }: { scenario: Case }) {
  const { steps, caption } = CASES[scenario];
  const boundary = scenario === "boundary";
  const [chosen, setChosen] = useState(steps[0].id);
  const step = steps.find((s) => s.id === chosen) ?? steps[0];
  /* The syndrome the decoder was handed, until the last step shows what the
     checks read once the correction is in. */
  const lit = step.id === "net" ? flipped([...step.errors, ...step.correction]) : flipped(steps[0].errors);

  const draw = ({ width, narrow, id }: Frame) => {
    const u = narrow ? 104 : 128;
    const stub = boundary ? (narrow ? 62 : 80) : 0;
    const toy = toyFrame((width - 2 * u) / 2, 46, u, stub);
    const [x0, y0] = toy.vertex("N00");
    const size = narrow ? 24 : 28;
    const qubits = [...EDGES, ...(boundary ? HALF_EDGES : [])];
    const faces = boundary
      ? [x0 - stub, x0, x0 + u, x0 + 2 * u].flatMap((x, i) =>
          [0, 1].map((row) => ({ x, y: y0 + row * u, w: i === 0 || i === 3 ? stub : u })),
        )
      : step.id === "other"
        ? [{ x: x0 + u, y: y0, w: u }]
        : [];

    return {
      height: 46 + 2 * u + 40,
      content: (
        <>
          <CheckPatterns id={id} />
          {faces.map((f) => (
            <rect key={`${f.x}-${f.y}`} x={f.x} y={f.y} width={f.w} height={u} fill={checkFill(id, "X")} />
          ))}
          <ToyEdges toy={toy} halves={boundary} />
          <Correction toy={toy} qubits={step.correction} />
          {qubits
            .filter((q) => !step.errors.includes(q))
            .map((q) => {
              const [x, y] = toy.middle(q);
              return <circle key={q} cx={x} cy={y} r={step.correction.includes(q) ? 0 : 4} fill={COLOR.ink} />;
            })}
          {step.id === "net" &&
            step.named.map((q) => {
              const [x, y] = toy.middle(q);
              return (
                <circle
                  key={q}
                  cx={x}
                  cy={y}
                  r={q === "H10" ? size / 2 + 8 : 11}
                  fill="none"
                  stroke={COLOR.ink}
                  strokeWidth={STROKE.curve}
                />
              );
            })}
          <ToyErrors toy={toy} qubits={step.errors} size={size} />
          <ToyChecks toy={toy} lit={lit} r={narrow ? 11 : 13} />
          {step.named.map((q) => (
            <EdgeName key={q} toy={toy} qubit={q} clear={step.errors.includes(q) || step.id === "net" ? size / 2 : 6} />
          ))}
        </>
      ),
    };
  };

  return (
    <Figure panel className="not-prose" caption={caption}>
      <Segmented
        label="Step of the decoding"
        className="mb-3"
        options={steps.map((s) => ({ value: s.id, label: s.label }))}
        value={step.id}
        onChange={setChosen}
      />
      <FigureCanvas className="mx-auto max-w-[500px]" label={`The toy lattice. ${step.text}`} draw={draw} widths={[350, 500]} />
      <HeldText className="mt-4" texts={steps.map((s) => s.text)} current={steps.indexOf(step)} />
    </Figure>
  );
}
