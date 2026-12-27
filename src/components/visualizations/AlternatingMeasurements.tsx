"use client";

import { useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, StateDot } from "@/components/figure/marks";
import { COLOR } from "@/components/figure/spec";

/* 24 measurements after the starting outcome. */
const STEPS = 24;

/* Fixed random numbers, so that a change of p changes only the outcomes it
   has to. Outcome i repeats outcome i-1 when DRAWS[i-1] < p. */
const DRAWS = (() => {
  let s = 2024;
  return Array.from({ length: STEPS }, () => (s = (s * 48271) % 2147483647) / 2147483647);
})();

/* The first outcome is 1: the ancillas start at zero, so that check passes. */
function outcomes(p: number): (0 | 1)[] {
  const run: (0 | 1)[] = [1];
  for (const u of DRAWS) {
    const last = run[run.length - 1];
    run.push(u < p ? last : last === 1 ? 0 : 1);
  }
  return run;
}

export function AlternatingMeasurements() {
  const [p, setP] = useState(0.9);
  const run = outcomes(p);
  const repeats = run.filter((y, i) => i > 0 && y === run[i - 1]).length;

  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 800);
    const perRow = narrow ? 9 : 25;
    const gap = Math.min(narrow ? 36 : 31, (w - 16) / perRow);
    // Room at the left of each row for the mark that belongs to its first outcome.
    const start = gap / 2 + 4;
    const rowHeight = 68;
    const rows = Math.ceil(run.length / perRow);
    const height = rows * rowHeight + 4;
    return {
      height,
      content: (
        <>
          {run.map((y, i) => {
            const x = start + (i % perRow) * gap;
            const top = Math.floor(i / perRow) * rowHeight;
            return (
              <g key={i}>
                <StateDot cx={x} cy={top + 14} r={8.5} outcome={y} />
                <Label x={x} y={top + 40} anchor="middle">
                  {y}
                </Label>
                {i > 0 && (
                  <text x={x - gap / 2} y={top + 60} textAnchor="middle" fill={COLOR.ink2}>
                    {y === run[i - 1] ? "=" : "≠"}
                  </text>
                )}
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="One sample run of the alternating measurements, for a witness that is an eigenvector of the acceptance operator. Outcomes are listed in order, starting from the ancilla check that passes by construction, and = marks an outcome that repeats the one before. With completeness 2/3 and soundness 1/3, Arthur accepts when more than half repeat. A short run like this one can still be misjudged; a longer one rarely is."
    >
      <div className="grid gap-y-5">
        <FigureCanvas
          label={`A row of ${STEPS + 1} measurement outcomes, each 0 or 1. ${repeats} of the ${STEPS} outcomes after the first repeat the one before.`}
          draw={draw}
          widths={[350, 800]}
        />
        <Slider
          label="Chance p that this witness is accepted"
          value={p}
          min={0.05}
          max={0.95}
          step={0.05}
          format={(v) => v.toFixed(2)}
          onChange={setP}
        />
        <Readouts
          items={[
            { label: "Repeats", value: `${repeats} of ${STEPS}` },
            { label: "Arthur", value: repeats > STEPS / 2 ? "accepts" : "rejects" },
          ]}
        />
      </div>
    </Figure>
  );
}
