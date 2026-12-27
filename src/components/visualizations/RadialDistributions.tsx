"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { radialP } from "@/components/simulators/hydrogen-orbital-explorer/hydrogen";

/* r² |R(r)|², the probability per Bohr radius. */
const distribution = (n: number, l: number) => (r: number) => radialP(n, l, r);

/** The radial distributions of 1s, 2s and 2p on one pair of axes. */
export function RadialDistributions() {
  function draw({ width, narrow }: Frame) {
    const height = narrow ? 280 : 320;
    const plot = plotFrame({
      width,
      height,
      x: { name: "distance r, Bohr radii", domain: [0, 15] },
      y: { name: "probability per Bohr radius", domain: [0, 0.6], ticks: [0, 0.2, 0.4, 0.6] },
    });
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <Curve plot={plot} data={distribution(1, 0)} />
          <Curve plot={plot} data={distribution(2, 0)} dashed />
          {/* A third line style, inherited by the path inside. */}
          <g strokeDasharray="2 4">
            <Curve plot={plot} data={distribution(2, 1)} />
          </g>
          <Tex x={plot.x(1.9)} y={plot.y(0.48)} halo="ground">
            1s
          </Tex>
          <Tex x={plot.x(3.4)} y={plot.y(0.22)} anchor="middle" halo="ground">
            2p
          </Tex>
          <Tex x={plot.x(6.4)} y={plot.y(0.215)} anchor="middle" halo="ground">
            2s
          </Tex>
        </>
      ),
    };
  }

  return (
    <Figure
      caption={
        <>
          <i>r</i>
          <sup>2</sup>|<i>R</i>(<i>r</i>)|<sup>2</sup> for 1s (solid), 2s (dashed) and 2p (dotted), in atomic units.
        </>
      }
    >
      <FigureCanvas
        label="The radial distribution r² |R(r)|² against r from 0 to 15 Bohr radii for 1s, 2s and 2p on one pair of axes. 1s rises to a single sharp peak of 0.54 at r = 1 and has nearly vanished by r = 5. 2p rises much more slowly to a single broad peak of 0.20 at r = 4, barely a third of the height of 1s, with almost no weight inside r = 1. 2s has a small hump of 0.05 near r = 0.76, returns to zero at r = 2, then has a larger hump of 0.19 at r = 5.2."
        draw={draw}
      />
    </Figure>
  );
}
