import { StaticCircuitDiagram } from "./StaticCircuitDiagram";

/**
 * One oracle call on its two registers. Here and not in the MDX because "U_f"
 * is math that only the circuit typesets.
 */
export function OracleQueryCircuit() {
  return (
    <StaticCircuitDiagram
      wires={[
        { in: "|x⟩", out: "|x⟩", name: "the input register" },
        { in: "|y⟩", out: "|y ⊕ f(x)⟩", name: "the output qubit" },
      ]}
      instructions={[{ gate: "BOX", targets: [0, 1], label: "U_f" }]}
      ariaLabel="One oracle query drawn as a box on two wires. The input ket x leaves the box as ket x, and the output ket y leaves as ket y XOR f of x."
      caption="One query to the oracle: the input leaves as it entered and the output qubit picks up f(x). The upper line stands for the whole n-qubit input register."
    />
  );
}
