import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CircuitOp } from "@/components/figure/Circuit";
import { getLessonMeta } from "@/lib/content/lessons";
import { HADAMARD, applyCNOT, applySingleQubitGate, applySwap, rotationX, rotationZ } from "@/lib/quantum/gates";
import { StateVector } from "@/lib/quantum/state";
import { STAGES } from "../compileStages";
import { PLATFORMS, duration } from "../platforms";

const DIR = "quantum-hardware/physical-qubit-platforms";
const capstone = readFileSync(
  `src/content/lessons/${DIR}/capstone-comparing-qubit-platforms.mdx`,
  "utf8",
);

/** The rows of the lesson's exported `platformTimes`, by name. */
const lessonTimes = Object.fromEntries(
  [
    ...capstone
      .slice(capstone.indexOf("export const platformTimes = ["))
      .split("];")[0]
      .matchAll(/name: "([^"]+)", gate: ([\d.e+-]+), coherence: ([\d.e+-]+)[^}]*?(twoQubit: true)? }/g),
  ].map((m) => [m[1], { gate: Number(m[2]), coherence: Number(m[3]), twoQubit: m[4] !== undefined }]),
);

const LABELS: Record<string, string> = {
  "superconducting-qubits": "Superconducting",
  "spin-qubits": "Spin qubits",
  "neutral-atoms": "Neutral atoms",
  "trapped-ions": "Trapped ions",
};

describe("the platform figure", () => {
  it("plots the capstone lesson's times", () => {
    const timed = PLATFORMS.filter((p) => p.times);
    expect(timed.map((p) => LABELS[p.lesson]).sort()).toEqual(Object.keys(lessonTimes).sort());
    for (const { lesson, times } of timed) {
      const row = lessonTimes[LABELS[lesson]];
      expect(times!.gate).toBe(row.gate);
      expect(times!.twoQubit ?? false).toBe(row.twoQubit);
      // Neutral atoms: the lesson's chart shows the record, its table "~seconds".
      expect(times!.record ?? times!.coherence).toBe(row.coherence);
    }
    expect(capstone).toMatch(/\| Neutral atoms \| ~seconds \(long\)/);
    expect(capstone).toMatch(/\| Trapped ions \| ~seconds \(long\)/);
  });

  it("links only to lessons that exist, with rows in gate time order", () => {
    for (const { lesson } of PLATFORMS) expect(getLessonMeta(`${DIR}/${lesson}`)).toBeDefined();
    const gates = PLATFORMS.flatMap((p) => (p.times ? [p.times.gate] : []));
    expect(gates).toEqual([...gates].sort((a, b) => a - b));
  });

  it("writes times with a unit", () => {
    expect([1e-8, 1e-7, 1e-6, 1e-5, 1e-3, 1, 13].map(duration)).toEqual(
      ["10 ns", "100 ns", "1 μs", "10 μs", "1 ms", "1 s", "13 s"].map((t) => t.replace(" ", "\u00a0")),
    );
  });
});

describe("the compiled circuit", () => {
  const run = (columns: (typeof STAGES)[number]["columns"], input: number) =>
    columns.reduce((state, op) => {
      const [a, b] = op.targets as number[];
      switch (op.gate) {
        case "H":
          return applySingleQubitGate(state, HADAMARD, a);
        case "RZ":
          return applySingleQubitGate(state, rotationZ(op.param), a);
        case "BOX":
          expect(op.label).toBe("√X");
          return applySingleQubitGate(state, rotationX(Math.PI / 2), a);
        case "CNOT":
          return applyCNOT(state, a, b);
        case "SWAP":
          return applySwap(state, a, b);
        default:
          throw new Error(`unexpected gate ${op.gate}`);
      }
    }, StateVector.basis(3, input));

  const [written, ...compiled] = STAGES;

  it.each(compiled)("$name equals the written circuit up to one overall phase", ({ columns }) => {
    const phases = Array.from({ length: 8 }, (_, input) =>
      run(written.columns, input).innerProduct(run(columns, input)),
    );
    for (const phase of phases) {
      expect(Math.hypot(phase.re, phase.im)).toBeCloseTo(1, 12);
      expect(phase.re).toBeCloseTo(phases[0].re, 12);
      expect(phase.im).toBeCloseTo(phases[0].im, 12);
    }
  });

  it("brackets runs that do what their name says", () => {
    const named: Record<string, CircuitOp> = {
      H: { gate: "H", targets: [0] },
      SWAP: { gate: "SWAP", targets: [0, 1] },
    };
    for (const { columns, stages = [] } of compiled) {
      for (const { name, from, to } of stages) {
        const gate = [named[name]];
        const phases = Array.from({ length: 8 }, (_, input) =>
          run(gate, input).innerProduct(run(columns.slice(from, to), input)),
        );
        for (const phase of phases) {
          expect(Math.hypot(phase.re, phase.im)).toBeCloseTo(1, 12);
          expect(phase.re).toBeCloseTo(phases[0].re, 12);
          expect(phase.im).toBeCloseTo(phases[0].im, 12);
        }
      }
    }
  });

  it("uses only neighboring qubits once routed, and follows the same CNOT", () => {
    for (const { columns, yours } of compiled) {
      for (const { targets } of columns) if (targets.length === 2) expect(Math.abs(targets[0] - targets[1])).toBe(1);
      expect(columns[yours]).toMatchObject({ gate: "CNOT", targets: [1, 2] });
    }
    expect(written.columns[written.yours]).toMatchObject({ gate: "CNOT", targets: [0, 2] });
  });
});
