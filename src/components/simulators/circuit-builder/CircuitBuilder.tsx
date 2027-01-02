"use client";

import { useEffect, useMemo, useState } from "react";
import { Readouts, Segmented } from "@/components/figure/controls";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { qubitMeasurementProbabilities } from "@/lib/quantum/measurement";
import { SimulatorFrame } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { Amplitudes } from "./Amplitudes";
import { CircuitPicture } from "./CircuitPicture";
import {
  formatGates,
  GATES,
  isTwoQubit,
  parseLink,
  run,
  sameCircuit,
  SETUPS,
  type Circuit,
  type GateName,
  type Placed,
} from "./model";
import { entangledText, gateName, narrate } from "./narration";
import { entangledQubits } from "./separability";

const STEP_MS = 900;
const PALETTE = GATES.map((gate) => ({ value: gate, label: gate === "MEASURE" ? "Measure" : gate }));

const opening = ({ qubits, gates, opensAt }: (typeof SETUPS)[number]) => ({ qubits, gates, step: opensAt });

export function CircuitBuilder() {
  const params = useUrlParams();
  const [start] = useState(() => parseLink(params) ?? opening(SETUPS[0]));
  /** What Reset goes back to: the link's circuit, or the last setup chosen. */
  const [home, setHome] = useState(start);
  const [circuit, setCircuit] = useState<Circuit>(start);
  const [step, setStep] = useState(start.step);
  const [armed, setArmed] = useState<GateName>("H");
  const [wire, setWire] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const { qubits, gates } = circuit;
  const { states, bits } = useMemo(() => run(qubits, gates), [qubits, gates]);
  const playing = running && !reducedMotion && step < gates.length;
  const link = useSimulatorLink("circuit-builder", {
    qc_n: String(qubits),
    qc: formatGates(gates),
    qc_step: String(step),
  });

  useEffect(() => {
    if (!playing) return;
    const timeout = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(timeout);
  }, [playing, step]);

  const seek = (next: number) => {
    setRunning(false);
    setStep(next);
  };
  const load = (next: Circuit, at: number) => {
    setCircuit(next);
    setWire(null);
    seek(at);
  };
  const edit = (next: Placed[]) => load({ qubits, gates: next }, next.length);
  /** A third wire keeps every gate. Taking it away drops the gates that touch it. */
  const resize = (next: Circuit["qubits"]) => {
    const fits = (gate: Placed) => gate.targets.every((t) => t < next);
    load({ qubits: next, gates: gates.filter(fits) }, gates.slice(0, step).filter(fits).length);
  };
  const choose = (next: typeof start) => {
    setHome(next);
    load(next, next.step);
  };

  const place = (q: number) => {
    if (isTwoQubit(armed)) {
      if (wire === null || wire === q) return setWire(wire === null ? q : null);
      return edit([...gates, { gate: armed, targets: [wire, q] } as Placed]);
    }
    if (armed !== "MEASURE") return edit([...gates, { gate: armed, targets: [q] } as Placed]);
    const [zero] = qubitMeasurementProbabilities(states[gates.length], q);
    edit([...gates, { gate: "MEASURE", targets: [q], ...(Math.random() >= zero && { outcome: 1 as const }) }]);
  };

  const { sentence, tryThis } = narrate({
    qubits,
    gates,
    states,
    bits,
    step,
    armed,
    pending: wire,
  });
  const chosen = SETUPS.find((s) => sameCircuit(s, circuit))?.id;

  return (
    <SimulatorFrame
      label="Circuit builder"
      picture={
        <div className="flex h-full flex-col justify-between gap-5 px-5 py-4 @min-[560px]:px-7 @min-[560px]:py-6">
          <Segmented
            label="Gate to place"
            options={PALETTE}
            value={armed}
            onChange={(gate) => {
              setArmed(gate);
              setWire(null);
            }}
            className="grid-cols-[repeat(4,1fr)_1.35fr] @min-[760px]:grid-cols-10 [&>button]:px-0 [&>button]:text-center [&>button]:font-semibold"
          />
          {/* The pull puts the wire names on the same edge as the gates above. Visible
              overflow: the knob's focus ring may reach past the drawing. */}
          {/* On a phone, room for three wires, so that choosing them moves no button. */}
          <div className="-ml-2.5 min-h-[240px] @min-[600px]:min-h-0 [&_svg]:block [&_svg]:overflow-visible">
            <CircuitPicture
              qubits={qubits}
              gates={gates}
              step={step}
              bits={bits}
              armed={armed}
              pending={wire}
              onPlace={place}
              onCancel={() => setWire(null)}
              onStep={seek}
            />
          </div>
          <div>
            <p className="mb-3 border-t border-rule pt-3 font-semibold">
              {step === 0 ? "State before the first gate" : `State after step ${step}: ${gateName(gates[step - 1])}`}
            </p>
            <Amplitudes state={states[step]} />
          </div>
        </div>
      }
      setups={
        <Segmented<string>
          label="Setup"
          options={SETUPS.map((s) => ({ value: s.id, label: s.label }))}
          value={chosen ?? ""}
          onChange={(id) => choose(opening(SETUPS.find((s) => s.id === id)!))}
          className="[&>button]:px-0 [&>button]:text-center"
        />
      }
      sliders={
        <>
          <div className="flex items-center justify-between gap-3">
            <span>Qubits</span>
            <Segmented
              label="Qubits"
              options={[
                { value: "2", label: "2" },
                { value: "3", label: "3" },
              ]}
              value={String(qubits)}
              onChange={(n) => Number(n) !== qubits && resize(n === "2" ? 2 : 3)}
              className="w-28 [&>button]:text-center"
            />
          </div>
          {/* aria-disabled, so that focus stays on the button as the circuit empties. */}
          <div className="flex flex-wrap gap-x-6 [&>[aria-disabled=true]]:text-ink-2 [&>[aria-disabled=true]]:no-underline">
            <button type="button" className="btn-text" aria-disabled={!gates.length} onClick={() => edit(gates.slice(0, -1))}>
              Remove last gate
            </button>
            <button type="button" className="btn-text" aria-disabled={!gates.length} onClick={() => edit([])}>
              Clear circuit
            </button>
          </div>
        </>
      }
      readouts={<Readouts items={[{ label: "Entangled", value: entangledText(entangledQubits(states[step])) }]} />}
      action={{
        label: reducedMotion ? "Advance" : playing ? "Pause" : "Play",
        disabled: !gates.length,
        onClick: () => {
          if (playing) return setRunning(false);
          const from = step >= gates.length ? 0 : step;
          setStep(reducedMotion ? from + 1 : from);
          setRunning(!reducedMotion);
        },
      }}
      step={{ onClick: () => seek(step + 1), disabled: step >= gates.length }}
      time={{
        label: "Step",
        value: step,
        max: Math.max(1, gates.length),
        text: gates.length ? `${step} of ${gates.length}` : "no gates",
        onChange: (next) => seek(Math.min(next, gates.length)),
      }}
      onReset={() => load(home, home.step)}
      link={link}
      playing={playing}
      sentence={sentence}
      tryThis={tryThis}
      units={
        <p>
          On a dial, the arrow&apos;s length is the size of the amplitude (the rim is 1) and its angle is the phase. The
          percentage is the chance of that result. Amplitudes are rounded to two places, and percentages use the
          unrounded values. The first digit of a ket is q0, the top wire.
        </p>
      }
    />
  );
}
