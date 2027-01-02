"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const ENTANGLED = 1 / 3;
const CHSH = Math.SQRT1_2;

/**
 * The smallest eigenvalue of the Werner state's partial transpose, (1−3p)/4,
 * on the p axis, with the points where it changes sign and where CHSH fails.
 */
export function WernerThresholds() {
  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 320 : 340;
    const plot = plotFrame({
      width,
      height,
      x: { name: "Werner parameter p", domain: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1] },
      y: { name: "smallest eigenvalue after partial transpose", domain: [-0.5, 0.4], ticks: [-0.5, -0.25, 0, 0.25] },
    });
    const region = (from: number, to: number, lines: string[]) =>
      lines.map((text, i) => (
        <Label key={text} x={plot.x((from + to) / 2)} y={plot.y(0.4) + 16 + 19 * i} anchor="middle" halo="ground">
          {text}
        </Label>
      ));
    return {
      height,
      content: (
        <>
          {[ENTANGLED, CHSH].map((p) => (
            <line
              key={p}
              x1={plot.x(p)}
              y1={plot.top}
              x2={plot.x(p)}
              y2={plot.bottom}
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
              strokeDasharray={LEVEL_DASH}
            />
          ))}
          <Axes plot={plot} />
          <Curve plot={plot} data={(p) => (1 - 3 * p) / 4} />
          <Dots plot={plot} points={[[0.7, -0.275]]} />
          <Label x={plot.x(0.7) - 8} y={plot.y(-0.275) + 20} anchor="end" halo="ground">
            p = 0.7
          </Label>
          {region(0, ENTANGLED, ["separable"])}
          {region(ENTANGLED, CHSH, ["entangled"])}
          {region(CHSH, 1, ["CHSH", "violated"])}
          <Label x={plot.x(ENTANGLED) + 6} y={plot.bottom - 8} halo="ground">
            p = 1/3
          </Label>
          <Label x={plot.x(CHSH) + 6} y={plot.bottom - 8} halo="ground">
            1/√2
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure caption={"The line is (1\u00a0−\u00a03p)/4. It turns negative at p\u00a0=\u00a01/3: to the left the state is separable, to the right entangled. The CHSH inequality is violated only above p\u00a0=\u00a01/√2\u00a0≈\u00a00.707, so the worked example at p\u00a0=\u00a00.7 is entangled but does not violate it."}>
      <FigureCanvas
        shrink
        widths={[350, 640]}
        label="The smallest eigenvalue of the partial transpose falls in a straight line from 0.25 at p = 0 to minus 0.5 at p = 1. It crosses zero at p = 1/3, the edge of entanglement. CHSH violation begins further right at p = 0.707. A point marks p = 0.7, value minus 0.275."
        draw={draw}
      />
    </Figure>
  );
}
