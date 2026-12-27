"use client";

import { useState } from "react";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Two equal arms, the spin in one turned by alpha about an axis across it. */
const count = (alpha: number) => (1 + Math.cos(alpha / 2)) / 2;
/* What would be counted if a full turn gave the same state back. */
const ifRestored = (alpha: number) => (1 + Math.cos(alpha)) / 2;

const signed = (value: number) => (Math.abs(value) < 5e-3 ? "0.00" : value.toFixed(2).replace("-", "−"));

/**
 * The output of a neutron interferometer against the angle by which a magnetic
 * field turns the spin in one arm: period 720 degrees.
 */
export function SpinInterference() {
  const [degrees, setDegrees] = useState(360);
  const alpha = (degrees * Math.PI) / 180;

  function draw({ width, narrow }: Frame) {
    const height = narrow ? 260 : 300;
    const plot = plotFrame({
      width,
      height,
      x: { name: "rotation of one arm’s spin, α", domain: [0, 4 * Math.PI], ticks: [0, Math.PI, 2 * Math.PI, 3 * Math.PI, 4 * Math.PI], unit: Math.PI },
      y: { name: "counts, share of the maximum", domain: [0, 1], ticks: [0, 0.5, 1] },
    });
    const x = plot.x(alpha);
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <Curve plot={plot} data={ifRestored} dashed />
          <Curve plot={plot} data={count} />
          <line x1={x} y1={plot.top} x2={x} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Handle
            x={x}
            y={plot.y(count(alpha))}
            axis="x"
            value={degrees}
            min={0}
            max={720}
            step={5}
            fromPoint={([px]) => (plot.x.invert(px) * 180) / Math.PI}
            onChange={setDegrees}
            label="Rotation angle"
            valueText={`${degrees} degrees, counts ${count(alpha).toFixed(2)} of the maximum`}
          />
        </>
      ),
    };
  }

  return (
    <Figure
      panel
      className="not-prose"
      caption="Solid line: (1 + cos(α/2))/2, the counts when one arm’s spin is turned by α. Dashed line: what would be counted if a turn of 360° gave the same state back. Both arms are taken to be equally strong and fully coherent, so the dips reach zero; a real interferometer has less contrast."
    >
      <FigureCanvas
        label="Counts at one output of an interferometer against the angle α by which the spin in one arm is turned. The solid curve falls from 1 at zero to 0 at 2π and returns to 1 only at 4π. The dashed curve, expected if 2π gave the same state back, would already return to 1 at 2π."
        draw={draw}
        widths={[310, 700]}
        role="group"
      />
      <Slider
        className="mt-4"
        label="Angle α"
        value={degrees}
        min={0}
        max={720}
        step={5}
        unit="°"
        endLabels={["0°", "720°"]}
        onChange={setDegrees}
      />
      <Readouts
        className="mt-3 max-w-md"
        items={[
          { label: "Factor on the turned arm, cos(α/2)", value: signed(Math.cos(alpha / 2)) },
          { label: "Counts, share of the maximum", value: count(alpha).toFixed(2) },
          { label: "Spin arrow", value: degrees % 360 === 0 ? "back where it began" : `turned ${degrees % 360}°` },
        ]}
      />
    </Figure>
  );
}
