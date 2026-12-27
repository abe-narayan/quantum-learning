"use client";

import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE, TEXT } from "@/components/figure/spec";

/* Lower class first. Each is a theorem. */
const PROVED = [
  ["P", "NP"],
  ["P", "BQP"],
  ["NP", "QMA"],
  ["BQP", "QMA"],
  ["QMA", "PSPACE"],
] as const;

type Name = (typeof PROVED)[number][number];

export function ComplexityMap() {
  function draw({ width, narrow }: Frame) {
    const middle = width / 2;
    const spread = narrow ? 105 : Math.min(180, width / 2 - 200);
    const at: Record<Name, [number, number]> = {
      PSPACE: [middle, 30],
      QMA: [middle, 140],
      NP: [middle - spread, 270],
      BQP: [middle + spread, 270],
      P: [middle, 400],
    };
    const name = (x: number, y: number, text: string) => (
      <text x={x} y={y + 6} textAnchor="middle" style={{ fontSize: TEXT.math + 2, fontWeight: 600 }}>
        {text}
      </text>
    );
    /* A note beside a class. A phone has no room beside NP and BQP, so theirs go
       underneath, low enough that the lines have moved in and clear them. */
    const note = (of: Name, side: -1 | 1, lines: readonly string[]) => {
      const [x, y] = at[of];
      const under = narrow && of !== "QMA";
      const anchor = (under ? side > 0 : side < 0) ? "end" : "start";
      const nx = under ? (side < 0 ? 0 : width - 1) : x + side * (narrow ? 40 : 46);
      const ny = under ? y + 70 : y + 5.5 - (lines.length - 1) * 10;
      return lines.map((line, i) => (
        <Label key={line} x={nx} y={ny + i * 20} anchor={anchor} muted halo="ground">
          {line}
        </Label>
      ));
    };
    return {
      height: narrow ? 450 : 430,
      content: (
        <>
          {PROVED.map(([low, high]) => (
            <line
              key={low + high}
              x1={at[low][0]}
              y1={at[low][1] - 18}
              x2={at[high][0]}
              y2={at[high][1] + 18}
              stroke={COLOR.ink}
              strokeWidth={STROKE.outline}
            />
          ))}
          {(Object.keys(at) as Name[]).map((key) => (
            <g key={key}>{name(at[key][0], at[key][1], key)}</g>
          ))}
          {name(middle, 252, "?")}
          <Label x={middle} y={285} anchor="middle" muted>
            neither is proved
          </Label>
          <Label x={middle} y={305} anchor="middle" muted>
            inside the other
          </Label>
          {note("QMA", 1, narrow ? ["Local", "Hamiltonian", "is complete"] : ["Local Hamiltonian", "is complete"])}
          {note("NP", -1, narrow ? ["3-SAT is", "complete"] : ["3-SAT is complete"])}
          {note("BQP", 1, narrow ? ["contains", "factoring", "(Shor)"] : ["contains factoring", "(Shor)"])}
        </>
      ),
    };
  }

  return (
    <FigureCanvas
      widths={[350, 600, 720]}
      draw={draw}
      label="Map of complexity classes. Lines show proved inclusions: P is inside NP and BQP, both are inside QMA, and QMA is inside PSPACE. No inclusion between NP and BQP is proved in either direction. 3-SAT is complete for NP, Local Hamiltonian is complete for QMA, and factoring is in BQP (Shor)."
    />
  );
}
