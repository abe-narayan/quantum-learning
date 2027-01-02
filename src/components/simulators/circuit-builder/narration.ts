import { applyInstruction } from "@/lib/quantum/circuitBuilder";
import type { StateVector } from "@/lib/quantum/state";
import { formatGates, isTwoQubit, MAX_GATES, sameCircuit, SETUPS, type Circuit, type GateName, type Placed } from "./model";
import { entangledQubits } from "./separability";

const TINY = 1e-9;

export function gateName({ gate, targets }: Pick<Placed, "gate" | "targets">): string {
  const [a, b] = targets;
  if (gate === "CNOT") return `CNOT from q${a} to q${b}`;
  if (gate === "CZ") return `CZ on q${a} and q${b}`;
  if (gate === "SWAP") return `SWAP of q${a} and q${b}`;
  return gate === "MEASURE" ? `measuring q${a}` : `${gate} on q${a}`;
}

/** "50%", "12.5%", and never "0%" for a chance that is there. */
export function percent(p: number) {
  if (p > TINY && p < 0.0005) return "<0.1%";
  return `${Number((100 * p).toFixed(1))}%`;
}

const join = (items: readonly string[], last = "and") =>
  items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} ${last} ${items[items.length - 1]}`;

export const entangledText = (qubits: readonly number[]) =>
  qubits.length === 0 ? "none" : qubits.length === 3 ? "all three" : join(qubits.map((q) => `q${q}`));

/** What measuring every qubit could give. */
function results(state: StateVector): string {
  const found = state
    .probabilities()
    .map((p, i) => ({ p, name: state.basisLabel(i) }))
    .filter(({ p }) => p > TINY);
  if (found.length === 1) return `${found[0].name} for certain`;
  if (found.every(({ p }) => Math.abs(p - found[0].p) < TINY)) {
    const each = `${percent(found[0].p)} each`;
    return found.length > 4
      ? `one of ${found.length} results, ${each}`
      : `${join(found.map((f) => f.name), "or")}, ${each}`;
  }
  return found.length > 4
    ? `one of ${found.length} results`
    : join(found.map((f) => `${f.name} (${percent(f.p)})`), "or");
}

/** What the last gate did to the state. */
function effect(gate: Placed, before: StateVector, after: StateVector, bit: 0 | 1 | undefined): string {
  const name = gateName(gate);
  const Name = name[0].toUpperCase() + name.slice(1);
  const moved = after.amplitudes.some(
    (a, i) => Math.hypot(a.re - before.amplitudes[i].re, a.im - before.amplitudes[i].im) > TINY,
  );
  if (bit !== undefined) {
    const q = gate.targets[0];
    if (!moved) return `${Name} read ${bit}. That was certain, and the state didn't change.`;
    const p = before
      .probabilities()
      .reduce((sum, chance, i) => sum + (before.basisLabel(i)[q] === `${bit}` ? chance : 0), 0);
    return `${Name} read ${bit}, which had a ${percent(p)} chance. Every result with ${1 - bit} for q${q} is gone.`;
  }
  if (!moved) return `${Name} changed no amplitude here.`;

  const was = entangledQubits(before);
  const is = entangledQubits(after);
  if (is.length > was.length) {
    return `${Name} left ${entangledText(is)} entangled: the state can't be written as one state for each qubit.`;
  }
  if (is.length < was.length) {
    return is.length === 0
      ? `${Name} untangled the qubits, and each one has a state of its own again.`
      : `${Name} left only ${entangledText(is)} entangled.`;
  }
  const sameChances = after.probabilities().every((p, i) => Math.abs(p - before.probabilities()[i]) < TINY);
  if (sameChances) return `${Name} turned arrows on the dials and left every chance as it was.`;
  return `After ${name}, measuring every qubit would give ${results(after)}.`;
}

export type Scene = Circuit & {
  states: readonly StateVector[];
  bits: readonly (0 | 1 | undefined)[];
  step: number;
  /** The gate chosen for the next place. */
  armed: GateName;
  /** The first wire of a two-qubit gate that is half placed. */
  pending: number | null;
};

export function narrate(scene: Scene): { sentence: string; tryThis: string } {
  const { qubits, gates, states, bits, step, armed, pending } = scene;
  const zeros = "0".repeat(qubits);
  const sentence =
    step > 0
      ? effect(gates[step - 1], states[step - 1], states[step], bits[step - 1])
      : gates.length === 0
        ? `With no gates, the whole amplitude sits on |${zeros}⟩.`
        : `No gate has run yet, and the whole amplitude sits on |${zeros}⟩.`;

  if (pending !== null) {
    const second = armed === "CNOT" ? "target" : "second";
    return {
      sentence: `The ${armed} starts on q${pending}.`,
      tryThis: `Press a + box on the ${second} wire, or press the first one again to cancel.`,
    };
  }
  return { sentence, tryThis: nextMove(scene) };
}

const TELEPORT = SETUPS.find((s) => s.id === "teleport")!.gates;

/** What to do next with the Teleport setup, or with anything built on it. Null elsewhere. */
function teleportMove({ gates, states, step }: Scene): string | null {
  const start = TELEPORT.length;
  if (gates.length < start || formatGates(gates.slice(0, start)) !== formatGates(TELEPORT)) return null;

  // The message is what the first three gates leave on q0: α on |000⟩ and β on |100⟩.
  const [alpha, beta] = [states[3].amplitudes[0], states[3].amplitudes[4]];
  const chances = `${percent(alpha.magnitudeSquared())} for 0 and ${percent(beta.magnitudeSquared())} for 1`;
  if (step < gates.length) {
    if (step === 0) return "The first three gates make a message on q0. Press Step to run H on q0.";
    return step === 3 ? "q0 now holds the message to send. Press Step to run H on q1." : null;
  }

  /** Whether q2 is in the message state: the chance of finding it there, summed over q0 and q1. */
  const holds = (state: StateVector) => {
    let found = 0;
    for (let i = 0; i < state.amplitudes.length; i += 2) {
      const [zero, one] = [state.amplitudes[i], state.amplitudes[i + 1]];
      found += alpha.conjugate().mul(zero).add(beta.conjugate().mul(one)).magnitudeSquared();
    }
    return found > 1 - TINY;
  };

  const after = gates.slice(start);
  /** 0 or 1 if the gate is a meter on that wire. */
  const metered = ({ gate, targets }: Placed) => (gate === "MEASURE" && targets[0] < 2 ? targets[0] : undefined);
  if (after.length === 0)
    return "Measure q0 and then q1: pick Measure above the circuit and press the + box on each of those two wires. See what q2 is left in.";
  const first = metered(after[0]);
  if (first === undefined) return null;
  if (after.length === 1) return `Now measure q${1 - first}.`;
  if (metered(after[1]) !== 1 - first) return null;
  if (holds(states[step])) return `q2 now holds the message that was on q0, ${chances}.`;
  if (after.length === 2) return "Put X on q2 if q1 read 1, then Z if q0 read 1.";
  if (gates.length >= MAX_GATES) return null;
  const fix = (["X", "Z"] as const).find((gate) => holds(applyInstruction(states[step], { gate, targets: [2] })));
  return fix ? `Put ${fix} on q2 to get the message back.` : null;
}

const BELL = SETUPS.find((s) => s.id === "bell")!.gates;

/** After the Bell pair and a Z, whose mark no chance shows yet, the two H gates that show it. */
function markedBellMove({ qubits, gates }: Scene): string | null {
  const rest = gates.slice(BELL.length);
  if (qubits !== 2 || formatGates(gates.slice(0, BELL.length)) !== formatGates(BELL) || rest[0]?.gate !== "Z") {
    return null;
  }
  const [, h, ...more] = rest;
  if (!h) return "Now add H on q0 and on q1. Without the Z, those two gates would leave only 00 and 11.";
  if (h.gate !== "H" || more.length) return null;
  return `Now add H on q${1 - h.targets[0]}. Without the Z, H on both wires would leave only 00 and 11.`;
}

function nextMove(scene: Scene): string {
  const { qubits, gates, step, armed } = scene;
  if (gates.length === 0) return "Pick a gate above the circuit, then press a + box on a wire.";
  const measured = new Set(gates.filter((g) => g.gate === "MEASURE").map((g) => g.targets[0]));
  const free = Array.from({ length: qubits }, (_, q) => q).filter((q) => !measured.has(q));
  // With one wire left, a two-qubit gate has no + box, so say why.
  if (isTwoQubit(armed) && free.length === 1 && gates.length < MAX_GATES) {
    return `A ${armed} needs two unmeasured wires. Pick a one-qubit gate, or clear the circuit.`;
  }
  const teleport = teleportMove(scene);
  if (teleport) return teleport;
  if (step < gates.length) {
    const next = gates[step];
    return `Press Step to ${next.gate === "MEASURE" ? `measure q${next.targets[0]}` : `run ${gateName(next)}`}.`;
  }
  if (free.length === 0) return "Every wire has been measured. Clear the circuit to build another.";
  if (gates.length >= MAX_GATES) return "The circuit is full. Remove the last gate to add another.";
  const setup = SETUPS.find((s) => sameCircuit(s, { qubits, gates }))?.id;
  if (setup === "bell" || setup === "ghz") return "Add Z on any wire and watch which arrow turns.";
  const marked = markedBellMove(scene);
  if (marked) return marked;
  if (free.length === 1) return `Add a gate on q${free[0]}, or clear the circuit.`;
  return gates.some((g) => isTwoQubit(g.gate))
    ? "Add another gate, or press a gate in the circuit to go back to it."
    : "Add a CNOT and see whether the qubits end up entangled.";
}
