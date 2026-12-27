"use client";

/**
 * Where conjugation by T sends X: the equator of the Bloch sphere seen from
 * above, with one arrow that turns by 45 degrees for every T applied.
 * T^k X T^-k = cos(kπ/4) X + sin(kπ/4) Y.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const STEPS = [
  { gate: "no gate", result: "X" },
  { gate: "T", result: "(X + Y)/√2" },
  { gate: "T² = S", result: "Y" },
  { gate: "T³ = ST", result: "(−X + Y)/√2" },
  { gate: "T⁴ = Z", result: "−X" },
  { gate: "T⁵ = ZT", result: "−(X + Y)/√2" },
  { gate: "T⁶ = S†", result: "−Y" },
  { gate: "T⁷ = T†", result: "(X − Y)/√2" },
  { gate: "T⁸ = I", result: "X" },
];

const SIZE = 300;
const RADIUS = 104;

function draw(k: number, { width }: Frame) {
  const cx = width / 2;
  const cy = SIZE / 2;
  const on = (step: number, r = RADIUS): Point => [
    cx + r * Math.cos((step * Math.PI) / 4),
    cy - r * Math.sin((step * Math.PI) / 4),
  ];
  return {
    height: SIZE,
    content: (
      <>
        <circle cx={cx} cy={cy} r={RADIUS} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line x1={cx - RADIUS} x2={cx + RADIUS} y1={cy} y2={cy} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line x1={cx} x2={cx} y1={cy - RADIUS} y2={cy + RADIUS} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((step) => {
          const [x, y] = on(step);
          const pauli = step % 2 === 0;
          return (
            <circle
              key={step}
              cx={x}
              cy={y}
              r={pauli ? 6 : 4}
              fill={pauli ? COLOR.ink : COLOR.ground}
              stroke={COLOR.ink}
              strokeWidth={STROKE.outline}
            />
          );
        })}
        {[
          { text: "X", step: 0, anchor: "start" as const, dx: 12, dy: 5.5 },
          { text: "Y", step: 2, anchor: "middle" as const, dx: 0, dy: -14 },
          { text: "−X", step: 4, anchor: "end" as const, dx: -12, dy: 5.5 },
          { text: "−Y", step: 6, anchor: "middle" as const, dx: 0, dy: 24 },
        ].map(({ text, step, anchor, dx, dy }) => (
          <Label key={text} x={on(step)[0] + dx} y={on(step)[1] + dy} anchor={anchor}>
            {text}
          </Label>
        ))}
        <Arrow from={[cx, cy]} to={on(k, RADIUS - 8)} />
      </>
    ),
  };
}

export function TurnByT() {
  const [k, setK] = useState(0);
  const { gate, result } = STEPS[k];
  const pauli = k % 2 === 0;

  return (
    <Figure
      panel
      className="not-prose max-w-measure"
      caption="The equator of the Bloch sphere, seen from the |0⟩ end. Filled discs are the Pauli directions, the only places on this circle where a Clifford gate can send X; rings are the directions halfway between. The other two Pauli directions, ±Z, point out of and into the page."
    >
      <div className="flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-75">
          <FigureCanvas
            widths={[300, 300]}
            draw={(frame) => draw(k, frame)}
            label={`Circle with the directions X, Y, minus X and minus Y marked. After ${gate}, the arrow that started along X points to ${result}.`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <Slider label="T gates applied" value={k} min={0} max={8} step={1} onChange={setK} />
          <dl aria-live="polite" className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="whitespace-nowrap text-ink-2">gate</dt>
            <dd className="font-serif">{gate}</dd>
            <dt className="whitespace-nowrap text-ink-2">sends X to</dt>
            <dd className="font-serif whitespace-nowrap">{result}</dd>
            <dt className="whitespace-nowrap text-ink-2">is it a Pauli?</dt>
            <dd className="font-semibold">{pauli ? "yes" : "no"}</dd>
          </dl>
        </div>
      </div>
    </Figure>
  );
}
