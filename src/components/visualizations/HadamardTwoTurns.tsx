"use client";

import { useState } from "react";
import { Bloch } from "@/components/figure/Bloch";
import { applyTurn, AXES, type Turn, type Vec3 } from "@/components/figure/blochGeometry";
import { Segmented, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";

/* H = Ry(π/2) Rz(π) up to phase: Rz acts first. */
const NATIVE: readonly Omit<Turn, "from">[] = [
  { axis: AXES.z, angle: Math.PI, name: "Rz" },
  { axis: AXES.y, angle: Math.PI / 2, name: "Ry" },
];

type Start = "zero" | "plus" | "plusI";

const STARTS: Record<Start, { at: Vec3; ket: string; says: readonly [string, string] }> = {
  plus: {
    at: AXES.x,
    ket: "|+⟩",
    says: ["Rz(π) takes |+⟩ to |−⟩.", "Ry(π/2) takes |−⟩ to |0⟩, which is where H sends |+⟩."],
  },
  zero: {
    at: AXES.z,
    ket: "|0⟩",
    says: ["Rz(π) leaves |0⟩ where it is.", "Ry(π/2) takes |0⟩ to |+⟩, which is where H sends |0⟩."],
  },
  plusI: {
    at: AXES.y,
    ket: "|+i⟩",
    says: ["Rz(π) takes |+i⟩ to |−i⟩.", "Ry(π/2) leaves |−i⟩ where it is, and |−i⟩ is where H sends |+i⟩."],
  },
};

const DONE = ["none", "Rz(π)", "Rz(π), Ry(π/2)"];

const startsAt = (ket: string) => `The arrow starts at ${ket}.`;
const SENTENCES = Object.values(STARTS).flatMap(({ ket, says }) => [startsAt(ket), ...says]);

/* "Rz(π)" is printed with its axis set low. */
const lowered = (text: string) =>
  text.split(/(?<=R)([yz])(?=\()/).map((part, i) => (i % 2 ? <sub key={i}>{part}</sub> : part));

export function HadamardTwoTurns() {
  const [start, setStart] = useState<Start>("plus");
  const [count, setCount] = useState(2);
  const { at, ket, says } = STARTS[start];

  let state: Vec3 = at;
  const turns: Turn[] = [];
  for (const turn of NATIVE.slice(0, count)) {
    turns.push({ from: state, ...turn });
    state = applyTurn(state, turn).state;
  }

  return (
    <Figure
      panel
      className="not-prose"
      caption="The state arrow under the two native rotations that stand in for H. H itself is one half turn about the axis halfway between x and z, an axis that neither rotation uses. The sphere cannot show the overall phase of −i."
    >
      <div className="flex flex-wrap items-end gap-x-10 gap-y-4 font-sans">
        <Segmented
          label="Starting state"
          value={start}
          onChange={setStart}
          options={(Object.keys(STARTS) as Start[]).map((value) => ({
            value,
            label: <span className="font-serif">{STARTS[value].ket}</span>,
          }))}
          className="w-full max-w-72"
        />
        <Slider
          label="Rotations applied"
          value={count}
          min={0}
          max={2}
          step={1}
          format={(n) => DONE[n]}
          ends={false}
          onChange={setCount}
          className="min-w-0 flex-[1_1_16rem]"
        />
      </div>
      <Bloch state={state} turns={turns} maxRadius={160} />
      {/* The unseen sentences hold the height of the longest, so nothing below moves. */}
      <div className="grid font-sans">
        {SENTENCES.map((sentence) => (
          <p key={sentence} aria-hidden className="invisible [grid-area:1/1]">
            {lowered(sentence)}
          </p>
        ))}
        <p className="[grid-area:1/1]" aria-live="polite">
          {count === 0 ? startsAt(ket) : lowered(says[count - 1])}
        </p>
      </div>
    </Figure>
  );
}
