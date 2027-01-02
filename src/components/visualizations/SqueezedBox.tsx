"use client";

import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Label, StateDot } from "@/components/figure/marks";
import { formatTick, linearScale } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

const PARTICLES = 10;
/* Energies in units of the ground energy of the box at its starting length. */
const BOSON_TOTAL = PARTICLES;
/* Two per level in n = 1 to 5. */
const FERMION_TOTAL = [1, 2, 3, 4, 5].reduce((sum, n) => sum + 2 * n * n, 0);

const TOP = 34;
/* Tall enough that n = 1 stands clear of the floor and of n = 2. */
const FLOOR = 414;
const HIGHEST = 60;
const WALL = 10;
const SHORTEST = 0.65;

const short = (value: number) => String(Number(value.toFixed(1)));

/**
 * Ten bosons and ten spin-1/2 fermions at zero temperature in a box whose right
 * wall the reader can push in. Level n of a box of length L has energy n²/L².
 */
export function SqueezedBox({ ariaLabel }: { ariaLabel: string }) {
  const [length, setLength] = useState(1);
  const factor = 1 / (length * length);
  const bosons = BOSON_TOTAL * factor;
  const fermions = FERMION_TOTAL * factor;
  const words = `box length ${length.toFixed(2)} of the start`;

  function draw({ width, narrow }: Frame) {
    const y = linearScale([0, HIGHEST], [FLOOR, TOP]);
    const axisX = 30;
    /* The room at the right is for the handle's arrowhead. */
    const half = (width - axisX - 22) / 2;
    /* Inner width of the box at its starting length. */
    const full = half - 2 * WALL - (narrow ? 8 : 40);
    const inner = full * length;
    const r = narrow ? 5 : 6;
    const lefts = [axisX + 8 + WALL, axisX + 8 + half + WALL];
    const levels = [1, 2, 3, 4, 5, 6, 7].filter((n) => n * n * factor <= HIGHEST);

    const box = (x: number) => (
      <g>
        <ApparatusRect x={x - WALL} y={TOP} width={WALL} height={FLOOR - TOP} />
        <ApparatusRect x={x + inner} y={TOP} width={WALL} height={FLOOR - TOP} />
        <line x1={x} y1={FLOOR} x2={x + inner} y2={FLOOR} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {levels.map((n) => (
          <line
            key={n}
            x1={x}
            y1={y(n * n * factor)}
            x2={x + inner}
            y2={y(n * n * factor)}
            stroke={COLOR.ink}
            strokeWidth={STROKE.line}
            strokeDasharray={LEVEL_DASH}
          />
        ))}
      </g>
    );

    /* All ten bosons in n = 1, on two rows where one would not hold them. */
    const bosonX = lefts[0] + inner / 2;
    const perRow = inner >= PARTICLES * (2 * r + 1) ? PARTICLES : PARTICLES / 2;
    const pitch = Math.min(2 * r + 4, inner / perRow);
    /* Left of centre on a phone, to leave the level names room at the right. */
    const pairX = lefts[1] + inner * (narrow ? 0.22 : 0.5);

    return {
      height: FLOOR + 76,
      content: (
        <>
          <Label x={0} y={16} muted>
            energy, in E₁ of the starting box
          </Label>
          <line x1={axisX} y1={TOP} x2={axisX} y2={FLOOR} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {[0, 10, 20, 30, 40, 50, 60].map((t) => (
            <g key={t}>
              <line x1={axisX - TICK_LENGTH} y1={y(t)} x2={axisX} y2={y(t)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={axisX - TICK_LENGTH - 4} y={y(t) + 5.5} anchor="end" muted>
                {formatTick(t)}
              </Label>
            </g>
          ))}
          {box(lefts[0])}
          {box(lefts[1])}

          {/* Named in the fermion box, whose two dots a level leave room. The
              lines of both boxes are at the same heights. */}
          {levels.map((n) => (
            <Label key={n} x={lefts[1] + inner - 12} y={y(n * n * factor) - 3} anchor="end" muted>
              {`n = ${n}`}
            </Label>
          ))}

          {Array.from({ length: PARTICLES }, (_, i) => (
            <circle
              key={i}
              cx={bosonX + ((i % perRow) - (perRow - 1) / 2) * pitch}
              cy={y(factor) - Math.floor(i / perRow) * (2 * r + 1)}
              r={r}
              fill={COLOR.ink}
              stroke={COLOR.ground}
              strokeWidth={1}
            />
          ))}

          {[1, 2, 3, 4, 5].map((n) =>
            ([0, 1] as const).map((spin) => (
              <StateDot
                key={`${n}-${spin}`}
                cx={pairX + (spin === 0 ? -1 : 1) * (r + 1.5)}
                cy={y(n * n * factor)}
                r={r}
                outcome={spin}
              />
            )),
          )}

          {lefts.map((x, i) => (
            <g key={x}>
              <Label x={x - WALL} y={FLOOR + 24}>
                {i === 0 ? "10 bosons, spin 0" : "10 fermions, spin ½"}
              </Label>
              <Label x={x - WALL} y={FLOOR + 46} muted>
                {i === 0 ? "all in n = 1" : "two each, n = 1 to 5"}
              </Label>
              <Label x={x - WALL} y={FLOOR + 68}>
                <tspan fontWeight={600}>{`total ${short(i === 0 ? bosons : fermions)} E₁`}</tspan>
              </Label>
            </g>
          ))}

          <Handle
            axis="x"
            x={lefts[1] + inner + WALL / 2}
            y={y(45)}
            value={length}
            min={SHORTEST}
            max={1}
            step={0.01}
            label="Right wall of both boxes"
            valueText={`${words}, bosons ${short(bosons)} and fermions ${short(fermions)} in total`}
            fromPoint={([px]) => (px - lefts[1] - WALL / 2) / full}
            onChange={setLength}
          />
        </>
      ),
    };
  }

  return (
    <Figure
      panel
      className="not-prose"
      caption="Drag the right-hand wall of the fermion box to squeeze both boxes. Every level rises as 1 over the length squared, and the fermions, stacked up to n = 5, have eleven times as much energy to raise. Particles on one level are drawn side by side, or in two rows, only so they can be counted. Left out: forces between the particles, and temperature."
    >
      <FigureCanvas shrink role="group" label={ariaLabel} draw={draw} widths={[350, 900]} />
      <Readouts
        className="mt-4 max-w-md"
        items={[
          { label: "Length of the box", value: `${length.toFixed(2)} of the start` },
          { label: "Squeezing adds, bosons", value: `${short(bosons - BOSON_TOTAL)} E₁` },
          { label: "Squeezing adds, fermions", value: `${short(fermions - FERMION_TOTAL)} E₁` },
        ]}
      />
    </Figure>
  );
}
