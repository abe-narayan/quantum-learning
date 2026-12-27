"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

function draw({ width }: Frame) {
  const w = Math.min(width, 520);
  const cx = w / 2;
  const rx = Math.min(130, (w - 16) / 3.1);
  const ry = Math.round(rx * 0.86);
  const shift = rx * 0.52;
  const cy = 48 + ry;
  const height = cy + ry + 18;

  const lens = (x: number) => (
    <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} strokeDasharray={LEVEL_DASH} />
  );
  const name = (x: number, y: number, text: string) => (
    <text x={x} y={y} textAnchor="middle" fontWeight={600} fill={COLOR.ink}>
      {text}
    </text>
  );

  return {
    height,
    content: (
      <>
        <rect x={1} y={1} width={w - 2} height={height - 2} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        {name(48, 26, "PSPACE")}
        {lens(cx - shift)}
        {lens(cx + shift)}
        {name(cx - shift - rx * 0.46, cy + 5.5, "BQP")}
        {name(cx + shift + rx * 0.46, cy + 5.5, "NP ∩ coNP")}
        <circle cx={cx} cy={cy + ry * 0.34} r={17} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        {name(cx, cy + ry * 0.34 + 5.5, "P")}
        <circle cx={cx} cy={cy - ry * 0.26} r={5} fill={COLOR.ink} />
        <Label x={cx} y={cy - ry * 0.26 - 12} anchor="middle">
          factoring
        </Label>
      </>
    ),
  };
}

export function FactoringPlacement() {
  return (
    <Figure
      className="not-prose"
      caption="Factoring is proven to lie in both BQP and NP ∩ coNP. It is drawn outside P because no polynomial-time classical algorithm is known, and it is not known to be NP-complete. Dashed outlines mark an open relation, and the sizes of the regions mean nothing."
    >
      <FigureCanvas
        label="A box labeled PSPACE holds two overlapping dashed ellipses labeled BQP and NP intersect coNP. A small solid circle labeled P sits in their overlap. A dot labeled factoring is also in the overlap, outside the P circle."
        draw={draw}
        widths={[330, 520]}
      />
    </Figure>
  );
}
