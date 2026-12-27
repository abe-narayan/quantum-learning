import { StaticCircuitDiagram } from "./StaticCircuitDiagram";

/*
 * The two query circuits of Quantum Algorithms I: Hadamards, one oracle call,
 * Hadamards on the input, measure the input. They are here and not in the MDX
 * because "U_f" is math that only the circuit typesets.
 */

const h = (q: number) => ({ gate: "H" as const, targets: [q] as [number] });
const read = (q: number) => ({ gate: "MEASURE" as const, targets: [q] as [number] });

/** Deutsch-Jozsa with three input wires and the ancilla. */
export function DeutschJozsaCircuit() {
  return (
    <StaticCircuitDiagram
      wires={[{ in: "|0⟩" }, { in: "|0⟩" }, { in: "|0⟩" }, { in: "|1⟩" }]}
      owners={[
        { name: "input", from: 0, to: 2 },
        { name: "ancilla", from: 3, to: 3 },
      ]}
      instructions={[
        [h(0), h(1), h(2), h(3)],
        { gate: "BOX", targets: [0, 1, 2, 3], label: "U_f" },
        [h(0), h(1), h(2)],
        [read(0), read(1), read(2)],
      ]}
      ariaLabel="The Deutsch-Jozsa circuit for three input bits: Hadamards on every wire, one call to the oracle, Hadamards on the three input wires, and a measurement of the input wires."
      caption="The one-query circuit, drawn for three input bits. For n bits the input register has n wires, each treated the same way. The ancilla is never measured."
    />
  );
}

/** Simon's circuit with two input wires and two output wires. */
export function SimonCircuit() {
  return (
    <StaticCircuitDiagram
      wires={[{ in: "|0⟩" }, { in: "|0⟩" }, { in: "|0⟩" }, { in: "|0⟩" }]}
      owners={[
        { name: "input", from: 0, to: 1 },
        { name: "output", from: 2, to: 3 },
      ]}
      instructions={[
        [h(0), h(1)],
        { gate: "BOX", targets: [0, 1, 2, 3], label: "U_f" },
        [h(0), h(1)],
        [read(0), read(1)],
      ]}
      ariaLabel="Simon’s circuit for two input bits: Hadamards on the two input wires, one call to the oracle across both registers, Hadamards on the input wires again, and a measurement of the input wires."
      caption="Simon’s circuit for n = 2. The oracle writes f(x) into the output register, which is never measured."
    />
  );
}
