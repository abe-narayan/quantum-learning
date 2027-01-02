"use client";

import { useState } from "react";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { HADAMARD, PAULI_X, PAULI_Y, PAULI_Z, S_GATE, T_GATE, applyCNOT, applySingleQubitGate, applySwap } from "@/lib/quantum/gates";
import { measureQubit } from "@/lib/quantum/measurement";
import { StateVector } from "@/lib/quantum/state";
import { SimulatorFrame } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import {
  SETUPS,
  canSetPhase,
  chanceOfOne,
  concurrenceText,
  formatState,
  isEntangled,
  parseState,
  percent,
  phaseOf,
  shapeOf,
  withChance,
  withPhase11,
  type Measured,
  type SetupId,
  type Shape,
} from "./model";
import { describeState, qubitMeasurementNarration } from "./narration";
import { PairPicture } from "./PairPicture";

const GATES = [
  { id: "H", matrix: HADAMARD },
  { id: "X", matrix: PAULI_X },
  { id: "Y", matrix: PAULI_Y },
  { id: "Z", matrix: PAULI_Z },
  { id: "S", matrix: S_GATE },
  { id: "T", matrix: T_GATE },
];

const SETUP_OPTIONS = [
  { value: "product", label: "Product" },
  { value: "bell", label: "Bell pair" },
  { value: "partly", label: "Partly entangled" },
] as const;

type Pair = {
  psi: StateVector;
  shape: Shape;
  /** The setup on screen, until something changes it. */
  setup: SetupId | null;
  measured?: Measured & { text: string };
};

const open = (psi: StateVector, setup: SetupId | null = null): Pair => ({ psi, shape: shapeOf(psi), setup });

const GATE_GROUP = "flex overflow-hidden rounded-[3px] border border-ink";
const GATE =
  "h-11 min-w-[min(2.5rem,40px)] flex-1 border-l border-ink font-semibold first:border-l-0 focus-visible:-outline-offset-4 active:bg-ink active:text-panel";

export function TwoQubitExplorer({
  start = "partly",
}: {
  /** The state a lesson opens on. "zero" is |00⟩. */
  start?: SetupId | "zero";
}) {
  const params = useUrlParams();
  const [pair, setPair] = useState<Pair>(() => {
    const linked = parseState(params);
    if (!linked) return start === "zero" ? open(StateVector.zero(2)) : open(SETUPS[start], start);
    const setup = SETUP_OPTIONS.find(({ value }) => formatState(SETUPS[value]) === formatState(linked));
    return open(linked, setup?.value);
  });
  const { psi } = pair;
  const link = useSimulatorLink("two-qubit-explorer", { tq: formatState(psi) });

  const change = (next: StateVector) => setPair(open(next));
  const gate = (matrix: (typeof GATES)[number]["matrix"], qubit: 0 | 1) => change(applySingleQubitGate(psi, matrix, qubit));
  const drag = (qubit: 0 | 1, p: number) => setPair({ ...withChance(pair.shape, qubit, p), setup: null });

  const measure = (qubit: 0 | 1) => {
    const result = measureQubit(psi, qubit);
    const other = qubit === 0 ? 1 : 0;
    setPair({
      ...open(result.collapsed),
      measured: { qubit, outcome: result.outcome, before: chanceOfOne(psi, other), text: qubitMeasurementNarration(psi, result) },
    });
  };

  const [one0, one1] = [chanceOfOne(psi, 0), chanceOfOne(psi, 1)];
  const entangled = isEntangled(psi);
  const [sure0, sure1] = [one0, one1].map((p) => p < 1e-9 || p > 1 - 1e-9);
  const phase = canSetPhase(psi) ? Math.round((phaseOf(psi, 3)! * 180) / Math.PI) % 360 : null;
  const empty11 = psi.amplitudes[3].magnitude() <= 1e-6;
  const p = psi.probabilities();

  const tryThis = pair.measured
    ? "Choose a starting state again before each run, and keep a count of what you get."
    : sure0 && sure1
      ? "Press H on qubit 0, then CNOT, and compare the three bars."
      : sure1
        ? "Press CNOT and compare the three bars."
        : sure0
          ? "Press H on qubit 0, then measure it."
          : "Measure qubit 0 and compare qubit 1’s chance with and without hearing the result.";

  const chanceSlider = (qubit: 0 | 1, value: number) => (
    <Slider
      label={`Qubit ${qubit} reads 1`}
      value={Math.round(value * 100)}
      min={0}
      max={100}
      step={1}
      // The chance itself: the slider's whole number would print "0%" for 0.4%.
      format={() => percent(value)}
      endLabels={["never", "always"]}
      onChange={(v) => drag(qubit, v / 100)}
    />
  );

  return (
    <SimulatorFrame
      label="Two-qubit states"
      picture={<PairPicture psi={psi} measured={pair.measured} onChance={drag} />}
      setups={
        <Segmented
          label="Starting state"
          options={SETUP_OPTIONS}
          value={pair.setup ?? ""}
          onChange={(value) => value && setPair(open(SETUPS[value], value))}
          // "Partly entangled" needs the widest column of the three.
          className="grid-cols-[1fr_1fr_1.3fr] [&>button]:px-1.5"
        />
      }
      sliders={
        <>
          {chanceSlider(0, one0)}
          {chanceSlider(1, one1)}
          <Slider
            label={
              <>
                Phase of <span className="font-serif">|11⟩</span>
              </>
            }
            value={phase ?? 0}
            min={0}
            max={359}
            step={1}
            format={(degrees) => (empty11 ? "no amplitude" : `${degrees}°`)}
            endLabels={["0°", "359°"]}
            disabled={phase === null}
            onChange={(degrees) => change(withPhase11(psi, degrees))}
          />
        </>
      }
      readouts={
        <Readouts
          items={[
            { label: "State", value: entangled ? "Entangled" : "Product" },
            { label: "Concurrence", value: concurrenceText(psi) },
            { label: "Both read alike", value: percent(p[0] + p[3]) },
          ]}
        />
      }
      action={{ label: "Measure qubit 0", onClick: () => measure(0) }}
      extra={
        <>
          <button type="button" className="btn-text" onClick={() => measure(1)}>
            Measure qubit 1
          </button>
          <div className="flex min-w-0 basis-full flex-wrap items-center gap-x-3 gap-y-1.5 @min-[880px]/sim:basis-auto">
            <div className="grid min-w-0 grow basis-70 grid-cols-[minmax(0,1fr)] gap-1.5 @min-[880px]/sim:grow-0 @min-[880px]/sim:basis-auto @min-[880px]/sim:grid-cols-none">
              {([0, 1] as const).map((qubit) => (
                // On the narrowest phones the gates go under their label.
                <div key={qubit} className="flex min-w-0 flex-wrap items-center gap-x-3">
                  {/* One width for both labels, so the two rows of gates line up. */}
                  <span className="min-w-14 whitespace-nowrap">qubit {qubit}</span>
                  <div role="group" aria-label={`Gates on qubit ${qubit}`} className={`${GATE_GROUP} min-w-0 grow flex-wrap`}>
                    {GATES.map(({ id, matrix }) => (
                      <button key={id} type="button" aria-label={`Apply ${id} to qubit ${qubit}`} className={GATE} onClick={() => gate(matrix, qubit)}>
                        {id}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 @min-[880px]/sim:flex-col">
              <div className={GATE_GROUP}>
                <button type="button" aria-label="Apply CNOT, control qubit 0, target qubit 1" className={`${GATE} px-3`} onClick={() => change(applyCNOT(psi, 0, 1))}>
                  CNOT
                </button>
              </div>
              <div className={GATE_GROUP}>
                <button type="button" aria-label="Apply SWAP" className={`${GATE} px-3`} onClick={() => change(applySwap(psi, 0, 1))}>
                  SWAP
                </button>
              </div>
            </div>
          </div>
        </>
      }
      onReset={() => setPair(open(StateVector.zero(2)))}
      link={link}
      sentence={pair.measured?.text ?? describeState(psi)}
      tryThis={tryThis}
      units={
        <p>
          A disc&rsquo;s area and a bar&rsquo;s length are chances. The number at the foot of a cell is its amplitude, and
          its dial shows the phase, counted from the first amplitude that isn&rsquo;t zero.
          {pair.measured && " The table and sliders now give the chances for someone who knows the result."} Moving a
          qubit&rsquo;s slider or handle sets up a new state. It keeps how the other qubit splits inside each row or
          column, which is why the other qubit&rsquo;s overall chance can move too. CNOT flips qubit 1 when qubit 0 is 1.
          Concurrence runs from 0 for a product state to 1 for a Bell pair. Reset returns to |00⟩.
        </p>
      }
    />
  );
}
