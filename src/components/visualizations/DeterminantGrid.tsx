"use client";

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const H = Math.SQRT1_2;

/** Amplitudes a, b, c, d of |00⟩, |01⟩, |10⟩, |11⟩, with how each is printed. */
const STATES = [
  { value: "bell", label: "Φ⁺", amps: [H, 0, 0, H], shown: ["1/√2", "0", "0", "1/√2"] },
  { value: "plus", label: "Four equal", amps: [0.5, 0.5, 0.5, 0.5], shown: ["1/2", "1/2", "1/2", "1/2"] },
  { value: "flip", label: "One sign flipped", amps: [0.5, 0.5, 0.5, -0.5], shown: ["1/2", "1/2", "1/2", "−1/2"] },
  {
    value: "partial",
    label: "θ = 0.3",
    amps: [Math.cos(0.3), 0, 0, Math.sin(0.3)],
    shown: ["0.955", "0", "0", "0.296"],
  },
] as const;

type Id = (typeof STATES)[number]["value"];

const NAMES = ["a", "b", "c", "d"];

function draw(state: (typeof STATES)[number], { width, narrow }: Frame) {
  const [a, b, c, d] = state.amps;
  const ad = a * d;
  const bc = b * c;
  // Under 340 the cells narrow, to keep the side label and "ad" inside.
  const CELL = narrow ? { w: width < 340 ? 96 : 104, h: 68 } : { w: 150, h: 84 };
  const gridWidth = 2 * CELL.w;
  const x0 = narrow ? Math.round((width - gridWidth) / 2) + 14 : 90;
  const y0 = 58;
  const centre = (i: number) => [x0 + (i % 2) * CELL.w + CELL.w / 2, y0 + Math.floor(i / 2) * CELL.h + CELL.h / 2] as const;
  const bottom = y0 + 2 * CELL.h;
  // A diagonal, run on past the two cells to where it is named.
  const diagonal = (from: number, to: number, dash?: string) => {
    const [x1, y1] = centre(from);
    const [x2, y2] = centre(to);
    const past = 0.5;
    return (
      <line
        x1={x1}
        y1={y1}
        x2={x2 + (x2 - x1) * past}
        y2={y2 + (y2 - y1) * past}
        stroke={COLOR.ink}
        strokeWidth={STROKE.curve}
        strokeDasharray={dash}
      />
    );
  };
  const textX = narrow ? width / 2 : x0 + gridWidth + 110;
  const textY = narrow ? bottom + 66 : y0 + 48;
  const anchor = narrow ? "middle" : "start";
  return {
    height: narrow ? bottom + 138 : bottom + 40,
    content: (
      <>
        <Label x={x0 + gridWidth / 2} y={16} anchor="middle" muted>
          second qubit
        </Label>
        {[0, 1].map((i) => (
          <g key={i}>
            <Tex x={x0 + i * CELL.w + CELL.w / 2} y={44} anchor="middle">
              {String(i)}
            </Tex>
            <Tex x={x0 - 16} y={y0 + i * CELL.h + CELL.h / 2 + 6} anchor="middle">
              {String(i)}
            </Tex>
          </g>
        ))}
        <g transform={`translate(${x0 - 40} ${y0 + CELL.h}) rotate(-90)`}>
          <Label x={0} y={0} anchor="middle" muted>
            first qubit
          </Label>
        </g>
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={x0 + (i % 2) * CELL.w}
            y={y0 + Math.floor(i / 2) * CELL.h}
            width={CELL.w}
            height={CELL.h}
            fill="none"
            stroke={COLOR.ink}
            strokeWidth={STROKE.line}
          />
        ))}
        {diagonal(0, 3)}
        {diagonal(1, 2, "10 5")}
        <Tex x={centre(3)[0] + CELL.w / 2 + 6} y={bottom + 26}>
          ad
        </Tex>
        <Tex x={centre(2)[0] - CELL.w / 2 - 6} y={bottom + 26} anchor="end">
          bc
        </Tex>
        {state.shown.map((amp, i) => {
          const [x, y] = centre(i);
          return (
            <g key={i}>
              {/* The diagonals stop at each amplitude instead of crossing it. */}
              <rect x={x - 38} y={y - 14} width={76} height={28} fill={COLOR.ground} />
              <Tex x={x} y={y + 6} anchor="middle">
                {`${NAMES[i]} = ${amp}`}
              </Tex>
            </g>
          );
        })}
        <Tex x={textX} y={textY} anchor={anchor}>
          {`ad = ${formatValue(ad, 3)}`}
        </Tex>
        <Tex x={textX} y={textY + 30} anchor={anchor}>
          {`bc = ${formatValue(bc, 3)}`}
        </Tex>
        <g fontWeight={600}>
          <Tex x={textX} y={textY + 66} anchor={anchor}>
            {`C = 2|ad − bc| = ${formatValue(2 * Math.abs(ad - bc), 3)}`}
          </Tex>
        </g>
      </>
    ),
  };
}

export function DeterminantGrid() {
  const [chosen, setChosen] = useState<Id>("bell");
  const state = STATES.find((s) => s.value === chosen)!;
  const [a, b, c, d] = state.amps;
  const concurrence = formatValue(2 * Math.abs(a * d - b * c), 3);
  return (
    <Figure
      panel
      className="not-prose"
      caption="The four amplitudes laid out by the value of each qubit. The determinant is the product along the solid diagonal minus the product along the dashed one. “Four equal” and “one sign flipped” differ in a single sign, and C goes from 0 to 1."
    >
      <Segmented
        label="State"
        className="max-w-md font-sans text-t2"
        options={STATES.map(({ value, label }) => ({ value, label }))}
        value={chosen}
        onChange={setChosen}
      />
      <FigureCanvas
        className="mt-4"
        label={`Two by two grid of amplitudes: a = ${state.shown[0]}, b = ${state.shown[1]}, c = ${state.shown[2]}, d = ${state.shown[3]}. The concurrence, twice the size of ad minus bc, is ${concurrence}.`}
        widths={[350, 900]}
        draw={(frame) => draw(state, frame)}
      />
    </Figure>
  );
}
