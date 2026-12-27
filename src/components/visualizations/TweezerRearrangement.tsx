"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const ROWS = 4;
const COLS = 6;
const PITCH = 38;

/* A made-up loading run: 12 of the 24 sites caught an atom. */
const LOADED = new Set(["0,0", "0,3", "0,5", "1,1", "1,2", "1,4", "2,0", "2,3", "2,5", "3,1", "3,2", "3,4"]);
/* The same 12 atoms moved into a block of 3 rows and 4 columns. */
const SORTED = new Set(
  Array.from({ length: 3 }, (_, r) => Array.from({ length: 4 }, (_, c) => `${r},${c + 1}`)).flat(),
);

function grid(left: number, top: number, filled: Set<string>, title: string) {
  return (
    <g>
      <Label x={left + ((COLS - 1) * PITCH) / 2} y={top} anchor="middle">
        {title}
      </Label>
      {Array.from({ length: ROWS }, (_, row) =>
        Array.from({ length: COLS }, (_, col) => {
          const on = filled.has(`${row},${col}`);
          return (
            <circle
              key={`${row},${col}`}
              cx={left + col * PITCH}
              cy={top + 30 + row * PITCH}
              r={on ? 8 : 9}
              fill={on ? COLOR.ink : "none"}
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
            />
          );
        }),
      )}
    </g>
  );
}

/** Random loading, then the same atoms moved into a gap-free block. */
export function TweezerRearrangement() {
  const draw = ({ width, narrow }: Frame) => {
    const span = (COLS - 1) * PITCH;
    const block = 30 + (ROWS - 1) * PITCH + 16;
    const first = Math.round(narrow ? (width - span) / 2 : width / 4 - span / 2);
    const second = Math.round(narrow ? first : (3 * width) / 4 - span / 2);
    return {
      height: narrow ? 2 * block + 48 : block + 20,
      content: (
        <>
          {grid(first, 18, LOADED, "as loaded")}
          {grid(second, narrow ? block + 46 : 18, SORTED, "after moving atoms")}
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="Tweezer sites before and after rearrangement. A ring is an empty tweezer and a disc holds one atom. The same twelve atoms appear in both. Real arrays are far larger, and the loading pattern here is made up."
    >
      <FigureCanvas
        label="Two grids of 4 by 6 tweezer sites. In the first, 12 sites scattered at random hold atoms. In the second, the same 12 atoms fill a gap-free block of 3 rows by 4 columns."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
