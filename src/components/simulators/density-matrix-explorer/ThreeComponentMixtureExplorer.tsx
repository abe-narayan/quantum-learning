"use client";

import { useState } from "react";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { blochStateFromAngles, densityMatrixToBlochVector } from "@/lib/quantum/bloch";
import { convexCombination, eigenvaluesHermitian2x2, pureStateDensityMatrix } from "@/lib/quantum/densityMatrix";
import { SimulatorFrame } from "../shared/SimulatorFrame";
import { MixturePicture, readoutsOf } from "./MixturePicture";
import { anglesFromDegrees, fixed, radiusText, rim, triangleWeights, weightText, type Point } from "./model";

/* The ensemble of the lesson's worked example: |0⟩, |1⟩ and |+⟩. */
const [RHO_0, RHO_1, RHO_PLUS] = [0, 180, 90].map((degrees) =>
  pureStateDensityMatrix(blochStateFromAngles(anglesFromDegrees(degrees))),
);

/* The weight on |+⟩ is whatever these two leave over. */
const SETUPS = [
  { id: "worked-example", label: "Example", p0: 0.5, p1: 0.25 },
  { id: "equal-thirds", label: "Thirds", p0: 1 / 3, p1: 1 / 3 },
  { id: "pure-0", label: "Pure\u00a0|0⟩", p0: 1, p1: 0 },
];

export function ThreeComponentMixtureExplorer() {
  const [weights, setWeights] = useState({ p0: SETUPS[0].p0, p1: SETUPS[0].p1 });
  const [chosen, setChosen] = useState(SETUPS[0]);
  const p0 = weights.p0;
  const p1 = Math.min(weights.p1, 1 - p0);
  const plus = Math.max(0, 1 - p0 - p1);

  const rho = convexCombination([
    { probability: p0, density: RHO_0 },
    { probability: p1, density: RHO_1 },
    { probability: plus, density: RHO_PLUS },
  ]);
  const vector = densityMatrixToBlochVector(rho);
  const mixture: Point = [vector.x, vector.z];
  const radius = Math.hypot(...mixture);
  const isPure = eigenvaluesHermitian2x2(rho)[1] < 1e-9;
  const [w0, w1, wPlus] = [p0, p1, plus].map(weightText);
  const full = 1 - p0 <= 0;

  const sentence = isPure ? (
    <>
      All the weight is on one state, so <i>ρ</i> is pure and its point lies on the rim.
    </>
  ) : radius < 1e-6 ? (
    <>
      <i>ρ</i> is at the center, <i>I</i>/2. A measurement along any axis gives either result half the time.
    </>
  ) : (
    <>
      <i>ρ</i> is the balance point of |0⟩ with weight {w0}, |1⟩ with weight {w1} and |+⟩ with weight {wPlus}. It lies{" "}
      {radiusText(radius)} of the way from the center to the rim.
    </>
  );

  return (
    <SimulatorFrame
      label="Mixed states: a mixture of three states"
      picture={
        <MixturePicture
          label={`Slice of the Bloch ball with |0⟩ at weight ${w0}, |1⟩ at weight ${w1} and |+⟩ at weight ${wPlus} at the corners of a triangle. Their mixture is at x ${fixed(vector.x)}, z ${fixed(vector.z)}. Density matrix: first row ${fixed(rho.get(0, 0).re)}, ${fixed(rho.get(0, 1).re)}; second row ${fixed(rho.get(1, 0).re)}, ${fixed(rho.get(1, 1).re)}.`}
          states={[
            { at: rim(0), weight: p0 },
            { at: rim(180), weight: p1 },
            { at: rim(90), weight: plus },
          ]}
          lines={[[0, 1], [1, 2], [2, 0]]}
          mixture={mixture}
          balance={{
            valueText: `weights ${w0} on |0⟩, ${w1} on |1⟩, ${wPlus} on |+⟩`,
            onMove: (point) => setWeights(triangleWeights(point)),
            onNudge: (dx, dz, fine) => {
              const step = fine ? 0.02 : 0.04;
              setWeights(triangleWeights([plus + dx * step, p0 - p1 + dz * step]));
            },
          }}
          rho={rho}
        />
      }
      setups={
        <Segmented
          label="Weights"
          value={SETUPS.find((s) => Math.abs(s.p0 - p0) < 1e-9 && Math.abs(s.p1 - p1) < 1e-9)?.id ?? ""}
          options={SETUPS.map((s) => ({ value: s.id, label: s.label }))}
          onChange={(id) => {
            const setup = SETUPS.find((s) => s.id === id)!;
            setChosen(setup);
            setWeights({ p0: setup.p0, p1: setup.p1 });
          }}
        />
      }
      sliders={
        <>
          <Slider
            label="Weight on |0⟩"
            value={p0}
            min={0}
            max={1}
            step={0.01}
            format={weightText}
            endLabels={["0.00", "1.00"]}
            onChange={(value) => setWeights({ p0: value, p1 })}
          />
          <div>
            <Slider
              label="Weight on |1⟩"
              value={p1}
              min={0}
              max={full ? 1 : 1 - p0}
              step={0.01}
              format={weightText}
              endLabels={["0.00", weightText(1 - p0)]}
              disabled={full}
              onChange={(value) => setWeights({ p0, p1: value })}
            />
            <p className="mt-2">
              Weight on |+⟩, the rest: <span className="font-semibold">{wPlus}</span>
            </p>
          </div>
        </>
      }
      readouts={<Readouts items={readoutsOf(rho)} />}
      onReset={() => setWeights({ p0: chosen.p0, p1: chosen.p1 })}
      sentence={sentence}
      tryThis={
        isPure ? (
          <>
            Drag <i>ρ</i> into the triangle to mix the states again.
          </>
        ) : plus < 0.005 ? (
          <>
            Drag <i>ρ</i> toward |+⟩ to give that state some weight.
          </>
        ) : (
          <>
            Drag <i>ρ</i> onto the line from |0⟩ to |1⟩ and the weight on |+⟩ drops to zero.
          </>
        )
      }
      units={
        <p>
          The three weights add to 1, and the area of each disc is its weight. The circle is the x–z slice of the Bloch
          ball. Entropy is in bits.
        </p>
      }
    />
  );
}
