"use client";

import { useState } from "react";
import { Bloch } from "@/components/figure/Bloch";
import { applyTurn, AXES, GATE_TURNS, type Turn, type Vec3 } from "@/components/figure/blochGeometry";
import { Segmented, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";

/*
 * |0⟩ → H → |+⟩ → Z → |−⟩ → H → |1⟩ as half turns of the arrow, beside the one
 * half turn about x that X makes from |0⟩.
 */
const walk = (gates: readonly Omit<Turn, "from">[]) => {
  let state: Vec3 = AXES.z;
  return gates.map((gate) => {
    const turn = { from: state, ...gate };
    state = applyTurn(state, gate).state;
    return turn;
  });
};

const HZH = walk([GATE_TURNS.H, GATE_TURNS.Z, GATE_TURNS.H]);
const X = walk([GATE_TURNS.X]);

const APPLIED = ["none", "H", "H, Z", "H, Z, H"];
const SAYS = [
  "The arrow starts at |0⟩.",
  "H, a half turn about the axis halfway between x and z, takes |0⟩ to |+⟩.",
  "Z, a half turn about z, takes |+⟩ to |−⟩.",
  "The second H takes |−⟩ to |1⟩.",
];
const SAYS_X = "X, a single half turn about x, takes |0⟩ straight to |1⟩.";

export function HzhOnSphere() {
  const [route, setRoute] = useState<"hzh" | "x">("hzh");
  const [count, setCount] = useState(3);
  const turns = route === "x" ? X : HZH.slice(0, count);
  const last = turns[turns.length - 1];
  const state = last ? applyTurn(last.from, last).state : AXES.z;

  return (
    <Figure
      panel
      className="not-prose"
      caption="The arrow for the state as each gate turns it. The thin line through the center is the axis of the latest gate. Both routes end at the south pole. The sphere cannot show an overall phase; the matrix product above shows that there is none here."
    >
      <div className="flex flex-wrap items-end gap-x-10 gap-y-4 font-sans">
        <Segmented
          label="Route from |0⟩"
          value={route}
          onChange={setRoute}
          options={[
            { value: "hzh", label: "H, Z, H" },
            { value: "x", label: "X alone" },
          ]}
          className="w-full max-w-72"
        />
        <Slider
          label="Gates applied"
          value={count}
          min={0}
          max={3}
          step={1}
          format={(n) => APPLIED[n]}
          ends={false}
          disabled={route === "x"}
          onChange={setCount}
          className="min-w-0 flex-[1_1_16rem]"
        />
      </div>
      <Bloch state={state} turns={turns} maxRadius={160} />
      {/* The unseen sentences hold the height of the longest, so nothing below moves. */}
      <div className="grid font-sans">
        {[...SAYS, SAYS_X].map((sentence) => (
          <p key={sentence} aria-hidden className="invisible [grid-area:1/1]">
            {sentence}
          </p>
        ))}
        <p className="[grid-area:1/1]" aria-live="polite">
          {route === "x" ? SAYS_X : SAYS[count]}
        </p>
      </div>
    </Figure>
  );
}
