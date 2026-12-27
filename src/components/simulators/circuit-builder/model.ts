import { applyInstruction, type GateInstruction } from "@/lib/quantum/circuitBuilder";
import { measureQubit, qubitMeasurementProbabilities } from "@/lib/quantum/measurement";
import { StateVector } from "@/lib/quantum/state";

export const GATES = ["H", "X", "Y", "Z", "S", "T", "CNOT", "CZ", "SWAP", "MEASURE"] as const;
export type GateName = (typeof GATES)[number];
export const isTwoQubit = (gate: string) => gate === "CNOT" || gate === "CZ" || gate === "SWAP";

/** A gate on the wires. A meter keeps the 1 it read (0 is left out), so that
    stepping back and forth, or opening a link, shows the same state. */
export type Placed = GateInstruction & { outcome?: 1 };

export type Circuit = { qubits: 2 | 3; gates: Placed[] };

/** As many as fit two rows of wires on a phone, with the empty place after them. */
export const MAX_GATES = 11;

const h = (q: number): Placed => ({ gate: "H", targets: [q] });
const cnot = (control: number, target: number): Placed => ({ gate: "CNOT", targets: [control, target] });

export type Setup = Circuit & { id: "bell" | "ghz" | "teleport"; label: string; opensAt: number };

export const SETUPS: readonly Setup[] = [
  // Opens after the H, so that what the CNOT does is still to be seen.
  { id: "bell", label: "Bell pair", qubits: 2, gates: [h(0), cnot(0, 1)], opensAt: 1 },
  { id: "ghz", label: "GHZ", qubits: 3, gates: [h(0), cnot(0, 1), cnot(0, 2)], opensAt: 0 },
  {
    id: "teleport",
    label: "Teleport",
    qubits: 3,
    // H, T, H put a message on q0 that is told apart from |0⟩ and |+⟩ by its chances (85% and 15%).
    gates: [h(0), { gate: "T", targets: [0] }, h(0), h(1), cnot(1, 2), cnot(0, 1), h(0)],
    opensAt: 0,
  },
];

/** A meter's outcome is the stored one, unless the state makes that impossible. */
export function run(qubits: number, gates: readonly Placed[]) {
  const states = [StateVector.zero(qubits)];
  const bits: (0 | 1 | undefined)[] = [];
  for (const gate of gates) {
    const before = states[states.length - 1];
    if (gate.gate !== "MEASURE") {
      states.push(applyInstruction(before, gate));
      bits.push(undefined);
      continue;
    }
    const chances = qubitMeasurementProbabilities(before, gate.targets[0]);
    const stored = gate.outcome ?? 0;
    const bit = chances[stored] > 1e-9 ? stored : stored === 0 ? 1 : 0;
    states.push(measureQubit(before, gate.targets[0], bit === 0 ? 0 : 1 - 1e-12).collapsed);
    bits.push(bit);
  }
  return { states, bits };
}

/** `H-0_CNOT-0-1_MEASURE-1-1`, or `none` when empty. */
export function formatGates(gates: readonly Placed[]): string {
  return gates.map((g) => [g.gate, ...g.targets, ...(g.outcome ? [1] : [])].join("-")).join("_") || "none";
}

/** Reads `?qc_n=&qc=&qc_step=`. Null if absent, or if any gate is not one the builder can place. */
export function parseLink(params: { get(key: string): string | null }): (Circuit & { step: number }) | null {
  const qubits = Number(params.get("qc_n"));
  const raw = params.get("qc");
  if ((qubits !== 2 && qubits !== 3) || raw === null) return null;
  const tokens = raw === "none" ? [] : raw.split("_");
  if (tokens.length > 4 * MAX_GATES) return null;
  const gates: Placed[] = [];
  for (const token of tokens) {
    const [gate, ...rest] = token.split("-");
    if (!(GATES as readonly string[]).includes(gate)) return null;
    const outcome = gate === "MEASURE" && rest.length === 2 ? rest.pop() : undefined;
    if (outcome !== undefined && outcome !== "0" && outcome !== "1") return null;
    const targets = rest.map(Number);
    if (targets.length !== (isTwoQubit(gate) ? 2 : 1) || new Set(targets).size !== targets.length) return null;
    if (!targets.every((t) => Number.isInteger(t) && t >= 0 && t < qubits)) return null;
    gates.push({ gate, targets, ...(outcome === "1" && { outcome: 1 }) } as Placed);
  }
  const rawStep = params.get("qc_step");
  const step = Number(rawStep);
  return {
    qubits,
    gates,
    step: rawStep === null || !Number.isInteger(step) ? gates.length : Math.min(gates.length, Math.max(0, step)),
  };
}

export const sameCircuit = (a: Circuit, b: Circuit) =>
  a.qubits === b.qubits && formatGates(a.gates) === formatGates(b.gates);
