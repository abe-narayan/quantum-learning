import { describe, expect, it } from "vitest";
import { applyInstruction } from "@/lib/quantum/circuitBuilder";
import { formatGates, MAX_GATES, parseLink, run, SETUPS, type GateName, type Placed } from "../model";
import { narrate } from "../narration";

const amplitudes = (gates: Placed[], qubits: 2 | 3 = 2) =>
  run(qubits, gates).states.at(-1)!.amplitudes.map((a) => [a.re, a.im]);

const link = (query: string) => parseLink(new URLSearchParams(query));
const say = (qubits: 2 | 3, gates: Placed[], step = gates.length) =>
  narrate({ qubits, gates, step, armed: "H", pending: null, ...run(qubits, gates) }).sentence;
const next = (qubits: 2 | 3, gates: Placed[], armed: GateName = "H", step = gates.length) =>
  narrate({ qubits, gates, step, armed, pending: null, ...run(qubits, gates) }).tryThis;

const bell: Placed[] = [
  { gate: "H", targets: [0] },
  { gate: "CNOT", targets: [0, 1] },
];
const meter = (q: number, outcome?: 1): Placed => ({ gate: "MEASURE", targets: [q], outcome });

describe("measuring in the circuit builder", () => {
  it("collapses a Bell pair onto the branch the meter read", () => {
    expect(amplitudes([...bell, meter(0)])).toEqual([[1, 0], [0, 0], [0, 0], [0, 0]]);
    const one = run(2, [...bell, meter(0, 1)]);
    expect(one.bits.at(-1)).toBe(1);
    expect(one.states.at(-1)!.probabilities()[3]).toBeCloseTo(1, 12);
    expect(one.states.at(-1)!.norm()).toBeCloseTo(1, 12);
  });

  it("reads the only possible outcome, whatever the link asked for", () => {
    expect(run(2, [meter(0, 1)]).bits).toEqual([0]);
    expect(run(2, [{ gate: "X", targets: [0] }, meter(0)]).bits.at(-1)).toBe(1);
    // H Z H leaves rounding residue on |0⟩, which must not count as a result.
    const hzh: Placed[] = [
      { gate: "H", targets: [0] },
      { gate: "Z", targets: [0] },
      { gate: "H", targets: [0] },
    ];
    const measured = run(2, [...hzh, meter(0)]);
    expect(measured.bits.at(-1)).toBe(1);
    expect(measured.states.at(-1)!.norm()).toBeCloseTo(1, 12);
  });

});

describe("the teleport setup", () => {
  const teleport = SETUPS.find((s) => s.id === "teleport")!.gates;
  /* H T H on |0⟩: ((1 + e^{iπ/4})|0⟩ + (1 − e^{iπ/4})|1⟩) / 2. */
  const message = [
    [(1 + Math.SQRT1_2) / 2, Math.SQRT1_2 / 2],
    [(1 - Math.SQRT1_2) / 2, -Math.SQRT1_2 / 2],
  ];
  const outcomes = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ] as const;
  const measured = (m0: 0 | 1, m1: 0 | 1) => [...teleport, meter(0, m0 || undefined), meter(1, m1 || undefined)];
  const corrections = (m0: 0 | 1, m1: 0 | 1): Placed[] => [
    ...(m1 ? [{ gate: "X", targets: [2] } as Placed] : []),
    ...(m0 ? [{ gate: "Z", targets: [2] } as Placed] : []),
  ];

  it("puts the message on q2 once X and Z have answered the two meters", () => {
    for (const [m0, m1] of outcomes) {
      const gates = [...measured(m0, m1), ...corrections(m0, m1)];
      expect(gates.length).toBeLessThanOrEqual(MAX_GATES);
      const state = run(3, gates).states.at(-1)!;
      const base = 4 * m0 + 2 * m1;
      message.forEach(([re, im], q2) => {
        expect(state.amplitudes[base + q2].re).toBeCloseTo(re, 12);
        expect(state.amplitudes[base + q2].im).toBeCloseTo(im, 12);
      });
    }
  });

  it("asks for the corrections, and says the message has arrived only when it has", () => {
    const rule = "Put X on q2 if q1 read 1, then Z if q0 read 1.";
    const arrived = "q2 now holds the message that was on q0, 85.4% for 0 and 14.6% for 1.";
    for (const [m0, m1] of outcomes) {
      const before = measured(m0, m1);
      const fixes = corrections(m0, m1);
      expect(next(3, before)).toBe(fixes.length ? rule : arrived);
      expect(next(3, [...before, ...fixes])).toBe(arrived);
      // Halfway, and in the other order, it names the gate still missing.
      if (fixes.length === 2) {
        expect(next(3, [...before, fixes[0]])).toBe("Put Z on q2 to get the message back.");
        expect(next(3, [...before, fixes[1]])).toBe("Put X on q2 to get the message back.");
      }
      // Whatever it suggests after one stray gate does get the message there.
      for (const gate of ["X", "Z"] as const) {
        const stray = [...before, { gate, targets: [2] } as Placed];
        const said = next(3, stray);
        if (said === arrived) continue;
        const named = /^Put ([XZ]) on q2/.exec(said)?.[1] as "X" | "Z" | undefined;
        if (!named) continue;
        const fixed = applyInstruction(run(3, stray).states.at(-1)!, { gate: named, targets: [2] });
        const base = 4 * m0 + 2 * m1;
        const overlap = message.reduce(
          ([re, im], [a, b], q2) => {
            const z = fixed.amplitudes[base + q2];
            return [re + a * z.re + b * z.im, im + a * z.im - b * z.re];
          },
          [0, 0],
        );
        expect(Math.hypot(...overlap)).toBeCloseTo(1, 12);
      }
    }
  });
});

describe("circuit builder links", () => {
  it("round-trips the outcome of a meter", () => {
    const parsed = link("qc_n=2&qc=H-0_CNOT-0-1_MEASURE-1-1")!;
    expect(formatGates(parsed.gates)).toBe("H-0_CNOT-0-1_MEASURE-1-1");
    expect(parsed.step).toBe(3);
  });

  it("refuses what the builder cannot place", () => {
    for (const qc of ["RX-0", "CNOT-0-0", "H-2", "MEASURE-0-2", "CNOT-0"]) {
      expect(link(`qc_n=2&qc=${qc}`), qc).toBeNull();
    }
  });
});

describe("the circuit builder's sentence", () => {
  it("says the CNOT entangled the pair, and only once it has run", () => {
    expect(say(2, bell, 1)).toBe("After H on q0, measuring every qubit would give 00 or 10, 50% each.");
    expect(say(2, bell)).toContain("left q0 and q1 entangled");
  });

  it("says a phase gate moved no chance, and an idle gate nothing", () => {
    expect(say(2, [...bell, { gate: "Z", targets: [1] }])).toContain("left every chance as it was");
    expect(say(2, [{ gate: "Z", targets: [0] }])).toBe("Z on q0 changed no amplitude here.");
  });

  it("asks for no two-qubit gate that cannot be placed", () => {
    expect(next(2, [{ gate: "H", targets: [0] }, meter(0)])).toBe("Add a gate on q1, or clear the circuit.");
    expect(next(2, [meter(0)], "CNOT")).toBe(
      "A CNOT needs two unmeasured wires. Pick a one-qubit gate, or clear the circuit.",
    );
  });

  it("names what a meter read and what it removed", () => {
    expect(say(2, [...bell, meter(0)])).toBe(
      "Measuring q0 read 0, which had a 50% chance. Every result with 1 for q0 is gone.",
    );
    expect(say(2, [meter(0)])).toBe("Measuring q0 read 0. That was certain, and the state didn't change.");
  });
});
