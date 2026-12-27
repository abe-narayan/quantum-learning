"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* With p/p_th = 0.1 and a 1% budget over N gates, d >= 2 log10(N) + 3: the
   distance d holds up to N = 10^((d - 3)/2) gates. */
const TREADS = [
  { d: 9, from: 2, to: 3, name: 2.05 },
  // Named to the right of the two marked counts.
  { d: 11, from: 3, to: 4, name: 3.62 },
  { d: 13, from: 4, to: 4.5, name: 4.05 },
];
const MARKS = [
  { gates: 2100, d: 11, label: "2100" },
  { gates: 3100, d: 11, label: "3100" },
];

function draw({ width }: Frame) {
  const height = 260;
  const plot = plotFrame({
    width,
    height,
    x: { name: "log₁₀ of the gate count N", domain: [2, 4.5], ticks: [2, 3, 4] },
    y: { name: "code distance d", domain: [7, 15], ticks: [7, 9, 11, 13, 15] },
  });
  const { x, y, bottom } = plot;
  const path = TREADS.map((t, i) => `${i === 0 ? `M${x(t.from)} ${y(t.d)}` : `V${y(t.d)}`}H${x(t.to)}`).join("");
  return {
    height,
    content: (
      <>
        <Axes plot={plot} />
        {MARKS.map((mark, i) => {
          // Rounded so that server and browser print the same attributes.
          const px = Math.round(x(Math.log10(mark.gates)) * 100) / 100;
          return (
            <g key={mark.gates}>
              <line x1={px} y1={bottom} x2={px} y2={y(mark.d)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
              <circle cx={px} cy={y(mark.d)} r={5} fill={COLOR.ink} />
              <Label x={px + (i === 0 ? -6 : 6)} y={y(mark.d) - 12} anchor={i === 0 ? "end" : "start"}>
                {mark.label}
              </Label>
            </g>
          );
        })}
        <path d={path} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        {TREADS.map((t) => (
          <Label key={t.d} x={x(t.name)} y={y(t.d) + 22}>
            d = {t.d}
          </Label>
        ))}
      </>
    ),
  };
}

export function RoutedDistance() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          The smallest odd distance that meets a 1% failure budget over <var>N</var> gates at <var>p</var> a tenth of
          threshold. Both routed counts, 2100 at 1.5× overhead and 3100 at 2.5×, sit on the <var>d</var> = 11 tread.
        </>
      }
    >
      <FigureCanvas
        label="A staircase of code distance against gate count on a log axis: 9 up to 1,000 gates, 11 up to 10,000, then 13. The points at 2,100 and 3,100 gates are both on the step at 11."
        widths={[320, 640]}
        draw={draw}
      />
    </Figure>
  );
}
