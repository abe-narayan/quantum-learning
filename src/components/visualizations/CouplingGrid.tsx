"use client";

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const CASES = {
  "1,0.5": { j1: 1, j2: 0.5, label: "1 and ½" },
  "1,1": { j1: 1, j2: 1, label: "1 and 1" },
  "2,1": { j1: 2, j2: 1, label: "2 and 1" },
} as const;

type Case = keyof typeof CASES;

const ROW = 48;
const TOP = 52;

/* "−3/2", "0", "1": quantum numbers as a textbook prints them. */
function half(value: number) {
  const sign = value < 0 ? "−" : "";
  const size = Math.abs(value);
  return Number.isInteger(size) ? `${sign}${size}` : `${sign}${Math.round(size * 2)}/2`;
}

/* From -j to j in whole steps. */
const range = (j: number) => Array.from({ length: Math.round(2 * j) + 1 }, (_, i) => i - j);

/**
 * Product states |m₁, m₂⟩ in rows of equal m = m₁ + m₂, beside one column of
 * rungs for each multiplet j. A row holds as many states as rungs.
 */
export function CouplingGrid({ ariaLabel }: { ariaLabel: string }) {
  const [chosen, setChosen] = useState<Case>("1,0.5");
  const { j1, j2 } = CASES[chosen];
  const top = j1 + j2;
  const rows = range(top).reverse();
  const multiplets = range(Math.min(j1, j2)).map((k) => Math.max(j1, j2) - k);

  const draw = ({ width, narrow }: Frame) => {
    const height = TOP + rows.length * ROW + 4;
    const nameWidth = narrow ? 40 : 56;
    const column = narrow ? 36 : 72;
    const ladders = multiplets.length * column;
    const statesLeft = nameWidth;
    const statesRight = width - ladders - (narrow ? 6 : 40);
    // A rectangle of states seen corner on: m₁ − m₂ runs across.
    const unit = Math.min(48, (statesRight - statesLeft - 44) / (2 * top));
    const middle = (statesLeft + statesRight) / 2;
    const y = (m: number) => TOP + (top - m) * ROW + 16;
    const states = range(j1).flatMap((m1) => range(j2).map((m2) => ({ m1, m2 })));

    return {
      height,
      content: (
        <>
          <Tex x={18} y={38} anchor="middle">
            m
          </Tex>
          <Label x={middle} y={16} anchor="middle" muted>
            product states
          </Label>
          <Tex x={middle} y={38} anchor="middle">
            (m_1, m_2)
          </Tex>
          <Label x={width - ladders / 2} y={16} anchor="middle" muted>
            multiplet{" "}
            <tspan fontStyle="italic" style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
              j
            </tspan>
          </Label>
          {rows.map((m) => (
            <g key={m}>
              <line
                x1={statesLeft}
                y1={y(m)}
                x2={width - 2}
                y2={y(m)}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
                strokeDasharray={LEVEL_DASH}
                opacity={0.35}
              />
              <Tex x={18} y={y(m) + 6} anchor="middle" halo="ground">
                {half(m)}
              </Tex>
            </g>
          ))}
          {states.map(({ m1, m2 }) => {
            const cx = middle + (m1 - m2) * unit;
            const cy = y(m1 + m2);
            return (
              <g key={`${m1},${m2}`}>
                <circle cx={cx} cy={cy} r={6} fill={COLOR.ink} />
                <Label x={cx} y={cy + 24} anchor="middle" halo="ground">
                  {`${half(m1)}, ${half(m2)}`}
                </Label>
              </g>
            );
          })}
          {multiplets.map((j, i) => {
            const cx = width - ladders + column * (i + 0.5);
            return (
              <g key={j}>
                <Tex x={cx} y={38} anchor="middle">
                  {half(j)}
                </Tex>
                <line x1={cx} y1={y(j)} x2={cx} y2={y(-j)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
                {range(j).map((m) => (
                  <line key={m} x1={cx - 14} y1={y(m)} x2={cx + 14} y2={y(m)} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
                ))}
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure panel>
      <div className="grid justify-items-center gap-4">
        <div className="w-full max-w-80">
          <p className="mb-1.5 text-center font-sans text-t2">
            <span className="font-serif">
              <i>j</i>
              <sub>1</sub>
            </span>{" "}
            and{" "}
            <span className="font-serif">
              <i>j</i>
              <sub>2</sub>
            </span>
          </p>
          <Segmented
            label="The two angular momenta j1 and j2"
            options={(Object.keys(CASES) as Case[]).map((key) => ({ value: key, label: CASES[key].label }))}
            value={chosen}
            onChange={setChosen}
          />
        </div>
        <FigureCanvas label={ariaLabel} draw={draw} widths={[350, 640]} className="max-w-[40rem]" />
      </div>
    </Figure>
  );
}
