"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas } from "@/components/figure/FigureCanvas";
import { LABEL, drawSurfacePatch } from "./surfacePatchDraw";

/*
 * "map" names every qubit and stabilizer on the coordinate grid. "pair" keeps
 * the two stabilizers of the worked commutation check, x_B and z_C, and rings
 * the two qubits they share.
 */

const CAPTION = {
  map: "The distance-3 patch on its coordinate grid: 13 data qubits (dots), 6 X stabilizers on cross-hatched tiles and 6 Z stabilizers on level-lined tiles. Each stabilizer acts on the qubits at the corners of its tile. Tiles at an edge are cut in half, which is why those stabilizers have weight 3.",
  pair: "The two bulk stabilizers of the check below. Their tiles meet along one side, and the two ringed qubits at its ends belong to both.",
};

export function SurfacePatchMap({ view = "map" }: { view?: "map" | "pair" }) {
  return (
    <Figure className="not-prose" caption={CAPTION[view]}>
      <FigureCanvas label={LABEL[view]} draw={(frame) => drawSurfacePatch(view, frame)} widths={[350, view === "map" ? 560 : 420]} />
    </Figure>
  );
}
