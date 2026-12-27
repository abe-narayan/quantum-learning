"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";

/* The eigenstates √(2/L) sin(nπx/L) with x in units of L, so ψ is in 1/√L. */
const state = (n: number) => (x: number) => Math.SQRT2 * Math.sin(n * Math.PI * x);
const WALL = 8;

function draw({ width, narrow }: Frame) {
  const height = narrow ? 300 : 320;
  const plot = plotFrame({
    width,
    height,
    x: { name: "position x/L", domain: [0, 1], ticks: [0, 0.5, 1], gutter: WALL },
    y: { name: "ψ, in units of 1/√L", domain: [-2, 2], ticks: [-1, 0, 1] },
    right: WALL + 6,
  });
  const { x, y, top, bottom } = plot;

  return {
    height,
    content: (
      <>
        <ApparatusRect x={x(0) - WALL} y={top} width={WALL} height={bottom - top} />
        <ApparatusRect x={x(1)} y={top} width={WALL} height={bottom - top} />
        <Axes plot={plot} />
        <Curve plot={plot} data={state(1)} />
        <Curve plot={plot} data={state(3)} dashed />
        <Tex x={x(0.5)} y={y(Math.SQRT2) - 10} anchor="middle">
          n = 1,  E_1
        </Tex>
        <Label x={x(0.5)} y={y(-Math.SQRT2) + 24} anchor="middle" halo="ground">
          {narrow ? "n = 3, nine times E₁" : "n = 3, with nine times the kinetic energy"}
        </Label>
      </>
    ),
  };
}

/** Two eigenstates of one well: three times the wavenumber, nine times the energy. */
export function WellCurvature() {
  return (
    <Figure
      className="not-prose"
      caption="The first and third eigenstates of an infinite well of width L, at t = 0. The third bends nine times as sharply for the same height, and inside the well, where V = 0, all of its energy is kinetic: Eₙ = n²π²ħ²/2mL²."
    >
      <FigureCanvas
        label="Two waves between two walls. The solid one, n = 1, is a single arch. The dashed one, n = 3, has three half waves of the same height, so it curves much more sharply."
        draw={draw}
      />
    </Figure>
  );
}
