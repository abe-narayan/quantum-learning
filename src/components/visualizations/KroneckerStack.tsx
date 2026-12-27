"use client";

/**
 * A tensor product of two column vectors as stacked blocks: one copy of the
 * second vector for each component of the first, scaled by that component.
 */
import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { formatTick } from "@/components/figure/scale";
import { COLOR, STROKE } from "@/components/figure/spec";

const U = [1, 2];
const V = [0, 1, -1];
const CELL = { w: 44, h: 34 };
const BETWEEN = 10;
const TOP = 34;

export function KroneckerStack() {
  const [order, setOrder] = useState<"uv" | "vu">("uv");
  const [first, second] = order === "uv" ? [U, V] : [V, U];
  const [a, b] = order === "uv" ? ["u", "v"] : ["v", "u"];
  const blocks = first.map((scale) => second.map((value) => scale * value));
  const stack = blocks.flat();

  const draw = ({ width, narrow }: Frame) => {
    const gap = narrow ? 38 : 52;
    const tall = stack.length * CELL.h + (blocks.length - 1) * BETWEEN;
    const height = TOP + tall + 8;
    const middle = TOP + tall / 2;
    const whole = 3 * CELL.w + 2 * gap + 74;
    const x0 = Math.max(0, Math.round((width - whole) / 2));
    const x1 = x0 + CELL.w + gap;
    const x2 = x1 + CELL.w + gap;

    /* A column of numbers in square-cornered brackets, its name above. */
    const column = (x: number, y: number, values: number[], key?: string) => (
      <g key={key}>
        <rect x={x} y={y} width={CELL.w} height={values.length * CELL.h} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        {values.map((value, i) => (
          <g key={i}>
            {i > 0 && <line x1={x} y1={y + i * CELL.h} x2={x + CELL.w} y2={y + i * CELL.h} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.45} />}
            <Tex x={x + CELL.w / 2} y={y + i * CELL.h + 23} anchor="middle">
              {formatTick(value)}
            </Tex>
          </g>
        ))}
      </g>
    );
    const firstTop = Math.round(middle - (first.length * CELL.h) / 2);
    const secondTop = Math.round(middle - (second.length * CELL.h) / 2);

    return {
      height,
      content: (
        <>
          <Tex x={x0 + CELL.w / 2} y={firstTop - 10} anchor="middle">
            {a}
          </Tex>
          <Tex x={x1 + CELL.w / 2} y={secondTop - 10} anchor="middle">
            {b}
          </Tex>
          <Tex x={x2 + CELL.w / 2} y={TOP - 10} anchor="middle">
            {`${a} ⊗ ${b}`}
          </Tex>
          {column(x0, firstTop, first)}
          <Tex x={x0 + CELL.w + gap / 2} y={middle + 6} anchor="middle">
            ⊗
          </Tex>
          {column(x1, secondTop, second)}
          <Tex x={x1 + CELL.w + gap / 2} y={middle + 6} anchor="middle">
            =
          </Tex>
          {blocks.map((values, i) => {
            const y = TOP + i * (second.length * CELL.h + BETWEEN);
            const h = second.length * CELL.h;
            const edge = x2 + CELL.w + 8;
            return (
              <g key={i}>
                {column(x2, y, values)}
                <path d={`M${edge} ${y + 2}h6v${h - 4}h-6`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
                <Label x={edge + 14} y={y + h / 2 + 5.5}>
                  {`${formatTick(first[i])} × ${b}`}
                </Label>
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure panel className="not-prose max-w-md">
      <Segmented
        label="Order of the factors"
        options={[
          { value: "uv", label: "u ⊗ v" },
          { value: "vu", label: "v ⊗ u" },
        ]}
        value={order}
        onChange={(value) => setOrder(value as "uv" | "vu")}
        className="mb-4"
      />
      <FigureCanvas
        widths={[350, 400]}
        draw={draw}
        label={`${a} ⊗ ${b} for u = (1, 2) and v = (0, 1, −1): ${first.map((scale) => `${formatTick(scale)} times ${b}`).join(", then ")}, stacked as (${stack.map(formatTick).join(", ")}).`}
      />
    </Figure>
  );
}
