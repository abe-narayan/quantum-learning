"use client";

/**
 * Grover as a polynomial: after m iterations the marked amplitude is
 * (−1)^m T_{2m+1}(x) = sin((2m+1) arcsin x), x the initial overlap.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { Axes, Curve, Dots, formatValue, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const END = 0.25;
const XS = Array.from({ length: 601 }, (_, i) => (END * i) / 600);

const amplitude = (m: number, x: number) => Math.sin((2 * m + 1) * Math.asin(x));

export function ChebyshevGrover({
  items,
  optimal,
}: {
  /** Size of the search space; the overlap is 1/√items. */
  items: number;
  /** The optimal iteration count, where the slider starts. */
  optimal: number;
}) {
  const [m, setM] = useState(optimal);
  const overlap = 1 / Math.sqrt(items);
  const value = amplitude(m, overlap);
  const curve: Point[] = XS.map((x) => [x, amplitude(m, x)] as const);
  const name = `x = 1/${Math.sqrt(items)}`;
  const peak = Math.sin(Math.PI / (4 * m + 2));

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 300 : 320;
    const plot = plotFrame({
      width,
      height,
      x: { name: "initial overlap x", domain: [0, END], ticks: [0, 0.05, 0.1, 0.15, 0.2, 0.25] },
      y: { name: "", domain: [-1.15, 1.4], ticks: [-1, 0, 1] },
      right: 16,
    });
    const at = plot.x(overlap);
    return {
      height,
      content: (
        <>
          <line x1={at} y1={plot.top} x2={at} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <Axes plot={plot} yName={false} />
          <Curve plot={plot} data={curve} />
          <Dots plot={plot} points={[[overlap, value]]} />
          <Tex x={0} y={18}>
            {"(−1)^m T_{2m+1}(x)"}
          </Tex>
          <Label x={at + 8} y={plot.top + 12} halo="panel">
            {`${name}: ${formatValue(value, 4)}`}
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose max-w-measure"
      caption="The amplitude on the marked item after m Grover iterations, as a polynomial in the initial overlap x, with the sign (−1)ᵐ chosen so that the first swing is positive. Each iteration adds two degrees and pulls the first peak toward 0."
    >
      <FigureCanvas
        label={`The degree ${2 * m + 1} polynomial for ${m} iterations, on overlaps from 0 to ${END}. It rises from 0 to a first peak of 1 at x = ${formatValue(peak, 3)}${peak > END ? ", beyond the right edge" : ""}. At ${name} its value is ${formatValue(value, 4)}.`}
        draw={draw}
        widths={[350, 568]}
      />
      <div className="mt-3">
        <Slider
          label="Grover iterations m"
          value={m}
          min={1}
          max={2 * optimal}
          step={1}
          format={(v) => `${v}, degree ${2 * v + 1}`}
          mark={{ value: optimal, label: "optimal" }}
          onChange={setM}
        />
      </div>
    </Figure>
  );
}
