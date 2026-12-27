"use client";

/*
 * SWAP as three CNOTs run on |10⟩, with the value of each wire written between
 * the gates. A CNOT on basis states is an XOR of the control into the target.
 */

import { Circuit, type ColumnPlace } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";
import { Tex } from "@/components/figure/marks";
import { COLOR } from "@/components/figure/spec";
import type { GateInstruction } from "@/lib/quantum/circuitBuilder";

const COLUMNS: GateInstruction[] = [
  { gate: "CNOT", targets: [0, 1] },
  { gate: "CNOT", targets: [1, 0] },
  { gate: "CNOT", targets: [0, 1] },
];

/** The two wires' values before the first gate and after each one. */
const VALUES = COLUMNS.reduce<number[][]>(
  (rows, { targets: [control, target] }) => {
    const next = [...rows[rows.length - 1]];
    next[target!] ^= next[control];
    return [...rows, next];
  },
  [[1, 0]],
);

const ket = (bit: number) => `|${bit}⟩`;
const color = (bit: number) => (bit === 0 ? COLOR.zero : COLOR.one);

/* The kit writes the first and last values; these are the two in between. */
function between(at: (column: number) => ColumnPlace) {
  return [1, 2].flatMap((k) =>
    VALUES[k].map((bit, q) => {
      const place = at(k);
      const x = place.x - place.width / 2;
      return (
        <g key={`${k}${q}`}>
          {/* Breaks the wire: a halo would leave it showing between the glyphs. */}
          <rect x={x - 14} y={place.y(q) - 12} width={28} height={24} fill={COLOR.ground} />
          <Tex x={x} y={place.y(q) + 6} anchor="middle" color={color(bit)}>
            {ket(bit)}
          </Tex>
        </g>
      );
    }),
  );
}

export function SwapTrace() {
  const read = VALUES.map((v) => `|${v.join("")}⟩`);
  return (
    <Figure
      className="not-prose"
      caption="SWAP on |10⟩ as three CNOTs. The kets on the wires are the values at that point, read from the top wire down. The third gate finds its control at 0 and changes nothing."
    >
      <Circuit
        wires={VALUES[0].map((bit, q) => ({ in: ket(bit), out: ket(VALUES[COLUMNS.length][q]) }))}
        columns={COLUMNS}
        overlay={between}
        label={`SWAP built from three CNOTs. The pair reads ${read[0]} at the start, ${read[1]} after the first gate, ${read[2]} after the second and ${read[3]} after the third.`}
      />
    </Figure>
  );
}
