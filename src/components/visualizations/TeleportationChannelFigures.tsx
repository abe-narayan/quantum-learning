"use client";

import { Circuit } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, Dots, formatValue, plotFrame } from "@/components/figure/plot";

/** The channel T: a resource state, Alice's Bell measurement, two bits, Bob's corrections. */
export function TeleportationChannelCircuit() {
  return (
    <Figure
      caption={
        <>
          The channel 𝒯 as a circuit. Qubits 1 and 2 start in the shared resource ρ<sub>R</sub> (a Bell pair, or a noisy one).
          Alice holds qubits 0 and 1, Bob qubit 2. Double lines carry her two measured bits, m₀ and m₁, to him, and he
          applies Z if m₀ = 1 and X if m₁ = 1.
        </>
      }
    >
      <Circuit
        label="Teleportation circuit. Qubit 0 carries the message; qubits 1 and 2 start in the shared resource state."
        wires={[
          { in: "|ψ⟩", name: "the message" },
          { in: "q_1", name: "Alice’s half" },
          { in: "q_2", name: "Bob’s half" },
        ]}
        columns={[
          { gate: "CNOT", targets: [0, 1] },
          { gate: "H", targets: [0] },
          [
            { gate: "MEASURE", targets: [0] },
            { gate: "MEASURE", targets: [1] },
          ],
          { gate: "Z", targets: [2], if: 0 },
          { gate: "X", targets: [2], if: 1 },
        ]}
      />
    </Figure>
  );
}

/**
 * Squared teleportation fidelity through a dephased Bell pair against where the
 * message sits: F² = 1 − (λ/2)(1 − z²), averaging 1 − λ/3 over the sphere.
 */
export function MessageFidelity({ lambda, z }: { lambda: number; z: number }) {
  const value = (at: number) => 1 - (lambda / 2) * (1 - at * at);
  const average = 1 - lambda / 3;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 260 : 290;
    const plot = plotFrame({
      width,
      height,
      x: { name: "⟨Z⟩ of the message", domain: [-1, 1], ticks: [-1, -0.5, 0, 0.5, 1] },
      y: { name: "squared fidelity", domain: [0.88, 1.005], ticks: [0.9, 0.95, 1] },
    });
    return {
      height,
      content: (
        <>
          <LevelLine x1={plot.left} x2={plot.right} y={plot.y(average)} />
          <Label x={plot.x(0)} y={plot.y(average) - 8} anchor="middle" halo="ground">
            {`average ${formatValue(average, 3)}`}
          </Label>
          <Axes plot={plot} />
          <Curve plot={plot} data={value} />
          <Dots plot={plot} points={[[z, value(z)]]} />
          <Label x={plot.x(z)} y={plot.y(0.884)} anchor="middle" halo="ground">
            {`this message, ${formatValue(value(z), 3)}`}
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      caption={`Dephasing strength ${lambda}. Messages at the poles (⟨Z⟩ = ±1, the states |0⟩ and |1⟩) arrive perfectly and those on the equator worst. The vertical axis starts at 0.88.`}
    >
      <FigureCanvas
        widths={[350, 640]}
        label={`Squared teleportation fidelity is a parabola in the message's Z expectation: 1 at both ends and ${formatValue(value(0), 2)} in the middle. The dashed average is ${formatValue(average, 3)}, and this message, at ${z}, has ${formatValue(value(z), 3)}, below the average.`}
        draw={draw}
      />
    </Figure>
  );
}
