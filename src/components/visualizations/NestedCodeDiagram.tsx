"use client";

import { useState, type KeyboardEvent } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckDisc, ErrorSquare } from "./qecMarks";

type Pauli = "X" | "Z" | "Y";

/* The eight stabilizer generators of the Shor code: the qubits each acts on. */
const Z_CHECKS = [
  [0, 1],
  [1, 2],
  [3, 4],
  [4, 5],
  [6, 7],
  [7, 8],
];
const X_CHECKS = [
  [0, 1, 2, 3, 4, 5],
  [3, 4, 5, 6, 7, 8],
];

const SUB = "₀₁₂₃₄₅₆₇₈";
const zName = ([a, b]: number[]) => `Z${SUB[a]}Z${SUB[b]}`;
const X_NAMES = ["X₀…X₅", "X₃…X₈"];

const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

/** Which qubit each drawing puts where, and where the checks sit. */
function layout(narrow: boolean) {
  const qubit: Point[] = [];
  const zCheck: Point[] = [];
  const box: { x: number; y: number; width: number; height: number }[] = [];
  for (let g = 0; g < 3; g += 1) {
    const x0 = narrow ? 34 : 36 + g * 290;
    const y0 = narrow ? 34 + g * 176 : 34;
    for (let q = 0; q < 3; q += 1) qubit.push([x0 + q * 90, y0 + 92]);
    for (let c = 0; c < 2; c += 1) zCheck.push([x0 + 45 + c * 90, y0 + 38]);
    box.push({ x: x0 - 28, y: y0 - 8, width: 236, height: 148 });
  }
  const xCheck: Point[] = narrow
    ? [
        [310, 198],
        [310, 374],
      ]
    : [
        [271, 236],
        [561, 236],
      ];
  return { qubit, zCheck, box, xCheck };
}

/**
 * The nine qubits of the Shor code with all eight checks. The reader puts one
 * X, Z or Y error on a qubit and sees which checks read 1, computed from the
 * overlap of the error with each check.
 */
export function NestedCodeDiagram() {
  const [pauli, setPauli] = useState<Pauli>("Z");
  const [target, setTarget] = useState<number | null>(1);

  const flips = target !== null && pauli !== "Z";
  const phases = target !== null && pauli !== "X";
  const zReads = Z_CHECKS.map((q) => Number(flips && q.includes(target!)) as 0 | 1);
  const xReads = X_CHECKS.map((q) => Number(phases && q.includes(target!)) as 0 | 1);
  const lit = [
    ...Z_CHECKS.filter((_, i) => zReads[i]).map(zName),
    ...X_NAMES.filter((_, i) => xReads[i]),
  ];

  const group = target === null ? 0 : Math.floor(target / 3) + 1;
  const fix = [
    flips ? `X on qubit ${target}` : "",
    phases ? `Z on any one qubit of group ${group}` : "",
  ].filter(Boolean);
  const verdict =
    target === null
      ? "No error, and no check reads 1."
      : `${pauli} on qubit ${target}: ${list(lit)} ${lit.length === 1 ? "reads" : "read"} 1. Correction: apply ${fix.join(", then ")}.`;

  const toggle = (q: number) => setTarget(target === q ? null : q);

  const draw = ({ width, narrow }: Frame) => {
    const own = narrow ? 350 : 868;
    const left = Math.max(0, (width - own) / 2);
    const { qubit, zCheck, box, xCheck } = layout(narrow);
    const wire = { stroke: COLOR.ink, strokeWidth: STROKE.line, fill: "none" };

    return {
      height: narrow ? 528 : 278,
      content: (
        <g transform={`translate(${left} 0)`}>
          {box.map((b, g) => (
            <g key={g}>
              <rect {...b} {...wire} />
              <Label x={b.x + b.width / 2} y={b.y - 8} anchor="middle">{`group ${g + 1}`}</Label>
            </g>
          ))}

          {/* Each X check compares two neighboring groups. */}
          {xCheck.map(([x, y], i) => {
            const [a, b] = [box[i], box[i + 1]];
            const d = narrow
              ? `M${a.x + a.width} ${a.y + a.height - 20}H${x}V${y}M${b.x + b.width} ${b.y + 40}H${x}V${y}`
              : `M${a.x + a.width / 2 + 30} ${a.y + a.height}V${y}H${x}M${b.x + b.width / 2 - 30} ${b.y + b.height}V${y}H${x}`;
            return (
              <g key={i}>
                <path d={d} {...wire} />
                <CheckDisc x={x} y={y} reads={xReads[i]} />
                {/* Beside the disc on a phone, where the lines run through
                    the space above and below it. */}
                <Tex x={narrow ? x - 18 : x} y={narrow ? y + 6 : y + 36} anchor={narrow ? "end" : "middle"} size={16}>
                  {i === 0 ? "X_0…X_5" : "X_3…X_8"}
                </Tex>
              </g>
            );
          })}

          {Z_CHECKS.map(([a, b], i) => {
            const [x, y] = zCheck[i];
            return (
              <g key={i}>
                <path d={`M${qubit[a][0]} ${qubit[a][1]}L${x} ${y}L${qubit[b][0]} ${qubit[b][1]}`} {...wire} />
                <CheckDisc x={x} y={y} reads={zReads[i]} />
                <Tex x={x} y={y - 22} anchor="middle" size={16}>{`Z_${a}Z_${b}`}</Tex>
              </g>
            );
          })}

          {qubit.map(([x, y], q) => {
            const on = target === q;
            return (
              <g
                key={q}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={on ? `Qubit ${q}, has the ${pauli} error. Remove it.` : `Qubit ${q}: put a ${pauli} error here`}
                className="group cursor-pointer outline-none"
                onClick={() => toggle(q)}
                onKeyDown={(event: KeyboardEvent) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  toggle(q);
                }}
              >
                <circle cx={x} cy={y} r={22} fill="transparent" strokeWidth={3} className="group-focus-visible:stroke-ink" />
                {on ? (
                  <ErrorSquare x={x} y={y} letter={pauli} />
                ) : (
                  <circle cx={x} cy={y} r={7} fill={COLOR.ink} />
                )}
                {/* Below the 22px focus ring. */}
                <Label x={x} y={y + 40} anchor="middle" muted>
                  {q}
                </Label>
              </g>
            );
          })}
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Dots are the nine qubits. Each disc is a check and prints what it reads: the six ZZ checks compare neighbors inside a group, the two X checks compare neighboring groups. Lines show which qubits a check acts on, the X checks by whole group."
    >
      <Segmented
        label="Error type"
        className="mb-5 max-w-sm"
        options={[
          { value: "X", label: "X error" },
          { value: "Z", label: "Z error" },
          { value: "Y", label: "Y error" },
        ]}
        value={pauli}
        onChange={setPauli}
      />
      <FigureCanvas
        shrink
        role="group"
        label={`The Shor code: three groups of three qubits, six Z checks inside the groups and two X checks between them. ${verdict}`}
        draw={draw}
        widths={[350, 900]}
      />
      <p aria-live="polite" aria-atomic="true" className="mt-4 min-h-14">
        {verdict}
      </p>
    </Figure>
  );
}
