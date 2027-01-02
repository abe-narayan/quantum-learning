"use client";

/*
 * One qubit under intercept-resend: Alice sends bit 1 in the Z basis, Eve
 * measures it in a basis of her choosing and prepares what she found, and Bob
 * measures in Z. Every probability is the Born rule on the states sent.
 */

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Meter, StateDot, Tex } from "@/components/figure/marks";
import { COLOR, STROKE, TEXT } from "@/components/figure/spec";
import { applySingleQubitGate, HADAMARD } from "@/lib/quantum/gates";
import { StateVector } from "@/lib/quantum/state";

type Basis = "X" | "Z";

const SENT = StateVector.basis(1, 1);

/** The state that means `bit` in this basis. */
const prepare = (basis: Basis, bit: number) =>
  basis === "Z" ? StateVector.basis(1, bit) : applySingleQubitGate(StateVector.basis(1, bit), HADAMARD, 0);

function attack(basis: Basis) {
  // Measuring in X is an H, then an ordinary measurement.
  const eve = (basis === "Z" ? SENT : applySingleQubitGate(SENT, HADAMARD, 0)).probabilities();
  const bob = [0, 1].map((result) =>
    eve.reduce((sum, p, bit) => sum + p * prepare(basis, bit).probabilities()[result], 0),
  );
  return { eve, bob };
}

const percent = (p: number) => `${Math.round(p * 100)}%`;

const WIDE = 720;

const serif = { fontFamily: "var(--serif)", fontSize: TEXT.math };

/** What Eve may send on. |1⟩ takes the color of the outcome it stands for. */
function Resent({ basis, x, y, anchor }: { basis: Basis; x: number; y: number; anchor: "middle" | "end" }) {
  return (
    <Label x={x} y={y} anchor={anchor}>
      {basis === "Z" ? (
        <tspan fill={COLOR.one} style={serif}>
          |1⟩
        </tspan>
      ) : (
        <>
          <tspan style={serif}>|+⟩</tspan> or <tspan style={serif}>|−⟩</tspan>
        </>
      )}
    </Label>
  );
}

/* Two wires from a meter: a measured, classical result. */
function Classical({ from, to }: { from: readonly [number, number]; to: readonly [number, number] }) {
  const dx = from[0] === to[0] ? 2.5 : 0;
  const dy = dx ? 0 : 2.5;
  return (
    <path
      d={`M${from[0] - dx} ${from[1] - dy}L${to[0] - dx} ${to[1] - dy}M${from[0] + dx} ${from[1] + dy}L${to[0] + dx} ${to[1] + dy}`}
      stroke={COLOR.ink}
      strokeWidth={STROKE.line}
    />
  );
}

function Results({ x, y, bob }: { x: number; y: number; bob: number[] }) {
  return (
    <g>
      {bob.map((p, bit) => (
        <g key={bit}>
          <StateDot cx={x + 8} cy={y + bit * 30} r={8} outcome={bit as 0 | 1} />
          <Label x={x + 24} y={y + bit * 30 + 6}>
            {bit}: {percent(p)}
          </Label>
        </g>
      ))}
    </g>
  );
}

function draw(basis: Basis, { width }: Frame) {
  const { bob } = attack(basis);
  const wide = width >= 600;
  const verdict = bob[0] < 1e-9 ? "Always right" : `Wrong ${percent(bob[0])} of the time`;
  const wire = { stroke: COLOR.ink, strokeWidth: STROKE.line };

  if (wide) {
    const y = 66.5;
    const eve = Math.round(width * 0.36);
    const bobAt = Math.round(width * 0.68);
    return {
      height: 140,
      content: (
        <>
          <Label x={0} y={y - 4}>
            Alice sends
          </Label>
          <Label x={0} y={y + 18}>
            bit 1 in Z
          </Label>
          <line x1={92} x2={eve - 20} y1={y} y2={y} {...wire} />
          <Tex x={(92 + eve - 20) / 2} y={y - 10} anchor="middle" color={COLOR.one}>
            |1⟩
          </Tex>
          <Label x={eve} y={y - 34} anchor="middle">
            Eve
          </Label>
          <Meter x={eve} y={y} ground="ground" />
          <Label x={eve} y={y + 42} anchor="middle" muted>
            measures in {basis}
          </Label>
          <line x1={eve + 20} x2={bobAt - 20} y1={y} y2={y} {...wire} />
          <Label x={(eve + bobAt) / 2} y={y - 34} anchor="middle" muted>
            she sends on
          </Label>
          <Resent basis={basis} x={(eve + bobAt) / 2} y={y - 10} anchor="middle" />
          <Label x={bobAt} y={y - 34} anchor="middle">
            Bob
          </Label>
          <Meter x={bobAt} y={y} ground="ground" />
          <Label x={bobAt} y={y + 42} anchor="middle" muted>
            measures in Z
          </Label>
          <Classical from={[bobAt + 20, y]} to={[width - 112, y]} />
          <Results x={width - 100} y={y - 15} bob={bob} />
          <Label x={width - 100} y={y + 46}>
            <tspan fontWeight={600}>{verdict.startsWith("Wrong") ? `Wrong ${percent(bob[0])}` : verdict}</tspan>
          </Label>
        </>
      ),
    };
  }

  /* Down the page: the qubit travels down the middle, with who it is at the
     left of each row and what happens at the right. */
  const x = Math.round(width / 2) + 0.5;
  const right = width - 1;
  const eveY = 82;
  const bobY = 182;
  return {
    height: 290,
    content: (
      <>
        <Label x={0} y={24}>
          Alice
        </Label>
        <Label x={right} y={24} anchor="end">
          sends bit 1 in Z
        </Label>
        <line x1={x} x2={x} y1={8} y2={eveY - 20} {...wire} />
        <Tex x={x + 12} y={52} color={COLOR.one}>
          |1⟩
        </Tex>
        <Label x={0} y={eveY + 6}>
          Eve
        </Label>
        <Meter x={x} y={eveY} ground="ground" />
        <Label x={right} y={eveY + 6} anchor="end">
          measures in {basis}
        </Label>
        <line x1={x} x2={x} y1={eveY + 20} y2={bobY - 20} {...wire} />
        <Label x={0} y={eveY + 56} muted>
          she sends on
        </Label>
        <Resent basis={basis} x={right} y={eveY + 56} anchor="end" />
        <Label x={0} y={bobY + 6}>
          Bob
        </Label>
        <Meter x={x} y={bobY} ground="ground" />
        <Label x={right} y={bobY + 6} anchor="end">
          measures in Z
        </Label>
        <Classical from={[x, bobY + 20]} to={[x, 228]} />
        {bob.map((p, bit) => (
          <g key={bit}>
            <StateDot cx={bit ? width - 82 : 10} cy={246} r={8} outcome={bit as 0 | 1} />
            <Label x={bit ? width - 66 : 26} y={252}>
              {bit}: {percent(p)}
            </Label>
          </g>
        ))}
        <Label x={width / 2} y={282} anchor="middle">
          <tspan fontWeight={600}>{verdict}</tspan>
        </Label>
      </>
    ),
  };
}

export function InterceptResend() {
  const [basis, setBasis] = useState<Basis>("X");
  const { bob } = attack(basis);
  const found = basis === "Z" ? "reads 1 every time and sends on |1⟩" : "gets + or − with equal odds and sends on the matching state";
  return (
    <Figure
      panel
      className="not-prose"
      caption="One qubit that Alice and Bob will keep, because both used Z. Eve measures it, then prepares a new qubit in the state she found. Change her basis to see when Bob can read the wrong bit. A single intercepted qubit, with no channel noise."
    >
      <Segmented
        label="Eve’s basis"
        options={[
          { value: "X", label: "Eve guesses X" },
          { value: "Z", label: "Eve guesses Z" },
        ]}
        value={basis}
        onChange={setBasis}
        className="mb-4 max-w-sm"
      />
      <FigureCanvas
        label={`Alice sends bit 1 in the Z basis. Eve measures in the ${basis} basis: she ${found}. Bob measures in Z and reads 0 with probability ${percent(bob[0])}, 1 with probability ${percent(bob[1])}.`}
        widths={[350, WIDE]}
        wideFrom={WIDE}
        draw={(frame) => draw(basis, frame)}
      />
    </Figure>
  );
}
