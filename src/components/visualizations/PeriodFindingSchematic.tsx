import { Circuit, type CircuitColumn, type Wire } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";

/**
 * The period-finding circuit with t counting qubits: H on each, one controlled
 * multiplication by a^(2^(t−1−q)) per qubit q on the work register (drawn as one
 * wire), the QFT on the counting register, then its measurement.
 */
export function PeriodFindingSchematic({ t = 4 }: { t?: number }) {
  const counting = Array.from({ length: t }, (_, q) => q);
  const wires: Wire[] = [
    ...counting.map((q) => ({ in: "|0⟩", name: `counting qubit ${q}` })),
    { in: "|0001⟩", name: "the work register", tag: "work" },
  ];
  const columns: CircuitColumn[] = [
    counting.map((q) => ({ gate: "H", targets: [q] as [number] })),
    ...counting.map((q) => {
      const power = 2 ** (t - 1 - q);
      return { gate: "BOX" as const, targets: [t] as [number], control: q, label: power === 1 ? "×a" : `×a^{${power}}` };
    }),
    { gate: "BOX", targets: counting as [number, ...number[]], label: "QFT" },
    counting.map((q) => ({ gate: "MEASURE", targets: [q] as [number] })),
  ];

  return (
    <Figure
      className="not-prose"
      caption="The top four wires are the counting qubits, with q = 0 at the top. The bottom wire stands for the whole work register, which starts holding the number 1. Each × box multiplies it by that power of a, mod N, only when its control qubit is 1. The arithmetic inside those boxes is not drawn."
    >
      <Circuit
        wires={wires}
        columns={columns}
        label="Period-finding circuit: a Hadamard on each counting qubit, one controlled multiplication of the work register per counting qubit, the QFT on the counting register, then measurement."
      />
    </Figure>
  );
}
