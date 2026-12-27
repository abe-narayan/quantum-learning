import { Circuit } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";

/** T on the data qubit by consuming one |T⟩: CNOT, measure the ancilla, S on a 1. */
export function MagicStateInjection() {
  return (
    <Figure
      className="not-prose"
      caption="Magic-state injection. The data qubit controls a CNOT onto the ancilla, which starts in |T⟩ and is then measured. S acts on the data only when the result is 1, and either way the data ends as T|ψ⟩, up to an overall phase. Each wire stands for one logical qubit, a whole patch."
    >
      <Circuit
        wires={[
          { in: "|ψ⟩", out: "T|ψ⟩", name: "data qubit" },
          { in: "|T⟩", name: "magic-state ancilla" },
        ]}
        columns={[
          { gate: "CNOT", targets: [0, 1] },
          { gate: "MEASURE", targets: [1] },
          { gate: "S", targets: [0], if: 1 },
        ]}
        label="Magic-state injection of a T gate"
      />
    </Figure>
  );
}
