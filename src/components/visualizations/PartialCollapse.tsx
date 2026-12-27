"use client";

/*
 * The partial-measurement rule on ½|00⟩ + ½|01⟩ + (1/√2)|10⟩: keep the
 * amplitudes whose measured bit equals the outcome, then divide them by √P.
 */

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, StateDot, Tex } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

type Qubit = "0" | "1";
type Outcome = "0" | "1";

const KETS = ["00", "01", "10", "11"];
const AMPLITUDES = [0.5, 0.5, Math.SQRT1_2, 0];

const SHOWN: readonly [number, string][] = [
  [0, "0"],
  [0.5, "1/2"],
  [Math.SQRT1_2, "1/√2"],
  [1 / Math.sqrt(3), "1/√3"],
  [Math.sqrt(2 / 3), "√(2/3)"],
  [1, "1"],
];
const show = (value: number) => SHOWN.find(([exact]) => Math.abs(value - exact) < 1e-9)![1];

/* Each |amplitude|² of this state is a multiple of 1/4. */
const quarters = (value: number) => ["0", "1/4", "1/2", "3/4", "1"][Math.round(value * 4)];

function measure(qubit: Qubit, outcome: Outcome) {
  const kept = KETS.map((ket) => ket[Number(qubit)] === outcome);
  const squares = AMPLITUDES.filter((_, i) => kept[i]).map((a) => a * a);
  const probability = squares.reduce((sum, p) => sum + p, 0);
  const after = AMPLITUDES.map((a, i) => (kept[i] ? a / Math.sqrt(probability) : 0));
  return { kept, squares, probability, after };
}

type Result = ReturnType<typeof measure>;

/* The height of an amplitude of 1, and the room above it for its value. */
const UNIT = 132;
const TITLE = 62;
const BLOCK = TITLE + UNIT + 34;

function Panel({ x, y, width, result, outcome, after }: {
  x: number;
  y: number;
  width: number;
  result: Result;
  outcome: Outcome;
  after: boolean;
}) {
  const slot = width / 4;
  const bar = Math.min(34, slot - 22);
  const base = y + TITLE + UNIT;
  const color = outcome === "0" ? COLOR.zero : COLOR.one;
  return (
    <g>
      <Label x={x} y={y + 16}>
        {after ? "After: divided by √P" : "Before the measurement"}
      </Label>
      <line x1={x} x2={x + width} y1={base} y2={base} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {KETS.map((ket, i) => {
        const middle = x + slot * (i + 0.5);
        const value = after ? result.after[i] : AMPLITUDES[i];
        const height = value * UNIT;
        const kept = result.kept[i];
        const old = AMPLITUDES[i] * UNIT;
        return (
          <g key={ket}>
            {height > 0 && (
              <rect
                x={middle - bar / 2}
                y={base - height}
                width={bar}
                height={height}
                fill={kept ? color : "none"}
                stroke={kept ? undefined : COLOR.ink}
                strokeWidth={STROKE.outline}
              />
            )}
            {/* A bar the outcome rules out is crossed through. */}
            {!after && !kept && height > 0 && (
              <path
                d={`M${middle - bar / 2} ${base}l${bar} ${-height}M${middle - bar / 2} ${base - height}l${bar} ${height}`}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
            )}
            {after && kept && old > 0 && (
              <line
                x1={middle - bar / 2 - 7}
                x2={middle + bar / 2 + 7}
                y1={base - old}
                y2={base - old}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
                strokeDasharray={LEVEL_DASH}
              />
            )}
            <Tex x={middle} y={base - height - 8} anchor="middle" halo="ground">
              {show(value)}
            </Tex>
            <Tex x={middle} y={base + 24} anchor="middle">{`|${ket}⟩`}</Tex>
          </g>
        );
      })}
    </g>
  );
}

function draw(qubit: Qubit, outcome: Outcome, { width, narrow }: Frame) {
  const result = measure(qubit, outcome);
  const gap = 56;
  const panel = narrow ? width : (width - gap) / 2;
  const sum = `${result.squares.filter((p) => p > 0).map(quarters).join(" + ")}`;
  const total = quarters(result.probability);
  const terms = result.squares.filter((p) => p > 0).length;
  const top = 40;
  return {
    height: top + (narrow ? 2 * BLOCK + 16 : BLOCK),
    content: (
      <>
        <StateDot cx={10} cy={14} r={9} outcome={outcome === "0" ? 0 : 1} />
        <Tex x={28} y={20}>
          {terms > 1 ? `P = ${sum} = ${total}` : `P = ${total}`}
        </Tex>
        <Panel x={0} y={top} width={panel} result={result} outcome={outcome} after={false} />
        <Panel
          x={narrow ? 0 : panel + gap}
          y={narrow ? top + BLOCK + 16 : top}
          width={panel}
          result={result}
          outcome={outcome}
          after
        />
      </>
    ),
  };
}

export function PartialCollapse() {
  const [qubit, setQubit] = useState<Qubit>("0");
  const [outcome, setOutcome] = useState<Outcome>("0");
  const { after, probability } = measure(qubit, outcome);
  const written = (values: readonly number[]) => KETS.map((ket, i) => `${ket}: ${show(values[i])}`).join(", ");

  return (
    <Figure
      panel
      className="not-prose"
      caption="Bar heights are the amplitudes, which are all real and positive in this state. Crossed bars disagree with the outcome and are removed. The dashed line on each survivor marks its old height, so the stretch by 1/√P is what rises above it."
    >
      <div className="flex flex-wrap gap-x-8 gap-y-3 font-sans">
        <Segmented
          label="Measured qubit"
          className="max-w-xs flex-1 basis-60"
          options={[
            { value: "0", label: "Measure qubit 0" },
            { value: "1", label: "Measure qubit 1" },
          ]}
          value={qubit}
          onChange={setQubit}
        />
        <Segmented
          label="Outcome"
          className="max-w-xs flex-1 basis-60"
          options={[
            { value: "0", label: "It reads 0" },
            { value: "1", label: "It reads 1" },
          ]}
          value={outcome}
          onChange={setOutcome}
        />
      </div>
      <FigureCanvas
        className="mt-5"
        widths={[350, 760]}
        label={`Amplitudes before the measurement: ${written(AMPLITUDES)}. Qubit ${qubit} reads ${outcome} with probability ${quarters(probability)}. Amplitudes afterwards: ${written(after)}.`}
        draw={(frame) => draw(qubit, outcome, frame)}
      />
    </Figure>
  );
}
