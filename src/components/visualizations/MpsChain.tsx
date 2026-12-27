"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const R = 18;

const line = (x1: number, y1: number, x2: number, y2: number, width: number = STROKE.line) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={width} />
);

const node = (x: number, y: number) => (
  <circle cx={x} cy={y} r={R} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
);

/* The state tensor with one leg per qubit, then the chain that equals it.
   The last two columns are sites 3 … n, with the middle elided. */
function general({ width, narrow }: Frame) {
  const names = narrow ? ["1", "2", null, "n"] : ["1", "2", "3", null, "n"];
  const w = Math.min(width, 640);
  const pad = 30;
  const x = (i: number) => pad + (i * (w - 2 * pad)) / (names.length - 1);
  const box = 22;
  const chain = 150;
  return {
    height: 222,
    content: (
      <>
        <rect x={x(0) - 22} y={box} width={x(names.length - 1) - x(0) + 44} height={32} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <Tex x={(x(0) + x(names.length - 1)) / 2} y={box + 22} anchor="middle">
          ψ
        </Tex>
        <Tex x={(x(0) + x(1)) / 2} y={112} anchor="middle" size={22}>
          =
        </Tex>
        {names.map((name, i) => {
          if (name === null) return null;
          return (
            <g key={name}>
              {line(x(i), box + 32, x(i), box + 52)}
              <Tex x={x(i)} y={box + 70} anchor="middle">{`i_{${name}}`}</Tex>
              {line(x(i), chain + R, x(i), chain + R + 22)}
              <Tex x={x(i)} y={chain + R + 42} anchor="middle">{`i_{${name}}`}</Tex>
            </g>
          );
        })}
        {names.slice(0, -1).map((name, i) => {
          const next = names[i + 1];
          const from = x(i) + (name === null ? 14 : R);
          const to = x(i + 1) - (next === null ? 14 : R);
          const bond = name === null ? "a_{n-1}" : `a_{${name}}`;
          return (
            <g key={i}>
              {line(from, chain, to, chain, STROKE.curve)}
              <Tex x={(from + to) / 2} y={chain - 10} anchor="middle">
                {bond}
              </Tex>
            </g>
          );
        })}
        {names.map((name, i) =>
          name === null ? (
            <g key="gap">
              {[-8, 0, 8].map((dx) => (
                <g key={dx}>
                  <circle cx={x(i) + dx} cy={chain} r={1.8} fill={COLOR.ink} />
                </g>
              ))}
            </g>
          ) : (
            <g key={name}>
              {node(x(i), chain)}
              <Tex x={x(i)} y={chain + 6} anchor="middle">
                A
              </Tex>
            </g>
          ),
        )}
      </>
    ),
  };
}

/* The three tensors of the GHZ state, with the shape of each. */
function ghz({ width }: Frame) {
  const w = Math.min(width, 520);
  const pad = 44;
  const x = (i: number) => pad + (i * (w - 2 * pad)) / 2;
  const chain = 66;
  const shapes = ["1 × 2 row", "2 × 2", "2 × 1 column"];
  const counts = ["4 numbers", "8 numbers", "4 numbers"];
  return {
    height: 178,
    content: (
      <>
        {[0, 1].map((i) => (
          <g key={i}>
            {line(x(i) + R, chain, x(i + 1) - R, chain, STROKE.curve)}
            <Tex x={(x(i) + x(i + 1)) / 2} y={chain - 10} anchor="middle">{`a_{${i + 1}}`}</Tex>
            <Label x={(x(i) + x(i + 1)) / 2} y={chain + 22} anchor="middle">
              0 or 1
            </Label>
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            {line(x(i), chain - R, x(i), chain - R - 22)}
            <Tex x={x(i)} y={chain - R - 28} anchor="middle">{`i_{${i + 1}}`}</Tex>
            {node(x(i), chain)}
            <Tex x={x(i)} y={chain + 6} anchor="middle">{`A_{${i + 1}}`}</Tex>
            <Label x={x(i)} y={chain + 62} anchor="middle">
              {shapes[i]}
            </Label>
            <Label x={x(i)} y={chain + 86} anchor="middle" muted>
              {counts[i]}
            </Label>
          </g>
        ))}
      </>
    ),
  };
}

/**
 * A matrix product state in tensor notation: nodes are tensors, open lines are
 * the qubit indices, and lines shared by two nodes are summed. `ghz` draws the
 * three tensors of the worked example with their shapes.
 */
export function MpsChain({ variant = "general" }: { variant?: "general" | "ghz" }) {
  const isGhz = variant === "ghz";
  return (
    <Figure
      className="not-prose"
      caption={
        isGhz ? (
          <>
            The GHZ chain. Each open line <var>i</var> takes the values 0 and 1, so each site holds two matrices, and each
            bond <var>a</var> takes two values.
          </>
        ) : (
          <>
            The state tensor with one leg per qubit (top) and the same state as a chain (bottom). A line between two
            tensors is an index that is summed over.
          </>
        )
      }
    >
      <FigureCanvas
        label={
          isGhz
            ? "A chain of three tensors A1, A2, A3 joined by two bonds that each take the values 0 and 1. A1 is a 1 by 2 row for each value of i1, A2 a 2 by 2 matrix, A3 a 2 by 1 column; they hold 4, 8 and 4 numbers."
            : "The n-qubit state drawn as one tensor with a leg for each qubit index i1 to in, equal to a chain of tensors A joined by bond indices a1, a2 and on to a n minus 1."
        }
        widths={isGhz ? [310, 520] : [310, 640]}
        draw={isGhz ? ghz : general}
      />
    </Figure>
  );
}
