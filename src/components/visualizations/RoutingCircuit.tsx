"use client";

import { Circuit, type CircuitColumn, type ColumnPlace } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";
import { Tex } from "@/components/figure/marks";

/* One interaction, named by its logical pair, on two neighboring wires. */
const pair = (top: number, label: string): CircuitColumn => ({ gate: "BOX", targets: [top, top + 1], label });
const swap = (top: number): CircuitColumn => ({ gate: "SWAP", targets: [top, top + 1] });

/** The identity mapping with walk-there-and-back routing: four SWAPs. */
const COLUMNS: readonly CircuitColumn[] = [
  pair(0, "01"),
  pair(1, "12"),
  pair(2, "23"),
  swap(0),
  pair(1, "02"),
  swap(0),
  swap(1),
  pair(2, "13"),
  swap(1),
];

/* After a SWAP, the logical qubit now on each of its wires: [column, wire, name]. */
const HOLDS: readonly (readonly [number, number, string])[] = [
  [3, 0, "q_1"],
  [3, 1, "q_0"],
  [5, 0, "q_0"],
  [5, 1, "q_1"],
  [6, 1, "q_2"],
  [6, 2, "q_1"],
  [8, 1, "q_1"],
  [8, 2, "q_2"],
];

const overlay = (at: (column: number) => ColumnPlace) => (
  <>
    {HOLDS.map(([column, wire, name]) => {
      const place = at(column);
      // `place.x` is the middle of the column.
      return (
        <Tex key={`${column}-${wire}`} x={place.x + 8} y={place.y(wire) - 9} halo="ground">
          {name}
        </Tex>
      );
    })}
  </>
);

export function RoutingCircuit() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          The five interactions on the four-qubit chain under the identity mapping, wires <var>P</var>₀ to <var>P</var>₃
          from the top, each starting with the logical qubit named at its left. A box is one interaction, named by its
          logical pair. The labels after a SWAP say which logical qubit a wire then holds; the second SWAP of each pair
          puts them back.
        </>
      }
    >
      <Circuit
        columns={COLUMNS}
        /* `tag` labels a wrapped second row by its physical qubit: the logical
           one it holds there is no longer the one it started with. */
        wires={[0, 1, 2, 3].map((q) => ({ in: `q_${q}`, tag: `P_${q}`, name: `physical qubit P${q}` }))}
        label="Routing the five interactions on a chain. SWAPs carry data next to its partner and back."
        overlay={overlay}
      />
    </Figure>
  );
}
