"use client";

import { useState } from "react";
import { Segmented, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, LevelLine, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const CHOICES = [
  { value: "0.5", label: "j = 1/2", j: 0.5 },
  { value: "1", label: "j = 1", j: 1 },
  { value: "2", label: "j = 2", j: 2 },
  { value: "5", label: "j = 5", j: 5 },
] as const;

type Choice = (typeof CHOICES)[number]["value"];

/* m as a textbook writes it: whole numbers and halves. */
const half = (m: number) => {
  const sign = m < 0 ? "−" : "";
  const size = Math.abs(m);
  return Number.isInteger(size) ? `${sign}${size}` : `${sign}${2 * size}/2`;
};

/**
 * The vector picture of |j, m>: arrows of length sqrt(j(j+1)) whose parts along
 * z are m. The arrows are drawn all the same length on screen for every j, so
 * the gap between the top arrow and the z axis closes as j grows.
 */
export function VectorCones() {
  const [choice, setChoice] = useState<Choice>("2");
  const j = CHOICES.find((c) => c.value === choice)!.j;
  const length = Math.sqrt(j * (j + 1));
  const ms = Array.from({ length: Math.round(2 * j) + 1 }, (_, i) => j - i);
  const angle = (Math.acos(j / length) * 180) / Math.PI;

  function draw({ width, narrow }: Frame) {
    const r = narrow ? 132 : 168;
    const unit = r / length;
    const x0 = Math.max(44, Math.round((width - r) / 2));
    const cy = r + 34;
    const arc = `M${x0} ${cy - r}A${r} ${r} 0 0 1 ${x0} ${cy + r}`;
    return {
      height: 2 * r + 48,
      content: (
        <>
          <line x1={x0} y1={cy - r - 14} x2={x0} y2={cy + r + 8} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Tex x={x0} y={16} anchor="middle">
            J_z / ħ
          </Tex>
          <path d={arc} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.5} />
          {ms.map((m) => {
            const tip = [x0 + Math.sqrt(length * length - m * m) * unit, cy - m * unit] as const;
            return (
              <g key={m}>
                <LevelLine x1={x0} x2={tip[0]} y={tip[1]} />
                <Arrow from={[x0, cy]} to={tip} />
                <Label x={x0 - 8} y={tip[1] + 5.5} anchor="end" halo="ground">
                  {half(m)}
                </Label>
                {Math.abs(m - j) < 1e-9 && (
                  <Label x={tip[0] + 10} y={tip[1] - 4}>
                    top state
                  </Label>
                )}
              </g>
            );
          })}
        </>
      ),
    };
  }

  const top = `√(${half(j)} · ${half(j + 1)}) ≈ ${length.toFixed(2)}`;

  return (
    <Figure
      panel
      className="not-prose max-w-measure"
      caption="Each arrow has length √(j(j+1)) in units of ħ, and its height on the axis is m. The arrows are drawn the same size for every j. Only the height and the length are fixed by the state: the sideways direction is one choice out of a whole circle around the axis."
    >
      <Segmented label="Value of j" value={choice} options={CHOICES} onChange={setChoice} className="grid-cols-4 mb-4" />
      <FigureCanvas
        label={`Arrows of length ${length.toFixed(2)} in units of ħ, one for each m from ${half(j)} down to ${half(-j)}, ending at those heights on the z axis. Even the top arrow is tilted ${angle.toFixed(0)} degrees away from the axis.`}
        draw={draw}
        widths={[310, 560]}
      />
      <Readouts
        className="mt-3 max-w-sm"
        items={[
          { label: "Arrow length, in ħ", value: top },
          { label: "Largest m", value: half(j) },
          { label: "Smallest angle to the axis", value: `${angle.toFixed(0)}°` },
        ]}
      />
    </Figure>
  );
}
