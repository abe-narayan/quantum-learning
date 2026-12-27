import { CircuitStepper, type CircuitColumn } from "@/components/figure/Circuit";
import { MathHtml } from "@/lib/math/MathHtml";
import { renderMath } from "@/lib/math/renderMath.mjs";

const data = [0, 1, 2];
const h: CircuitColumn = data.map((q) => ({ gate: "H" as const, targets: [q] as [number] }));

/* The whole phase-flip cycle with a Z error on qubit 1. */
const COLUMNS: CircuitColumn[] = [
  { gate: "CNOT", targets: [0, 1] },
  { gate: "CNOT", targets: [0, 2] },
  h,
  { gate: "Z", targets: [1] },
  h,
  { gate: "CNOT", targets: [0, 3] },
  { gate: "CNOT", targets: [1, 3] },
  { gate: "CNOT", targets: [1, 4] },
  { gate: "CNOT", targets: [2, 4] },
  [
    { gate: "MEASURE", targets: [3] },
    { gate: "MEASURE", targets: [4] },
  ],
  { gate: "X", targets: [1] },
  h,
];

const cat = (a: string, b: string) => String.raw`\alpha|${a}\rangle+\beta|${b}\rangle`;
const signed = (a: string, b: string) => String.raw`\alpha|{${a}}\rangle+\beta|{${b}}\rangle`;
const with2 = (a: string) => String.raw`(${cat("010", "101")})|${a}\rangle`;

/* After k columns: what happened, and the state of the data (then the ancillas). */
const STATES: [string, string][] = [
  ["The data qubit, with two more data qubits and two ancillas at |0⟩.", String.raw`(\alpha|0\rangle+\beta|1\rangle)|00\rangle`],
  ["The first CNOT starts the bit-flip encoder.", cat("000", "110")],
  ["The second finishes it.", cat("000", "111")],
  ["Hadamards turn it into the phase-flip code word.", signed("+++", "---")],
  ["The error: Z on qubit 1 swaps + and − on that qubit.", signed("+-+", "-+-")],
  ["Hadamards rotate back. The phase error is now a bit flip.", cat("010", "101")],
  ["Ancilla 3 takes qubit 0.", String.raw`\alpha|010\rangle|00\rangle+\beta|101\rangle|10\rangle`],
  ["Ancilla 3 now holds qubit 0 ⊕ qubit 1, which is 1 in both terms.", String.raw`(${cat("010", "101")})|10\rangle`],
  ["Ancilla 4 takes qubit 1.", String.raw`\alpha|010\rangle|11\rangle+\beta|101\rangle|10\rangle`],
  ["Ancilla 4 now holds qubit 1 ⊕ qubit 2, again 1 in both terms.", with2("11")],
  ["The ancillas read 1 and 1 with certainty. The data is not measured.", with2("11")],
  ["The syndrome (1,1) names qubit 1, so apply X to it.", cat("000", "111")],
  ["Hadamards return the data to the phase-flip code word, with the error gone.", signed("+++", "---")],
];

/** The circuit of the phase-flip code, stepped through with one Z error. */
export function PhaseFlipStepper() {
  return (
    <div className="not-prose my-(--gap-figure)">
      <CircuitStepper
        wires={[
          { in: "|ψ⟩" },
          { in: "|0⟩" },
          { in: "|0⟩" },
          { in: "|0⟩", out: "s_1", name: "ancilla 3" },
          { in: "|0⟩", out: "s_2", name: "ancilla 4" },
        ]}
        columns={COLUMNS}
        stages={[
          { name: "encode", from: 0, to: 3 },
          { name: "error", from: 3, to: 4 },
          { name: "check", from: 5, to: 10 },
          { name: "fix", from: 10, to: 11 },
        ]}
        outcomes={{ 3: 1, 4: 1 }}
        label="The phase-flip code with a Z error on qubit 1."
        steps={STATES.map(([words, state], i) => (
          <div key={i}>
            <p>{words}</p>
            <MathHtml display html={renderMath(state, { display: true })} />
          </div>
        ))}
      />
    </div>
  );
}
