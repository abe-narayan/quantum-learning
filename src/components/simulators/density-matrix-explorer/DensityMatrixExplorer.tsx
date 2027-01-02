"use client";

import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { snapDegrees } from "@/components/figure/Dial";
import { blochStateFromAngles, densityMatrixToBlochVector } from "@/lib/quantum/bloch";
import { convexCombination, eigenvaluesHermitian2x2, pureStateDensityMatrix } from "@/lib/quantum/densityMatrix";
import { simulatorPath } from "@/lib/simulatorLinks";
import { SimulatorFrame } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { MixturePicture, readoutsOf, type State } from "./MixturePicture";
import {
  anglesFromDegrees,
  degreesFromAngles,
  degreesOf,
  fixed,
  linkedDegrees,
  otherEnd,
  radiusText,
  rim,
  weightAt,
  weightText,
  type Point,
} from "./model";
import { MIXTURE_PRESETS, type MixturePreset } from "./presets";

type Mix = {
  /** The two states, in degrees from |0⟩ toward |+⟩. */
  first: number;
  second: number;
  /** The weight on the first. */
  weight: number;
  /** Where the second recipe starts, or null when only one is shown. */
  other: number | null;
};

const fromPreset = (preset: MixturePreset): Mix => ({
  first: degreesFromAngles(preset.component1),
  second: degreesFromAngles(preset.component2),
  weight: preset.weight,
  other: preset.second ?? null,
});

/* Lessons start from a mix of |0⟩ and |1⟩ and tell the reader what to change;
   the simulator's own page opens where the matrix has coherences to show. */
const LESSON_MIX: Mix = { first: 0, second: 180, weight: 0.9, other: null };

const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

const presetOf = (mix: Mix) =>
  MIXTURE_PRESETS.find((preset) => {
    const { first, second, weight, other } = fromPreset(preset);
    return (
      apart(first, mix.first) < 0.1 &&
      apart(second, mix.second) < 0.1 &&
      Math.abs(weight - mix.weight) < 0.001 &&
      (other === null ? mix.other === null : mix.other !== null && apart(other, mix.other) < 0.1)
    );
  });

/** `?dm_t1=&dm_p1=&dm_t2=&dm_p2=&dm_w=` and `dm_b` for a second recipe; null if anything is missing or not a number. */
function linkedMix(params: { get(key: string): string | null }): Mix | null {
  const read = (key: string) => {
    const raw = params.get(key);
    return raw === null ? NaN : Number(raw);
  };
  const [t1, p1, t2, p2, weight] = ["dm_t1", "dm_p1", "dm_t2", "dm_p2", "dm_w"].map(read);
  if (![t1, p1, t2, p2, weight].every(Number.isFinite)) return null;
  /* An older link to a state off this slice (a y component) would draw another
     matrix than the one that was shared, so it is ignored. */
  if ([[t1, p1], [t2, p2]].some(([theta, phi]) => Math.abs(Math.sin(theta) * Math.sin(phi)) > 0.01)) return null;
  const state = (theta: number, phi: number) =>
    linkedDegrees(degreesFromAngles({ theta: Math.min(Math.PI, Math.max(0, theta)), phi }));
  const b = read("dm_b");
  return {
    first: state(t1, p1),
    second: state(t2, p2),
    weight: Math.min(1, Math.max(0, weight)),
    other: Number.isFinite(b) ? linkedDegrees((((b * 180) / Math.PI) % 360 + 360) % 360) : null,
  };
}

const pure = (degrees: number) => pureStateDensityMatrix(blochStateFromAngles(anglesFromDegrees(degrees)));

const psi = (index: number) => (
  <>
    <i>ψ</i>
    <sub>{index}</sub>
  </>
);
const chi = (index: number) => (
  <>
    <i>χ</i>
    <sub>{index}</sub>
  </>
);

export function DensityMatrixExplorer() {
  const params = useUrlParams();
  const onPage = usePathname() === simulatorPath("density-matrix-explorer");
  const [mix, setMix] = useState<Mix>(() => linkedMix(params) ?? (onPage ? fromPreset(MIXTURE_PRESETS[0]) : LESSON_MIX));
  /* What Reset goes back to. */
  const [chosen, setChosen] = useState(mix);
  const change = (patch: Partial<Mix>) => setMix((now) => ({ ...now, ...patch }));
  /* A click or a drag on an angle slider catches at the eighths of a turn,
     as the discs on the circle do. Arrow keys do not, or one step of 1° could
     never leave a mark. */
  const pointing = useRef(false);
  const released = () => {
    pointing.current = false;
  };
  const pointer = {
    onPointerDown: () => {
      pointing.current = true;
    },
    onPointerUp: released,
    onPointerCancel: released,
    onKeyDown: released,
  };
  const angle = (value: number) => (pointing.current ? snapDegrees(value) : value);

  const { first, second, weight, other } = mix;
  const rho = convexCombination([
    { probability: weight, density: pure(first) },
    { probability: 1 - weight, density: pure(second) },
  ]);
  const vector = densityMatrixToBlochVector(rho);
  const mixture: Point = [vector.x, vector.z];
  const radius = Math.hypot(...mixture);
  const isPure = eigenvaluesHermitian2x2(rho)[1] < 1e-9;
  const distinct = apart(first, second) > 0.01;

  const states: State[] = [
    { at: rim(first), weight, name: "ψ_1", onTurn: (degrees) => change({ first: degrees }) },
    { at: rim(second), weight: 1 - weight, name: "ψ_2", onTurn: (degrees) => change({ second: degrees }) },
  ];
  /* A pure state has no second recipe to draw. */
  const recipe = other === null || isPure ? null : otherEnd(mixture, rim(other));
  if (recipe) {
    states.push(
      { at: rim(other!), weight: recipe.weight, name: "χ_1", second: true, onTurn: (degrees) => change({ other: degrees }) },
      {
        at: recipe.end,
        weight: 1 - recipe.weight,
        name: "χ_2",
        second: true,
        onTurn: (degrees) => change({ other: degreesOf(otherEnd(mixture, rim(degrees)).end) }),
      },
    );
  }
  const recipeInWords = recipe
    ? ` Second recipe: χ1 at ${Math.round(other!)} degrees has weight ${weightText(recipe.weight)}, χ2 at ${Math.round(degreesOf(recipe.end))} degrees has weight ${weightText(1 - recipe.weight)}.`
    : "";

  const linkFirst = anglesFromDegrees(first);
  const linkSecond = anglesFromDegrees(second);
  const link = useSimulatorLink("density-matrix-explorer", {
    dm_t1: linkFirst.theta.toFixed(3),
    dm_p1: linkFirst.phi.toFixed(3),
    dm_t2: linkSecond.theta.toFixed(3),
    dm_p2: linkSecond.phi.toFixed(3),
    dm_w: weight.toFixed(3),
    dm_b: other === null ? null : ((other * Math.PI) / 180).toFixed(3),
  });

  const sameRecipe = other !== null && (apart(other, first) < 0.5 || apart(other, second) < 0.5);

  const sentence = isPure ? (
    <>
      <i>ρ</i> is a pure state on the rim, with eigenvalues 1 and 0 and zero entropy.
      {other !== null && " A pure state has only one recipe."}
    </>
  ) : other !== null ? (
    sameRecipe ? (
      <>The dashed pair now lies on the solid one, so the two recipes are the same.</>
    ) : (
      <>
        The solid pair {psi(1)}, {psi(2)} and the dashed pair {chi(1)}, {chi(2)} use different states, and both give this{" "}
        <i>ρ</i>, so no measurement on the qubit can tell which pair was used.
      </>
    )
  ) : radius < 1e-6 ? (
    <>
      <i>ρ</i> is at the center, <i>I</i>/2. A measurement along any axis gives either result half the time.
    </>
  ) : (
    <>
      The weight is the chance that a state was prepared: here {psi(1)} with {weight.toFixed(2)}, otherwise {psi(2)}.{" "}
      <i>ρ</i> describes the qubit when you aren’t told which. It is their balance point, {radiusText(radius)} of the way
      from the center to the rim.
    </>
  );

  const tryThis = isPure ? (
    distinct ? (
      <>
        Move the weight on {psi(1)} away from 0 and 1 to mix the two states.
      </>
    ) : (
      <>Turn one state away from the other.</>
    )
  ) : other !== null ? (
    <>
      Drag {chi(1)} around the rim and watch which numbers change.
    </>
  ) : (
    <>
      Drag <i>ρ</i> along the line and watch which entries of the matrix move.
    </>
  );

  return (
    <SimulatorFrame
      label="Mixed states: the density matrix of one qubit"
      picture={
        <MixturePicture
          label={`Slice of the Bloch ball. ψ1 at ${Math.round(first)} degrees from |0⟩ has weight ${weight.toFixed(2)}, ψ2 at ${Math.round(second)} degrees has weight ${(1 - weight).toFixed(2)}. Their mixture is at x ${fixed(vector.x)}, z ${fixed(vector.z)}. Density matrix: first row ${fixed(rho.get(0, 0).re)}, ${fixed(rho.get(0, 1).re)}; second row ${fixed(rho.get(1, 0).re)}, ${fixed(rho.get(1, 1).re)}.${recipeInWords}`}
          states={states}
          lines={recipe ? [[0, 1], [2, 3]] : [[0, 1]]}
          mixture={mixture}
          balance={
            distinct
              ? {
                  on: [0, 1],
                  valueText: `weight ${weight.toFixed(2)} on ψ1`,
                  onMove: (point) => change({ weight: weightAt(point, rim(first), rim(second)) }),
                  onNudge: (toward, _, fine) =>
                    change({
                      weight: Math.min(1, Math.max(0, Math.round((weight + toward * (fine ? 0.01 : 0.05)) * 100) / 100)),
                    }),
                }
              : undefined
          }
          rho={rho}
        />
      }
      setups={
        <Segmented
          label="Mixtures"
          value={presetOf(mix)?.id ?? ""}
          options={MIXTURE_PRESETS.map((preset) => ({ value: preset.id, label: preset.label }))}
          onChange={(id) => {
            const preset = MIXTURE_PRESETS.find((p) => p.id === id)!;
            setChosen(fromPreset(preset));
            setMix(fromPreset(preset));
          }}
        />
      }
      sliders={
        <>
          {/* The wrappers only hear how the slider is being moved. */}
          <div className="min-w-0" {...pointer}>
            <Slider
              label={<>{psi(1)}, from |0⟩</>}
              value={first}
              min={0}
              max={360}
              step={1}
              unit="°"
              onChange={(value) => change({ first: angle(value) })}
            />
          </div>
          <div className="min-w-0" {...pointer}>
            <Slider
              label={<>{psi(2)}, from |0⟩</>}
              value={second}
              min={0}
              max={360}
              step={1}
              unit="°"
              onChange={(value) => change({ second: angle(value) })}
            />
          </div>
          <Slider
            label={<>Weight on {psi(1)}</>}
            value={weight}
            min={0}
            max={1}
            step={0.01}
            format={(value) => value.toFixed(2)}
            endLabels={["0", "1"]}
            onChange={(value) => change({ weight: value })}
          />
        </>
      }
      readouts={<Readouts items={readoutsOf(rho)} />}
      onReset={() => setMix(chosen)}
      link={link}
      sentence={sentence}
      tryThis={tryThis}
      units={
        <p>
          Angles are in degrees from |0⟩ toward |+⟩, and entropy is in bits. The circle is the x–z slice of the Bloch
          ball, where every entry of <i>ρ</i> is real. The matrix is rounded to three decimals. The area of each disc is
          its weight.
        </p>
      }
    />
  );
}
