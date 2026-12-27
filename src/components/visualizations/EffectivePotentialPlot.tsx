"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Tex } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";

/* Hydrogen in atomic units: energies in hartree, lengths in Bohr radii. */
const v = (l: number) => (r: number) => -1 / r + (l * (l + 1)) / (2 * r * r);

/* The minimum of V for l > 0 is at r = l(l+1), where V = -1 / (2 l(l+1)). */
const MINIMA = [1, 2].map((l) => [l * (l + 1), -1 / (2 * l * (l + 1))] as const);

/** The effective potential for l = 0, 1 and 2 on one pair of axes. */
export function EffectivePotentialPlot() {
  function draw({ width, narrow }: Frame) {
    const height = narrow ? 320 : 360;
    const plot = plotFrame({
      width,
      height,
      x: { name: "distance r, Bohr radii", domain: [0, 12], ticks: [0, 2, 4, 6, 8, 10, 12] },
      y: { name: "effective potential, hartree", domain: [-0.6, 0.6], ticks: [-0.5, -0.25, 0, 0.25, 0.5] },
    });
    const at = (r: number, value: number) => ({ x: plot.x(r), y: plot.y(value) });
    const names = [
      { text: "l = 0", ...at(2.6, -0.49) },
      // Under its well: the two walls are too close to name on a phone.
      { text: "l = 1", ...at(0.8, -0.36) },
      { text: "l = 2", ...at(2.2, 0.36) },
    ];
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <Curve plot={plot} data={v(0)} from={0.05} dashed />
          <Curve plot={plot} data={v(1)} from={0.05} />
          {/* A third line style, inherited by the path inside. */}
          <g strokeDasharray="2 4">
            <Curve plot={plot} data={v(2)} from={0.05} />
          </g>
          <Dots plot={plot} points={MINIMA} />
          {names.map((n) => (
            <Tex key={n.text} x={n.x} y={n.y} halo="ground">
              {n.text}
            </Tex>
          ))}
        </>
      ),
    };
  }

  return (
    <Figure
      caption={
        <>
          <i>V</i>
          <sub>eff</sub> = −1/<i>r</i> + <i>l</i>(<i>l</i> + 1)/2<i>r</i>
          <sup>2</sup> in atomic units. The <i>l</i> = 1 well is deepest at <i>r</i> = 2, where it reaches −0.25
          hartree, and the <i>l</i> = 2 well at <i>r</i> = 6, where it reaches −0.083 hartree (dots). The frame cuts the
          curves off: the <i>l</i> = 0 curve goes on down without limit and the other two on up.
        </>
      }
    >
      <FigureCanvas
        label="Effective potential against distance for l = 0, 1 and 2, on one pair of axes with a zero line. The l = 0 curve, dashed, stays negative and dives off the bottom as r goes to 0. The l = 1 curve, solid, falls from large positive values near the origin, crosses zero at r = 1, reaches -0.25 at r = 2 and rises slowly toward zero. The l = 2 curve, dotted, crosses zero at r = 3 and has a shallower minimum of -0.083 at r = 6."
        draw={draw}
      />
    </Figure>
  );
}
