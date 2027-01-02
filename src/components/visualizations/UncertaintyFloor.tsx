"use client";

/**
 * ΔX·ΔY against its bound ½|⟨[X,Y]⟩| = |⟨Z⟩| for cos θ|0⟩ + e^{iφ} sin θ|1⟩,
 * where ⟨X⟩ = sin 2θ cos φ, ⟨Y⟩ = sin 2θ sin φ and ⟨Z⟩ = cos 2θ. The values
 * below the bound are shaded. With φ = 0 the product lies on the bound at every
 * θ; any other φ in (0°, 90°) lifts it off.
 */
import { useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Area, Axes, Curve, formatValue, plotFrame } from "@/components/figure/plot";

const px = (value: number) => Math.round(value * 100) / 100;
const rad = (degrees: number) => (degrees * Math.PI) / 180;

/* Each variance of a Pauli is 1 − ⟨·⟩², clamped against rounding below 0. */
function product(theta: number, phi: number) {
  const s = Math.sin(2 * rad(theta));
  const varX = Math.max(0, 1 - (s * Math.cos(rad(phi))) ** 2);
  const varY = Math.max(0, 1 - (s * Math.sin(rad(phi))) ** 2);
  return Math.sqrt(varX * varY);
}
const bound = (theta: number) => Math.abs(Math.cos(2 * rad(theta)));

export function UncertaintyFloor() {
  const [phi, setPhi] = useState(0);
  const at45 = product(45, phi);
  const words = `φ = ${phi} degrees: at θ = 45 degrees the product is ${formatValue(at45, 2)} and the bound is 0`;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 280 : 310;
    const plot = plotFrame({
      width,
      height,
      x: { name: "state angle θ, degrees", domain: [0, 90], ticks: [0, 30, 45, 60, 90] },
      y: { name: "value, no units", domain: [0, 1.25], ticks: [0, 0.5, 1] },
    });
    return {
      height,
      content: (
        <g>
          <Area plot={plot} data={bound} />
          <Axes plot={plot} />
          <Curve plot={plot} data={(theta) => product(theta, phi)} />
          {/* No halo: it sits wholly inside the shading. */}
          <Label x={px(plot.x(3))} y={px(plot.y(0.14))}>
            {narrow ? "forbidden" : "forbidden: below ½|⟨[X,Y]⟩|"}
          </Label>
          <Label x={px(plot.x(45))} y={px(plot.y(Math.max(at45, 0.25)) - 12)} anchor="middle" halo="ground">
            ΔX·ΔY
          </Label>
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The product ΔX·ΔY (line) for cos θ|0⟩ + e<sup>iφ</sup> sin θ|1⟩. The shading is every value below the bound
          ½|⟨[X,Y]⟩|, which no state reaches. With φ = 0 the line runs along the edge of the shading, so the bound is met
          at every θ. Turn φ and the line lifts off it, farthest at φ = 45°; at φ = 90° it is back on the edge.
        </>
      }
    >
      <FigureCanvas label={`The product of the two spreads against θ, above a shaded region below the bound. ${words}.`} draw={draw} />
      <Slider
        label="Phase φ"
        className="mt-4 max-w-md font-sans"
        value={phi}
        min={0}
        max={90}
        step={5}
        unit="°"
        endLabels={["0°", "90°"]}
        onChange={setPhi}
      />
      <Readouts
        className="mt-3 max-w-md font-sans"
        items={[
          { label: "ΔX·ΔY at θ = 45°", value: formatValue(at45, 2) },
          { label: "Bound at θ = 45°", value: "0.00" },
        ]}
      />
    </Figure>
  );
}
