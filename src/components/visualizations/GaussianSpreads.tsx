"use client";

/**
 * A Gaussian wave packet in position and in momentum, with ħ = 1:
 * |ψ(x)|² is a normal curve of standard deviation σ, and |φ(p)|² one of
 * standard deviation 1/(2σ), so Δx·Δp = 1/2, the bound.
 */
import { useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label } from "@/components/figure/marks";
import { Area, Axes, Curve, formatValue, plotFrame } from "@/components/figure/plot";
import { STROKE } from "@/components/figure/spec";

const normal = (s: number) => (u: number) => Math.exp((-u * u) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const px = (value: number) => Math.round(value * 100) / 100;
const two = (value: number) => formatValue(value, 2);

export function GaussianSpreads() {
  const [dx, setDx] = useState(1);
  const dp = 1 / (2 * dx);
  const words = `Δx = ${two(dx)} and Δp = ${two(dp)} ħ, product ${two(dx * dp)} ħ`;

  const draw = ({ width, narrow }: Frame) => {
    const each = narrow ? width : (width - 24) / 2;
    const tall = 240;
    const whole = tall;
    const height = narrow ? 2 * whole + 8 : whole;
    const panels = [
      { at: [0, 0] as [number, number], name: "|ψ(x)|²", axis: "position x", sd: dx, label: `Δx = ${two(dx)}` },
      {
        at: (narrow ? [0, whole + 8] : [each + 24, 0]) as [number, number],
        name: "|φ(p)|²",
        axis: "momentum p, ħ = 1",
        sd: dp,
        label: `Δp = ${two(dp)}`,
      },
    ];
    return {
      height,
      content: (
        <g>
          {panels.map(({ at, name, axis, sd, label }) => {
            const plot = plotFrame({
              width: each,
              height: tall,
              at,
              x: { name: axis, domain: [-4, 4], ticks: [-4, -2, 0, 2, 4] },
              y: { name, domain: [0, 1.7], ticks: [0, 0.5, 1, 1.5] },
            });
            const f = normal(sd);
            /* The spread runs from the mean out to the curve, one standard deviation away. */
            const level = px(plot.y(f(sd)));
            const end = px(plot.x(sd));
            return (
              <g key={name}>
                <Area plot={plot} data={f} />
                <Axes plot={plot} />
                <Curve plot={plot} data={f} />
                <Arrow from={[px(plot.x(0)), level]} to={[end, level]} width={STROKE.line} />
                <Label x={end + 6} y={level - 6} halo="panel">
                  {label}
                </Label>
              </g>
            );
          })}
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="A Gaussian wave packet in position and the same state in momentum. Narrow one and the other widens by the same factor, so the product Δx·Δp stays at ħ/2, the smallest the bound allows. Other shapes have a larger product."
    >
      <FigureCanvas label={`Two bell curves, the position and momentum densities of one state: ${words}.`} draw={draw} />
      <Slider
        label="Position spread Δx"
        className="mt-4 max-w-md font-sans"
        value={dx}
        min={0.5}
        max={2}
        step={0.05}
        format={two}
        endLabels={["0.5", "2"]}
        onChange={setDx}
      />
      <Readouts
        className="mt-3 max-w-md font-sans"
        items={[
          { label: "Momentum spread Δp = ħ/(2Δx)", value: `${two(dp)} ħ` },
          { label: "Product Δx·Δp", value: `${two(dx * dp)} ħ` },
        ]}
      />
    </Figure>
  );
}
