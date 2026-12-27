"use client";

/*
 * Joint outcome probabilities of two qubits in the Z and X bases, for the Bell
 * pair, for coins that only fix a Z answer, and for |++⟩. The quantum rows come
 * from the Born rule (an H on each qubit before reading gives the X basis); the
 * coins are a classical model.
 */

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE, TEXT } from "@/components/figure/spec";
import { applyCNOT, applySingleQubitGate, HADAMARD } from "@/lib/quantum/gates";
import { StateVector } from "@/lib/quantum/state";

const both = (state: StateVector) =>
  applySingleQubitGate(applySingleQubitGate(state, HADAMARD, 0), HADAMARD, 1);

const BELL = applyCNOT(applySingleQubitGate(StateVector.zero(2), HADAMARD, 0), 0, 1);
const PLUS_PLUS = both(StateVector.zero(2));

/* Probabilities in the order 00, 01, 10, 11 (qubit 0 first). */
const CASES = [
  { words: "Bell pair", ket: "|Φ⁺⟩", z: BELL.probabilities(), x: both(BELL).probabilities() },
  { words: "Coins, Z answer only", ket: "", z: [0.5, 0, 0, 0.5], x: [0.25, 0.25, 0.25, 0.25] },
  { words: "Product state", ket: "|++⟩", z: PLUS_PLUS.probabilities(), x: both(PLUS_PLUS).probabilities() },
];

const shown = (p: number) => (p < 1e-9 ? "0" : p > 1 - 1e-9 ? "1" : p > 0.4 ? "1/2" : "1/4");

/* The strip for the row names, left of each table. */
const SIDE = 24;
const BETWEEN = 16;
/* Cell height, and the largest square: the number sits below it. */
const ROW = 76;
const SQUARE = 48;
/* Head of a table (basis and column names), and of a preparation. */
const HEAD = 46;
const NAME = 24;
const TABLE = HEAD + 2 * ROW + 4;
const WIDE = 600;

function Table({ x, y, cell, basis, values }: { x: number; y: number; cell: number; basis: "Z" | "X"; values: number[] }) {
  const left = x + SIDE;
  const top = y + HEAD;
  const names = basis === "Z" ? ["0", "1"] : ["+", "−"];
  const rule = { stroke: COLOR.ink, strokeWidth: STROKE.line };
  return (
    <g>
      <Label x={left + cell} y={y + 14} anchor="middle">
        {basis} basis
      </Label>
      {names.map((name, i) => (
        <g key={name}>
          <Label x={left + (i + 0.5) * cell} y={top - 8} anchor="middle" muted>
            {name}
          </Label>
          <Label x={left - 8} y={top + i * ROW + SQUARE / 2 + 12} anchor="end" muted>
            {name}
          </Label>
        </g>
      ))}
      {values.map((p, i) => {
        const cx = left + ((i % 2) + 0.5) * cell;
        const cellTop = top + Math.floor(i / 2) * ROW;
        /* The area of the square is the probability. */
        const side = Math.sqrt(p) * SQUARE;
        const cy = cellTop + 6 + SQUARE / 2;
        return (
          <g key={i}>
            {p > 1e-9 && (
              <rect x={cx - side / 2} y={cy - side / 2} width={side} height={side} fill={COLOR.fill2} />
            )}
            <Label x={cx} y={cellTop + ROW - 6} anchor="middle" muted={p < 1e-9}>
              {shown(p)}
            </Label>
          </g>
        );
      })}
      <rect x={left} y={top} width={2 * cell} height={2 * ROW} fill="none" {...rule} />
      <path d={`M${left + cell} ${top}v${2 * ROW}M${left} ${top + ROW}h${2 * cell}`} {...rule} />
    </g>
  );
}

function CaseName({ x, y, words, ket }: { x: number; y: number; words: string; ket: string }) {
  return (
    <Label x={x} y={y}>
      <tspan fontWeight={600}>{words}</tspan>
      {ket && <tspan style={{ fontFamily: "var(--serif)", fontSize: TEXT.math }}>{` ${ket}`}</tspan>}
    </Label>
  );
}

/*
 * Wide: one column for each preparation, Z above X. Narrow: one block for each
 * preparation, Z beside X.
 */
function draw({ width }: Frame) {
  if (width >= WIDE) {
    const cell = Math.min(96, Math.floor((width - 80 - 3 * SIDE) / 6));
    const column = SIDE + 2 * cell;
    const gap = Math.min(56, (width - 3 * column) / 2);
    return {
      height: NAME + 2 * TABLE + 14,
      content: (
        <>
          {CASES.map(({ words, ket, z, x }, i) => {
            const gx = i * (column + gap);
            return (
              <g key={words}>
                <CaseName x={gx + SIDE} y={16} words={words} ket={ket} />
                <Table x={gx} y={NAME} cell={cell} basis="Z" values={z} />
                <Table x={gx} y={NAME + TABLE + 14} cell={cell} basis="X" values={x} />
              </g>
            );
          })}
        </>
      ),
    };
  }
  const cell = Math.min(72, Math.floor((width - BETWEEN - 2 * SIDE) / 4));
  const table = SIDE + 2 * cell;
  const block = NAME + TABLE;
  return {
    height: 3 * block + 2 * 22,
    content: (
      <>
        {CASES.map(({ words, ket, z, x }, i) => {
          const gy = i * (block + 22);
          return (
            <g key={words}>
              <CaseName x={SIDE} y={gy + 16} words={words} ket={ket} />
              <Table x={0} y={gy + NAME} cell={cell} basis="Z" values={z} />
              <Table x={table + BETWEEN} y={gy + NAME} cell={cell} basis="X" values={x} />
            </g>
          );
        })}
      </>
    ),
  };
}

export function JointOutcomeTables() {
  return (
    <Figure
      className="not-prose"
      caption="Probability of each joint result when both qubits are read in the same basis: rows are qubit 0’s result, columns qubit 1’s, and each square’s area is its probability. The coins in the middle are a classical model that fixes only the Z answer and gives independent random answers when asked for X."
    >
      <FigureCanvas
        widths={[350, 800]}
        wideFrom={WIDE}
        label="Three pairs of two by two tables of joint probabilities. Bell pair: equal results, one half each, in the Z basis and again in the X basis. Coins that fix only a Z answer: equal results one half each in Z, but all four results one quarter in X. Product state plus plus: all four one quarter in Z, and plus plus with certainty in X."
        draw={draw}
      />
    </Figure>
  );
}
