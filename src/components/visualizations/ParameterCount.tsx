"use client";

/**
 * The size of a composite space, nm, against the roughly n + m − 1 parameters of
 * its product states, as the first dimension n grows.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Dimension, Label, type Point } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";

const NS = Array.from({ length: 9 }, (_, i) => i + 2);
/* The formulas inside the Barlow labels, in the math face. */
const MATH = { fontFamily: "var(--serif)", fontSize: 18, fontStyle: "italic" } as const;

export function ParameterCount() {
  const [m, setM] = useState(3);
  const full: Point[] = NS.map((n) => [n, n * m]);
  const product: Point[] = NS.map((n) => [n, n + m - 1]);
  const last = { n: 10, full: 10 * m, product: 10 + m - 1 };
  /* Two ranges, so that small m fills the plot and the slope still changes with m. */
  const most = m <= 3 ? 30 : 60;

  const draw = ({ width, narrow }: Frame) => {
    const plot = plotFrame({
      width,
      height: narrow ? 320 : 360,
      x: { name: "n, dimension of the first system", domain: [2, 10], ticks: [2, 4, 6, 8, 10] },
      y: { name: "complex parameters", domain: [0, most], ticks: [0, most / 3, (2 * most) / 3, most] },
      right: 92,
    });
    const at = plot.right + 16;
    return {
      height: narrow ? 320 : 360,
      content: (
        <>
          <Axes plot={plot} />
          <Curve plot={plot} data={full} />
          <Curve plot={plot} data={product} dashed />
          <Dots plot={plot} points={full} />
          <Dots plot={plot} points={product} ring />
          {/* The room the product states leave empty, at the right end. */}
          <Dimension from={[at, plot.y(last.full)]} to={[at, plot.y(last.product)]} value={`gap ${last.full - last.product}`} />
          <Label x={plot.x(7)} y={plot.y(7 * m) - 14} anchor="end" halo="ground">
            all states: <tspan style={MATH}>nm</tspan>
          </Label>
          {/* Under its line, and never down on the axis. */}
          <Label x={width - 4} y={Math.min(plot.y(6 + m - 1) + 24, plot.bottom - 14)} anchor="end" halo="ground">
            product states:{" "}
            <tspan style={MATH}>
              n + m − <tspan fontStyle="normal">1</tspan>
            </tspan>
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure panel className="not-prose">
      <FigureCanvas
        draw={draw}
        label={`With the second system's dimension m = ${m}: the dimension nm of the composite space rises from ${2 * m} to ${last.full} as n goes from 2 to 10, while the parameter count n + m − 1 of the product states rises only from ${m + 1} to ${last.product}.`}
      />
      <Slider className="mt-4 max-w-md" label="Dimension m of the second system" value={m} min={2} max={6} step={1} onChange={setM} />
    </Figure>
  );
}
