"use client";

import { Circuit } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Leader, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { BlochSlice, sliceLayout } from "./BlochSlice";

const GAMMAS = [0.3, 0.6, 0.9];

/**
 * The x–z slice of the Bloch ball under amplitude damping. The image of the
 * circle is an ellipse centred at z = γ with half-width √(1−γ) and half-height 1−γ.
 */
export function DampingEllipses() {
  const draw = ({ width }: Frame) => {
    const { cx, cy, r } = sliceLayout(width);
    return {
      height: cy + r + 36,
      content: (
        <>
          <BlochSlice cx={cx} cy={cy} r={r} />
          {GAMMAS.map((g) => (
            <ellipse
              key={g}
              cx={cx}
              cy={cy - g * r}
              rx={Math.sqrt(1 - g) * r}
              ry={(1 - g) * r}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={STROKE.curve}
            />
          ))}
          {[0.3, 0.6].map((g) => (
            // Just above the lowest point of its ellipse, beside the z axis.
            <Label key={g} x={cx + 6} y={cy - (2 * g - 1) * r - 7} halo="ground">
              {`γ = ${g}`}
            </Label>
          ))}
          {/* The smallest ellipse has no room inside: its name stands outside. */}
          <Leader points={[[cx + Math.sqrt(0.1) * r, cy - 0.9 * r], [cx + 0.55 * r, cy - r - 4]]} />
          <Label x={cx + 0.55 * r + 3} y={cy - r - 4} halo="ground">
            γ = 0.9
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure caption="A slice through the Bloch ball. The circle holds the pure inputs; the ellipses are their images under amplitude damping at γ = 0.3, 0.6 and 0.9. All of them touch the circle at |0⟩ and nowhere else.">
      <FigureCanvas
        widths={[320, 420]}
        label="A circle of pure states with three ellipses inside it, images under amplitude damping at gamma 0.3, 0.6 and 0.9. Each is narrower and shorter than the one before and sits higher, and all touch the circle only at the top, the state zero."
        draw={draw}
      />
    </Figure>
  );
}

/** Half of a maximally entangled pair through the channel: the output is J/d. */
export function ChoiCircuit() {
  return (
    <Figure caption="Make the pair |Ω⁺⟩ = (|00⟩ + |11⟩)/√2, send only the second qubit through ℰ, and the two-qubit state that comes out is J(ℰ)/2. A channel is completely positive when this state has no negative eigenvalue. For the transpose the eigenvalues are 1/2, 1/2, 1/2 and −1/2.">
      <Circuit
        label="Circuit preparing a Bell pair and sending its second qubit through the channel."
        wires={[{ in: "|0⟩" }, { in: "|0⟩" }]}
        columns={[
          { gate: "H", targets: [0] },
          { gate: "CNOT", targets: [0, 1] },
          { gate: "BOX", targets: [1], label: "ℰ" },
        ]}
        length={5}
        overlay={(at) => {
          const x = at(3).x - 6;
          const top = at(3).y(0) - 12;
          const bottom = at(3).y(1) + 12;
          return (
            <g>
              <path d={`M${x - 6} ${top}H${x}V${bottom}H${x - 6}`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Tex x={x + 10} y={(top + bottom) / 2 + 6}>
                J(ℰ)/2
              </Tex>
            </g>
          );
        }}
      />
    </Figure>
  );
}
