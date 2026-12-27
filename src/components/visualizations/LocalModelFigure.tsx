"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Arrow, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/** The causal layout of a local hidden-variable model: λ goes to both sides,
 *  each setting only to its own. */
function draw({ width, narrow }: Frame) {
  const box = narrow ? 96 : 140;
  const inset = narrow ? 8 : 56;
  const sides = [
    { x: inset, name: "Alice", setting: "a or a′", out: "A(a, λ) = ±1" },
    { x: width - inset - box, name: "Bob", setting: "b or b′", out: "B(b, λ) = ±1" },
  ];
  const source = narrow ? 62 : 88;
  const mid = width / 2;
  const top = 68;
  const h = 64;
  const axis = top + h / 2;
  return {
    height: 214,
    content: (
      <>
        <rect x={mid - source / 2} y={axis - 24} width={source} height={48} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <Label x={mid} y={axis + 5.5} anchor="middle">
          source
        </Label>
        {sides.map((side, i) => {
          const centre = side.x + box / 2;
          const from = mid + (i === 0 ? -source / 2 : source / 2);
          const to = i === 0 ? side.x + box : side.x;
          return (
            <g key={side.name}>
              <Arrow from={[from, axis]} to={[to, axis]} />
              <Tex x={(from + to) / 2} y={axis - 10} anchor="middle">
                λ
              </Tex>
              <Label x={centre} y={16} anchor="middle" muted>
                setting
              </Label>
              <Tex x={centre} y={36} anchor="middle">
                {side.setting}
              </Tex>
              <Arrow from={[centre, 44]} to={[centre, top]} />
              <ApparatusRect x={side.x} y={top} width={box} height={h} label={side.name} />
              <Arrow from={[centre, top + h]} to={[centre, top + h + 36]} />
              <Label x={centre} y={top + h + 56} anchor="middle" muted>
                outcome
              </Label>
              <Tex x={centre} y={top + h + 76} anchor="middle">
                {side.out}
              </Tex>
            </g>
          );
        })}
      </>
    ),
  };
}

export function LocalModelFigure() {
  return (
    <Figure
      className="not-prose"
      caption="What a local hidden-variable model allows. The source sends the same λ both ways, and each device sees λ and its own setting. No line runs from either setting to the other device, and that absence is the locality assumption."
    >
      <FigureCanvas
        label="A source sends the hidden variable λ to Alice's device on the left and Bob's device on the right. Alice's setting enters only her device, which outputs A(a, λ) equal to plus or minus 1. Bob's setting enters only his, which outputs B(b, λ)."
        widths={[350, 640]}
        draw={draw}
      />
    </Figure>
  );
}
