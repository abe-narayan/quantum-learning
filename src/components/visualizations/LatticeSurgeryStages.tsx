"use client";

import { useState } from "react";
import { HeldText, Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Leader, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckPatterns, checkFill } from "./checkPatterns";
import { CheckDisc } from "./qecMarks";

/*
 * A rough merge of two small patches, in the coordinates of Surface Codes in
 * Depth: a data qubit where x + y is even, a Z (vertex) check where x is odd
 * and y even, an X (face) check where x is even and y odd. L1 is on x = 0..2,
 * L2 on x = 4..6, the gap column is x = 3, all on y = 0..4.
 *
 * Each patch: 8 data qubits and 7 generators, one logical qubit. Merging adds
 * the bridge qubits (3,1) and (3,3) and the Z checks (3,0), (3,2), (3,4), and
 * the four X checks beside the gap grow onto the bridge qubits: 18 qubits, 17
 * generators, one logical qubit. The three seam checks multiply to Z on L1's
 * x = 2 column times Z on L2's x = 4 column, which is Z_L1 Z_L2.
 */

type Site = readonly [x: number, y: number];
type Type = "X" | "Z";
type Stage = "before" | "merging" | "after";

const sites = (columns: readonly number[]): Site[] => columns.flatMap((x) => [0, 1, 2, 3, 4].map((y) => [x, y] as const));
const PATCHES = [
  [0, 1, 2],
  [4, 5, 6],
];
const even = ([x, y]: Site) => (x + y) % 2 === 0;

const DATA = PATCHES.flatMap((c) => sites(c).filter(even));
const BRIDGE = sites([3]).filter(even);
const PATCH_CHECKS = PATCHES.flatMap(([first, , last]) =>
  sites([first, first + 1, last])
    .filter((s) => !even(s))
    .map((site) => ({ site, type: (site[0] % 2 ? "Z" : "X") as Type, span: [first, last] as const })),
);
const SEAM = sites([3]).filter((s) => !even(s));

const READOUT: Record<Stage, string> = {
  before:
    "Two patches, each with 8 data qubits and 7 stabilizer generators, so one logical qubit each. 16 qubits and 14 generators encode 2 logical qubits. No stabilizer spans both patches.",
  merging:
    "The bridge qubits start in |+⟩, the three seam Z stabilizers switch on, and the four X stabilizers beside the gap grow onto the bridge qubits. 18 qubits and 17 generators encode 1 logical qubit. The product of the three seam outcomes is Z_L1 Z_L2, so it has been measured. X_L1 alone now anticommutes with the middle seam stabilizer, and only X_L1 X_L2 survives.",
  after:
    "The bridge qubits are measured in the X basis and discarded, the faces beside the gap shrink back to weight 3, and there are 2 logical qubits again. Z_L1 Z_L2 keeps the value the merge measured.",
};

/* "Z_L1" in the readout is set with a subscript. */
const subscripted = (text: string) =>
  text.split(/_(L[12])/).map((part, i) =>
    i % 2 ? (
      <sub key={i} className="text-[0.7em]">
        {part}
      </sub>
    ) : (
      part
    ),
  );

export function LatticeSurgeryStages() {
  const [stage, setStage] = useState<Stage>("before");
  const merging = stage === "merging";

  const draw = ({ width, narrow, id }: Frame) => {
    const u = narrow ? 52 : 84;
    const ox = (width - 6 * u) / 2;
    const oy = 46;
    const at = ([x, y]: Site): [number, number] => [ox + x * u, oy + y * u];
    const r = narrow ? 11 : 13;
    /* A check's diamond, cut off at its patch's edges (which move in a merge). */
    const tile = ([x, y]: Site, [from, to]: readonly [number, number]) => {
      const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
      const corners: Site[] = [
        [x, y - 1],
        [x + 1, y],
        [x, y + 1],
        [x - 1, y],
      ];
      return `M${corners.map(([i, j]) => at([clamp(i, from, to), clamp(j, 0, 4)]).join(" ")).join("L")}Z`;
    };
    const span = ([x]: Site, own: readonly [number, number], type: Type): readonly [number, number] => {
      if (!merging || type !== "X") return own;
      if (x === 2) return [own[0], 3];
      return x === 4 ? [3, own[1]] : own;
    };
    const bottom = oy + 4 * u;
    const line = (x1: number, x2: number, y: number) => (
      <line x1={at([x1, y])[0]} y1={at([x1, y])[1]} x2={at([x2, y])[0]} y2={at([x2, y])[1]} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
    );

    return {
      height: bottom + 74,
      content: (
        <>
          <CheckPatterns id={id} />
          <Label x={at([1, 0])[0]} y={oy - 24} anchor="middle">
            patch 1
          </Label>
          <Label x={at([5, 0])[0]} y={oy - 24} anchor="middle">
            patch 2
          </Label>
          {PATCH_CHECKS.map(({ site, type, span: own }) => (
            <path key={site.join()} d={tile(site, span(site, own, type))} fill={checkFill(id, type)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          ))}
          {merging &&
            SEAM.map((site) => (
              <path key={site.join()} d={tile(site, [2, 4])} fill={checkFill(id, "Z")} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
            ))}
          {/* Logical strings: Z down each patch's outer column, X across. */}
          {[0, 6].map((x) => (
            <line key={x} x1={at([x, 0])[0]} y1={oy} x2={at([x, 0])[0]} y2={bottom} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          ))}
          {merging ? (
            line(0, 6, 2)
          ) : (
            <>
              {line(0, 2, 2)}
              {line(4, 6, 2)}
            </>
          )}
          {PATCH_CHECKS.map(({ site, type }) => {
            const [x, y] = at(site);
            return <CheckDisc key={site.join()} x={x} y={y} reads={0} letter={type} r={r} />;
          })}
          {merging &&
            SEAM.map((site) => {
              const [x, y] = at(site);
              return <CheckDisc key={site.join()} x={x} y={y} reads={0} letter="Z" r={r} />;
            })}
          {DATA.map((site) => {
            const [x, y] = at(site);
            return <circle key={site.join()} cx={x} cy={y} r={6} fill={COLOR.ink} />;
          })}
          {BRIDGE.map((site) => {
            const [x, y] = at(site);
            return merging ? (
              <g key={site.join()}>
                <circle cx={x} cy={y} r={6} fill={COLOR.ink} />
                <circle cx={x} cy={y} r={11} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
              </g>
            ) : (
              <circle key={site.join()} cx={x} cy={y} r={6} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
            );
          })}
          <Tex x={at([0, 4])[0]} y={bottom + 28} anchor="middle">
            {"Z_{L1}"}
          </Tex>
          <Tex x={at([6, 4])[0]} y={bottom + 28} anchor="middle">
            {"Z_{L2}"}
          </Tex>
          {(merging ? ([[3, "X_{L1} X_{L2}"]] as const): ([[1, "X_{L1}"], [5, "X_{L2}"]] as const)).map(([x, name]) => (
            <Tex key={name} x={at([x, 2])[0]} y={at([x, 2])[1] - r - 8} anchor="middle" halo="ground">
              {name}
            </Tex>
          ))}
          <Label x={at([3, 0])[0]} y={bottom + 62} anchor="middle">
            {merging ? "bridge qubits (ringed)" : "bridge sites, unused (open)"}
          </Label>
          <Leader
            points={[
              [at([3, 0])[0] + 20, bottom + 44],
              [at([3, 3])[0] + 9, at([3, 3])[1] + 9],
            ]}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="A rough merge of two narrow patches. Dots are data qubits; Z stabilizers sit on level-lined tiles and X stabilizers on cross-hatched ones, and the seam stabilizers are outlined heavily. The gap is drawn as wide as one lattice step."
    >
      <Segmented
        label="Stage of the lattice surgery"
        className="mb-3 !grid-cols-3"
        options={[
          { value: "before", label: "Before" },
          { value: "merging", label: "Merging" },
          { value: "after", label: "After" },
        ]}
        value={stage}
        onChange={setStage}
      />
      <FigureCanvas
        shrink
        className="mx-auto max-w-[600px]"
        label={`Two patches side by side with the gap column between them. ${READOUT[stage].replaceAll("_", " ")}`}
        draw={draw}
        widths={[350, 600]}
      />
      <HeldText className="mt-4" texts={Object.values(READOUT).map(subscripted)} current={Object.keys(READOUT).indexOf(stage)} />
    </Figure>
  );
}
