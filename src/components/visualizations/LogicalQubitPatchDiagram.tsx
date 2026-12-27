"use client";

/**
 * One logical qubit as a distance-5 rotated surface-code patch: 25 data qubits
 * on a square grid, a check on every tile between them and a two-qubit check on
 * every other edge of the boundary. X checks on the top and bottom edges, Z
 * checks on the left and right: 12 of each, 24 in all, so one logical qubit.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckPatterns, checkFill } from "./checkPatterns";
import { CheckDisc } from "./qecMarks";

const D = 5;
const STEPS = [...Array(D - 1).keys()];

/* A tile by the grid cell it fills. Cells 0 to D - 2 are inside; -1 and D - 1
   are the half tiles of the boundary. */
type Check = { type: "X" | "Z"; i: number; j: number };

const CHECKS: Check[] = [
  ...STEPS.flatMap((j) => STEPS.map((i) => ({ type: (i + j) % 2 ? "Z" : "X", i, j }) as Check)),
  ...[1, 3].map((i) => ({ type: "X", i, j: -1 }) as Check),
  ...[0, 2].map((i) => ({ type: "X", i, j: D - 1 }) as Check),
  ...[0, 2].map((j) => ({ type: "Z", i: -1, j }) as Check),
  ...[1, 3].map((j) => ({ type: "Z", i: D - 1, j }) as Check),
];

function draw({ width, narrow, id }: Frame) {
  const u = narrow ? 56 : 68;
  const patch = D * u;
  const left = narrow ? (width - patch) / 2 : Math.max(0, (width - patch - 220) / 2);
  /* The first data qubit, half a tile in for the boundary checks. */
  const x = (i: number) => left + u / 2 + i * u;
  const y = (j: number) => u / 2 + j * u + 4;
  const r = u / 2;

  const tile = ({ i, j }: Check) => {
    if (j === -1) return `M${x(i)} ${y(0)}A${r} ${r} 0 0 1 ${x(i + 1)} ${y(0)}Z`;
    if (j === D - 1) return `M${x(i)} ${y(D - 1)}A${r} ${r} 0 0 0 ${x(i + 1)} ${y(D - 1)}Z`;
    if (i === -1) return `M${x(0)} ${y(j)}A${r} ${r} 0 0 0 ${x(0)} ${y(j + 1)}Z`;
    if (i === D - 1) return `M${x(D - 1)} ${y(j)}A${r} ${r} 0 0 1 ${x(D - 1)} ${y(j + 1)}Z`;
    return `M${x(i)} ${y(j)}h${u}v${u}h${-u}Z`;
  };
  /* The check qubit: the middle of its tile, or just outside the edge. */
  const centre = ({ i, j }: Check): [number, number] => [
    i === -1 ? x(0) - r * 0.45 : i === D - 1 ? x(D - 1) + r * 0.45 : x(i + 0.5),
    j === -1 ? y(0) - r * 0.45 : j === D - 1 ? y(D - 1) + r * 0.45 : y(j + 0.5),
  ];

  const keyLeft = narrow ? left + 8 : left + patch + 40;
  const keyTop = narrow ? patch + 40 : patch / 2 - 30;

  return {
    height: narrow ? patch + 124 : patch + 12,
    content: (
      <>
        <CheckPatterns id={id} />
        {CHECKS.map((check) => (
          <path
            key={`${check.i},${check.j}`}
            d={tile(check)}
            fill={checkFill(id, check.type)}
            stroke={COLOR.ink}
            strokeWidth={STROKE.line}
          />
        ))}
        {CHECKS.map((check) => {
          const [cx, cy] = centre(check);
          return <CheckDisc key={`${check.i},${check.j}`} x={cx} y={cy} reads={0} letter={check.type} r={11} />;
        })}
        {Array.from({ length: D * D }, (_, k) => (
          <circle key={k} cx={x(k % D)} cy={y(Math.floor(k / D))} r={7} fill={COLOR.ink} />
        ))}
        <circle cx={keyLeft + 11} cy={keyTop - 5} r={7} fill={COLOR.ink} />
        <Label x={keyLeft + 32} y={keyTop}>
          25 data qubits
        </Label>
        {(["X", "Z"] as const).map((type, k) => {
          const at = keyTop + 34 * (k + 1);
          return (
            <g key={type}>
              <CheckDisc x={keyLeft + 11} y={at - 5} reads={0} letter={type} r={11} />
              <Label x={keyLeft + 32} y={at}>
                {`12 ${type} check qubits`}
              </Label>
            </g>
          );
        })}
      </>
    ),
  };
}

export function LogicalQubitPatchDiagram({ ariaLabel }: { ariaLabel: string }) {
  return (
    <Figure
      className="not-prose"
      caption="One logical qubit in a distance-5 rotated surface-code patch, 49 physical qubits. Cross-hatched tiles are X checks and level-lined tiles are Z checks, each measured through the qubit marked on it. A useful logical qubit needs a much larger patch than this one."
    >
      <FigureCanvas label={ariaLabel} draw={draw} widths={[350, 640]} />
    </Figure>
  );
}
