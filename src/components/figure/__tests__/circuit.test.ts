import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GROVER, PLAIN, QFT, STEANE, STEANE_CHECKS, TELEPORT, message, run } from "./circuitSpecimens";
import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { Circuit, CircuitStepper, describeCircuit, describeColumn, formatAngle, splitSystems } from "../Circuit";

/* The specimen circuits, simulated from the very data that is drawn. */
describe("the specimen circuits do what their captions say", () => {
  it("teleports the message in all four branches", () => {
    const alpha = new Complex(0.6);
    const beta = new Complex(0, 0.8);
    for (const m0 of [0, 1] as const) {
      for (const m1 of [0, 1] as const) {
        const end = run(TELEPORT.columns, message(alpha, beta), { 0: m0, 1: m1 }).at(-1)!;
        const first = (m0 << 2) | (m1 << 1);
        expect(end.amplitudes[first].equals(alpha), `${m0}${m1}`).toBe(true);
        expect(end.amplitudes[first | 1].equals(beta), `${m0}${m1}`).toBe(true);
      }
    }
  });

  it("matches the discrete Fourier transform on every basis input", () => {
    for (let j = 0; j < 8; j += 1) {
      const end = run(QFT.columns, StateVector.basis(3, j)).at(-1)!;
      end.amplitudes.forEach((amp, k) => {
        expect(amp.equals(Complex.fromPolar(Math.SQRT1_2 / 2, (2 * Math.PI * j * k) / 8)), `${j} ${k}`).toBe(true);
      });
    }
  });

  it("amplifies |101⟩ in one Grover round, up to the stated overall sign", () => {
    const end = run(GROVER.columns, StateVector.zero(3)).at(-1)!;
    end.amplitudes.forEach((amp, i) => {
      expect(amp.re).toBeCloseTo(i === 5 ? -0.88388 : -0.17678, 4);
      expect(amp.im).toBeCloseTo(0, 12);
    });
  });

  it("reads the position of a bit flip in binary from the Steane checks", () => {
    const parity = (word: number, check: number[]) => check.reduce((p, q) => p ^ ((word >> (6 - q)) & 1), 0);
    const codewords = Array.from({ length: 128 }, (_, w) => w).filter((w) =>
      STEANE_CHECKS.every((check) => parity(w, check) === 0),
    );
    expect(codewords).toHaveLength(16);
    const unread = STEANE.columns.slice(0, -1);
    for (let k = 1; k <= 7; k += 1) {
      for (const word of codewords) {
        const flipped = word ^ (1 << (7 - k));
        const end = run(unread, StateVector.basis(10, flipped << 3)).at(-1)!;
        expect(end.probabilities()[(flipped << 3) | k]).toBeCloseTo(1, 12);
      }
    }
  });
});

describe("splitSystems", () => {
  it("breaks between stages, into the fewest and then the most even systems", () => {
    expect(splitSystems(8, TELEPORT.stages, 4)).toEqual([[0, 4], [4, 8]]);
    expect(splitSystems(7, QFT.stages, 5)).toEqual([[0, 3], [3, 7]]);
    expect(splitSystems(9, GROVER.stages, 5)).toEqual([[0, 4], [4, 9]]);
  });

  it("cuts a stage only when it cannot fit", () => {
    expect(splitSystems(10, [], 4)).toEqual([[0, 2], [2, 6], [6, 10]]);
    expect(splitSystems(7, [{ name: "long", from: 0, to: 6 }], 4)).toEqual([[0, 3], [3, 7]]);
  });

  it("covers every column once, within the row length, for any width", () => {
    for (let perRow = 1; perRow <= 14; perRow += 1) {
      const rows = splitSystems(13, STEANE.stages, perRow);
      expect(rows.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i))).toEqual(
        Array.from({ length: 13 }, (_, i) => i),
      );
      expect(Math.max(...rows.map(([a, b]) => b - a))).toBeLessThanOrEqual(perRow);
    }
  });
});

describe("words", () => {
  it("prints angles as multiples of π when they are", () => {
    expect([Math.PI / 2, -Math.PI / 4, Math.PI / 16, 1.2, -1.2].map(formatAngle)).toEqual([
      "π/2",
      "−π/4",
      "π/16",
      "1.20",
      "−1.20",
    ]);
    expect(formatAngle(Math.PI / 128)).toBe("π/128");
  });

  it("lists the gates in order", () => {
    const said = describeCircuit({ ...TELEPORT, active: 2 });
    expect(said).toContain("Quantum circuit on 3 qubits");
    expect(said).toContain("Alice: qubits 0 and 1; Bob: qubit 2.");
    expect(said).toContain("shared pair: H on qubit 1; CNOT from qubit 1 to qubit 2;");
    expect(said).toContain("X on qubit 2 if qubit 1 read 1");
    expect(said).toContain("numbered from 0 at the top.");
    expect(said).toContain("Marked: step 3, CNOT from qubit 0 to qubit 1.");
    expect(describeCircuit(TELEPORT)).toContain("No gate is marked yet.");
    expect(describeColumn(GROVER.columns[0])).toBe("H on qubits 0, 1 and 2");
    expect(describeCircuit({ wires: 2, columns: [] })).toContain("No gates yet.");
    expect(PLAIN.map((column) => describeColumn(column)).join("; ")).not.toMatch(/undefined|_|\^|—/);
  });

  it("calls named wires by their names, not by numbers the drawing does not show", () => {
    const steane = describeCircuit({ ...STEANE, outcomes: { 7: 1 } });
    expect(steane).toContain("CNOT from data qubit d4 to ancilla s4");
    expect(steane).toContain("measure ancilla s4, ancilla s5 and ancilla s6");
    expect(steane).toContain("Result: ancilla s4 reads 1.");
    expect(steane).not.toMatch(/qubit \d|numbered from 0/);
    expect(describeCircuit(QFT)).toContain("first qubit: H on first qubit j1;");
  });

  it("says scripts in box labels instead of dropping them", () => {
    const said = (label: string) => describeColumn({ gate: "BOX", targets: [0], label });
    expect(said("U^2")).toBe("U squared on qubit 0");
    expect(said("U^{4}")).toBe("U to the power 4 on qubit 0");
    expect(said("U^†")).toBe("U dagger on qubit 0");
    expect(said("QFT†")).toBe("QFT dagger on qubit 0");
    expect(said("V_f")).toBe("Vf on qubit 0");
  });

  it("says which columns are drawn when not all of them are", () => {
    expect(describeCircuit(TELEPORT, [4, 6])).toContain("Drawn here: columns 5 to 6 of 8.");
  });
});

describe("Circuit in server HTML", () => {
  const html = (props: Parameters<typeof Circuit>[0]) => renderToStaticMarkup(createElement(Circuit, props));
  const yellow = "var(--fig-apparatus)";

  it("is complete and has no yellow until a column is pointed at", () => {
    const quiet = html(TELEPORT);
    expect(quiet).toContain('role="img"');
    expect(quiet).toContain("Alice");
    expect(quiet).not.toContain(yellow);
    expect(html({ ...TELEPORT, active: 2 })).toContain(yellow);
  });

  it("highlights a control dot with a disc, not a box like a gate", () => {
    const marked = html(GROVER);
    const dots = html({ ...GROVER, active: 2 });
    expect(marked).not.toContain('r="10"');
    expect(dots).toContain(`r="10" fill="${yellow}"`);
    expect(dots).not.toContain('width="24"');
  });

  it("marks a SWAP with a turned plus and no second cross on top", () => {
    const swap: Parameters<typeof Circuit>[0] = { wires: 2, columns: [{ gate: "SWAP", targets: [0, 1] }] };
    expect(html({ ...swap, active: 0 })).toContain("rotate(45)");
    expect(html({ ...swap, active: 0 })).not.toContain("l12 12");
    expect(html(swap)).toContain("l12 12");
  });

  it("keeps teleportation in two systems of four on a phone, with room for results", () => {
    // Two systems of three wires with stage brackets and a caret note.
    expect(html({ ...TELEPORT, outcomes: {}, note: "", active: 2 })).toContain('viewBox="0 0 350 560"');
  });

  it("names an owner once per system on a phone, however many wires it holds", () => {
    const drawn = html({ wires: 3, columns: [{ gate: "H", targets: [0] }], owners: [{ name: "group", from: 0, to: 2 }] });
    expect(drawn.match(/>group<\/text>/g)).toHaveLength(drawn.match(/<svg/g)!.length);
  });

  it("names the wires again where a wrapped circuit carries on, without repeating a starting state", () => {
    const columns = Array.from({ length: 12 }, () => ({ gate: "H" as const, targets: [0] as [number] }));
    const phone = html({ wires: [{ in: "|0⟩" }, { in: "|0⟩" }], columns }).split("<svg")[2].split("</svg>")[0];
    const systems = phone.split('stroke="var(--rule)"');
    expect(systems.length).toBeGreaterThan(1);
    expect(systems[0]).toContain("|0⟩");
    // q_0 and q_1 are named beside their kets before they stand alone.
    expect(systems[0].match(/>q<\/tspan>/g)).toHaveLength(2);
    for (const later of systems.slice(1)) {
      expect(later).not.toContain("|0⟩");
      expect(later.match(/>q<\/tspan>/g)).toHaveLength(2);
    }
  });

  it("introduces no second name where the circuit does not wrap or the input shows it", () => {
    const columns = Array.from({ length: 12 }, () => ({ gate: "H" as const, targets: [0] as [number] }));
    expect(html({ wires: [{ in: "|0⟩" }], columns: columns.slice(0, 2) })).not.toMatch(/>q<\/tspan>/);
    const words = (tag: string) =>
      html({ wires: [{ in: "|j₁⟩", tag }], columns })
        .split("<svg")[2]
        .split('stroke="var(--rule)"')[0]
        .match(/<text/g)!.length;
    expect(words("j₁")).toBe(words(""));
    expect(words("a")).toBe(words("") + 1);
  });

  it("draws a second phone width for containers under 350", () => {
    expect(html(TELEPORT)).toContain('viewBox="0 0 280 ');
  });

  it("refuses a box over separated wires and a condition on an unmeasured one", () => {
    expect(() => html({ wires: 3, columns: [{ gate: "BOX", targets: [0, 2], label: "U" }] })).toThrow("neighboring");
    expect(() => html({ wires: 2, columns: [{ gate: "X", targets: [1], if: 0 }] })).toThrow("no earlier column");
    const upward = html({ wires: 2, columns: [{ gate: "BOX", targets: [1, 0], label: "U" }] });
    expect(upward).toContain('height="100"');
  });

  it("takes a plain instruction list, and an empty one", () => {
    expect(html({ wires: 3, columns: PLAIN })).toContain("U");
    expect(html({ wires: 2, columns: [] })).not.toContain("NaN");
  });

  it("turns columns into buttons when they can be chosen", () => {
    const built = html({ wires: 3, columns: PLAIN, onSelect: () => {} });
    expect(built).toContain('role="group"');
    expect(built).toContain('aria-label="Step 3: CNOT from qubit 0 to qubit 1"');
    expect(html({ wires: 3, columns: PLAIN, onSelect: () => {}, active: 2 })).toContain('aria-current="step"');
  });

  it("shows a result only after its meter has been passed", () => {
    const at = (initialStep: number) =>
      renderToStaticMarkup(
        createElement(CircuitStepper, {
          ...TELEPORT,
          outcomes: { 0: 1, 1: 1 },
          steps: Array.from({ length: 9 }, (_, k) => `state ${k}`),
          initialStep,
        }),
      );
    expect(at(3)).toContain('aria-valuetext="Step 3 of 8: CNOT from qubit 0 to qubit 1"');
    expect(at(3)).toContain("state 3");
    expect(at(3)).not.toContain("qubit 0 reads 1");
    expect(at(5)).toContain("qubit 0 reads 1");
    expect(at(5)).not.toContain("qubit 1 reads 1");
  });
});
