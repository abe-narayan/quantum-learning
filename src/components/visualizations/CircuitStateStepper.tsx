import type { ReactNode } from "react";
import { CircuitStepper, type CircuitColumn, type CircuitProps } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";
import { runInstructions, type GateInstruction } from "@/lib/quantum/circuitBuilder";
import type { StateVector } from "@/lib/quantum/state";

type Props = {
  ariaLabel: string;
  owners?: CircuitProps["owners"];
  stages?: CircuitProps["stages"];
  outcomes?: CircuitProps["outcomes"];
} & (
  | {
      /** A gate list run from |0…0⟩. */
      numQubits: number;
      instructions: GateInstruction[];
      wires?: never;
      states?: never;
      names?: never;
    }
  | {
      /**
       * A protocol the gate list cannot express (another input, measurement,
       * classical control): the lesson computes the state before the first
       * column and after each one, and names each step.
       */
      numQubits?: never;
      instructions: readonly CircuitColumn[];
      wires: CircuitProps["wires"];
      states: readonly StateVector[];
      names: readonly string[];
    }
);

/**
 * A circuit walked one gate at a time, with the state it has made so far. A
 * server component: the states are computed here and only the stepper is sent.
 */
export function CircuitStateStepper(props: Props) {
  const { instructions, ariaLabel, owners, stages, outcomes } = props;
  const states =
    props.states ??
    Array.from({ length: instructions.length + 1 }, (_, k) =>
      runInstructions(props.numQubits, props.instructions.slice(0, k)),
    );

  return (
    <Figure className="not-prose">
      <CircuitStepper
        wires={props.wires ?? Array.from({ length: props.numQubits }, () => ({ in: "|0⟩" }))}
        columns={instructions}
        owners={owners}
        stages={stages}
        outcomes={outcomes}
        label={ariaLabel}
        steps={states.map((state, k) => (
          <Step
            key={k}
            state={state}
            name={props.names?.[k] ?? (k ? stepName(props.instructions[k - 1] as GateInstruction) : "Input state")}
            when={k ? when(instructions[k - 1]) : "State before the first gate"}
          />
        ))}
      />
    </Figure>
  );
}

/* Not the kit's `describeColumn`: a server component cannot call into a client module. */
function stepName({ gate, targets: [a, b] }: GateInstruction) {
  if (gate === "CNOT") return `CNOT from qubit ${a} to qubit ${b}`;
  if (gate === "CZ") return `CZ on qubits ${a} and ${b}`;
  if (gate === "SWAP") return `Swap qubits ${a} and ${b}`;
  return gate === "MEASURE" ? `Measure qubit ${a}` : `${gate} on qubit ${a}`;
}

const when = (column: CircuitColumn) =>
  "gate" in column && column.gate === "MEASURE" ? "State after this measurement" : "State after this gate";

/* The sizes textbooks write as fractions; anything else prints to three places. */
const EXACT: readonly [number, string][] = [
  [1, ""],
  [Math.SQRT1_2, "1/√2 "],
  [0.5, "1/2 "],
  [Math.SQRT1_2 / 2, "1/(2√2) "],
];

const size = (value: number) =>
  EXACT.find(([exact]) => Math.abs(value - exact) < 1e-9)?.[1] ?? `${Number(value.toFixed(3))} `;

/** The nonzero terms: "1/√2 |00⟩", "+ 1/√2 |11⟩". The unit i is set in italic. */
function ketTerms(state: StateVector) {
  const terms: { key: string; text: ReactNode }[] = [];
  state.amplitudes.forEach(({ re, im }, i) => {
    if (Math.hypot(re, im) < 1e-9) return;
    const real = Math.abs(im) < 1e-9;
    const imaginary = Math.abs(re) < 1e-9;
    const value = real ? re : im;
    const complex = !real && !imaginary;
    const sign = !complex && value < 0 ? "−" : terms.length ? "+" : "";
    let factor: ReactNode = size(Math.abs(value));
    if (imaginary) factor = <>{size(Math.abs(value)).trim()}<i>i</i> </>;
    if (complex)
      factor = <>({Number(re.toFixed(3))} {im < 0 ? "−" : "+"} {Number(Math.abs(im).toFixed(3))}<i>i</i>) </>;
    terms.push({
      key: state.basisLabel(i),
      text: <>{sign}{sign && terms.length ? " " : ""}{factor}|{state.basisLabel(i)}⟩</>,
    });
  });
  return terms;
}

function Step({ state, name, when }: { state: StateVector; name: string; when: string }) {
  return (
    <div className="font-sans">
      <p className="font-semibold">{name}</p>
      <p className="small mt-1.5">{when}</p>
      <p className="mt-1 font-serif text-t3 leading-relaxed max-[700px]:text-t2">
        {ketTerms(state).map((term) => (
          <span key={term.key} className="mr-[0.3em] inline-block whitespace-nowrap">
            {term.text}
          </span>
        ))}
      </p>
      <p className="small mt-4 mb-1">Probability of each outcome</p>
      {/* Eight outcomes go in two columns where there is room. */}
      <dl className={state.numQubits > 2 ? "max-w-3xl min-[900px]:columns-2 min-[900px]:gap-14" : "max-w-md"}>
        {state.probabilities().map((p, i) => (
          <div key={i} className="flex items-center gap-3">
            <dt className="font-serif whitespace-nowrap">|{state.basisLabel(i)}⟩</dt>
            <dd aria-hidden className="h-4 flex-1 border-l border-ink">
              <span className="mt-[3px] block h-2.5 bg-ink" style={{ width: `${p * 100}%` }} />
            </dd>
            <dd className="w-11 text-right">{p < 0.005 ? "0" : p.toFixed(2)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
