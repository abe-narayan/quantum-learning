"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Leader, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* The free particle plus an attractive delta well −g δ(x), with g = 1 and
   ħ = m = 1: G(0, 0; z) = −i / (√(2z) − ig), Im √z > 0. */
const POLE = -0.5;
/* Im G just above the cut; just below it is the negative of this. */
export const imAbove = (E: number) => -Math.sqrt(2 * E) / (2 * E + 1);

const DOMAIN = [-1.5, 4] as const;
const TICKS = [-1, 0, 1, 2, 3, 4];

function draw({ width, narrow }: Frame) {
  const top = narrow ? 210 : 230;
  const bottom = narrow ? 260 : 280;
  const plane = plotFrame({
    width,
    height: top,
    x: { name: "Re z", domain: DOMAIN, ticks: TICKS },
    y: { name: "Im z", domain: [-1, 1], ticks: [-1, 0, 1] },
  });
  const jump = plotFrame({
    width,
    height: bottom,
    at: [0, top + 8],
    x: { name: "energy E, natural units", domain: DOMAIN, ticks: TICKS },
    y: { name: "Im G(0, 0; E ± i0)", domain: [-0.65, 0.65], ticks: [-0.5, 0, 0.5] },
  });

  const axisY = plane.y(0);
  const pole = plane.x(POLE);
  const start = plane.x(0);
  const end = plane.x(DOMAIN[1]);
  const teeth = Math.floor((end - start) / 8);
  const cut = Array.from({ length: teeth + 1 }, (_, i) => {
    const x = start + ((end - start) * i) / teeth;
    const y = axisY + (i === 0 || i === teeth ? 0 : i % 2 ? -5 : 5);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join("");
  const probe = plane.x(1);

  return {
    height: top + 8 + bottom,
    content: (
      <>
        <Axes plot={plane} />
        <path d={cut} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <path
          d={`M${pole - 6} ${axisY - 6}l12 12M${pole - 6} ${axisY + 6}l12 -12`}
          stroke={COLOR.ink}
          strokeWidth={STROKE.curve}
        />
        <Leader points={[[pole, axisY - 9], [pole + 6, plane.y(0.72)]]} />
        <Label x={pole - 6} y={plane.y(0.82)} halo="ground">
          pole: bound state
        </Label>
        <Label x={end} y={plane.y(-0.3)} anchor="end" halo="ground">
          cut: continuum
        </Label>
        <Arrow from={[probe, plane.y(0.62)]} to={[probe, axisY - 9]} width={STROKE.line} />
        <Tex x={probe + 8} y={plane.y(0.42)} halo="ground">
          E + i0
        </Tex>
        <Arrow from={[probe, plane.y(-0.68)]} to={[probe, axisY + 9]} width={STROKE.line} />
        <Tex x={probe + 8} y={plane.y(-0.68)} halo="ground">
          E − i0
        </Tex>

        <Axes plot={jump} />
        <Curve plot={jump} data={(E) => imAbove(E)} from={0} />
        <Curve plot={jump} data={(E) => -imAbove(E)} from={0} dashed />
        <Label x={jump.x(1.1)} y={jump.y(0.5) - 4} halo="ground">
          below the cut
        </Label>
        <Label x={jump.x(1.1)} y={jump.y(-0.5) + 14} halo="ground">
          above the cut
        </Label>
        <Arrow from={[jump.x(3), jump.y(-imAbove(3))]} to={[jump.x(3), jump.y(imAbove(3))]} width={STROKE.line} both />
        <Label x={jump.x(3) + 8} y={jump.y(0.12)}>
          jump
        </Label>
      </>
    ),
  };
}

export function ResolventPlane() {
  return (
    <Figure
      className="not-prose"
      caption="The resolvent of a free particle with an attractive delta well −g δ(x), with g = 1 and ħ = m = 1. Top: one pole at z = −g²/2 and a cut along z ≥ 0. Bottom: Im G at the origin takes opposite values just above and just below the cut."
    >
      <FigureCanvas
        label="Top: the complex energy plane, with a cross marking a pole at minus one half on the real axis and a zigzag branch cut from zero rightward; arrows approach the cut from above and below. Bottom: the imaginary part of the Green's function against energy, negative just above the cut and the mirror image, positive, just below it, so it jumps across the cut."
        draw={draw}
      />
    </Figure>
  );
}
