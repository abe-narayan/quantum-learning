"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

export type Mapping = {
  name: string;
  /** Logical qubit index on P0, P1, P2, P3. */
  logical: readonly number[];
  /** CNOT-equivalent operations on couplers P0P1, P1P2, P2P3. */
  ops: readonly number[];
  success: number;
};

const R = 17;
const ROW = 140;

function draw(mappings: readonly Mapping[], errors: readonly number[], { width, narrow }: Frame) {
  const w = Math.min(width, 620);
  const x = (i: number) => R + 6 + (i * (w - 2 * R - 12)) / 3;
  return {
    height: ROW * mappings.length,
    content: (
      <>
        {mappings.map((m, row) => {
          const top = row * ROW;
          const y = top + 70;
          return (
            <g key={m.name}>
              <Label x={0} y={top + 18}>
                {m.name}: success {(m.success * 100).toFixed(2)}%
              </Label>
              {m.ops.map((ops, i) => (
                <g key={i}>
                  <line x1={x(i) + R} y1={y} x2={x(i + 1) - R} y2={y} stroke={COLOR.ink} strokeWidth={ops} />
                  <Label x={(x(i) + x(i + 1)) / 2} y={y - 12} anchor="middle">
                    {ops} ops
                  </Label>
                  <Label x={(x(i) + x(i + 1)) / 2} y={y + 26} anchor="middle" muted>
                    {(errors[i] * 100).toFixed(1)}%{narrow ? "" : " each"}
                  </Label>
                </g>
              ))}
              {m.logical.map((q, i) => (
                <g key={i}>
                  <circle cx={x(i)} cy={y} r={R} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
                  <Tex x={x(i)} y={y + 6} anchor="middle">{`q_${q}`}</Tex>
                  <Tex x={x(i)} y={y + 48} anchor="middle">{`P_${i}`}</Tex>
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
 * A four-qubit chain under two mappings, drawn to compare them: each coupler's
 * line is as thick as the operations it carries, with its error rate below.
 */
export function CouplerLoads({ mappings, errors }: { mappings: readonly Mapping[]; errors: readonly number[] }) {
  const described = mappings
    .map(
      (m) =>
        `${m.name}: couplers P0 to P1, P1 to P2 and P2 to P3 carry ${m.ops.join(", ")} operations, success ${(m.success * 100).toFixed(2)} percent.`,
    )
    .join(" ");

  return (
    <Figure
      className="not-prose"
      caption={
        <>
          Line thickness grows with the number of CNOT-equivalent operations on a coupler. The percentage under a coupler
          is its error per operation; P₀–P₁ is the worst.
        </>
      }
    >
      <FigureCanvas
        label={`A chain of four physical qubits drawn twice. ${described}`}
        widths={[310, 620]}
        draw={(frame) => draw(mappings, errors, frame)}
      />
    </Figure>
  );
}
