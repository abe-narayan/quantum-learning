"use client";

import { useId, type CSSProperties, useState } from "react";
import { Circuit, type CircuitColumn, type CircuitProps } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";

export type CircuitDiagramFrame = {
  /** What the slider shows for this circuit, such as "H = Ry(π/2)Rz(π)". */
  paramLabel: string;
  numQubits: number;
  instructions: readonly CircuitColumn[];
  stages?: CircuitProps["stages"];
  highlightColumn?: number;
  /** Says what this one circuit is, for screen readers. */
  ariaLabel: string;
};

/* "Rz(π)" is printed with its axis set low. */
const lowered = (label: string) =>
  label.split(/(?<=R)([xyz])(?=\()/).map((part, i) => (i % 2 ? <sub key={i}>{part}</sub> : part));

/** Several related circuits, one at a time, chosen with a slider. */
export function CircuitDiagramExplorer({
  frames,
  sliderLabel,
  code = false,
  zeroed = false,
}: {
  frames: readonly CircuitDiagramFrame[];
  sliderLabel: string;
  /** The frame labels are program code. */
  code?: boolean;
  /** Every wire starts in |0⟩, which is then printed beside its name. */
  zeroed?: boolean;
}) {
  const [chosen, setIndex] = useState(0);
  const index = Math.min(chosen, frames.length - 1);
  const frame = frames[index];
  const id = useId();
  const last = frames.length - 1;
  const length = Math.max(...frames.map((f) => f.instructions.length));

  return (
    <Figure className="not-prose">
      <div className="panel font-sans">
        {/* The slider is on top, so that it stays under the reader's hand
            while each circuit takes its own height below it. */}
        <div className="border-b border-rule px-(--panel-pad) pt-3 pb-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <label htmlFor={id}>{sliderLabel}</label>
            {code ? (
              // Each call stays whole when the chain is too long for one line.
              <code>
                {frame.paramLabel.split(/(?=\.)/).map((call, i) => (
                  <span key={i} className="inline-block whitespace-pre">
                    {call}
                  </span>
                ))}
              </code>
            ) : (
              <span className="font-semibold">{lowered(frame.paramLabel)}</span>
            )}
          </div>
          <input
            id={id}
            type="range"
            min={0}
            max={last}
            value={index}
            onChange={(event) => setIndex(Number(event.target.value))}
            aria-valuetext={frame.paramLabel}
            style={{ "--p": `${(index / last) * 100}%` } as CSSProperties}
          />
        </div>
        <div className="p-(--panel-pad)">
          <Circuit
            wires={zeroed ? Array.from({ length: frame.numQubits }, (_, q) => ({ in: `q_${q}  |0⟩`, tag: `q_${q}` })) : frame.numQubits}
            columns={frame.instructions}
            stages={frame.stages}
            active={frame.highlightColumn}
            label={frame.ariaLabel}
            length={length}
          />
        </div>
      </div>
    </Figure>
  );
}
