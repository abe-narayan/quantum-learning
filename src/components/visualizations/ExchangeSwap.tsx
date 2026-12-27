"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts, Slider } from "@/components/figure/controls";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* Start in |↑↓⟩ and leave J on for a time t. The singlet and triplet parts
   gain a relative phase Jt/ħ, which gives these two probabilities. */
const stays = (theta: number) => Math.cos(theta / 2) ** 2;
const swaps = (theta: number) => Math.sin(theta / 2) ** 2;

/* Rounded, so that the server and the browser write the same attribute. */
const round = (value: number) => Math.round(value * 100) / 100;

const percent = (p: number) => `${Math.round(100 * p)}%`;

/** Leave the exchange coupling on and watch the two spins trade places. */
export function ExchangeSwap() {
  /* Jt/ħ in units of π/36, so that π and 2π are exact. */
  const [step, setStep] = useState(18);
  const theta = (step * Math.PI) / 36;
  const inPi = step === 0 ? "0" : `${Number((step / 36).toFixed(2))}π`;

  const draw = ({ width, narrow }: Frame) => {
    const plot = plotFrame({
      width,
      height: 300,
      x: { name: "J t / ħ", domain: [0, 2 * Math.PI], unit: Math.PI, ticks: [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2, 2 * Math.PI] },
      y: { name: "probability", format: percentTick, domain: [0, 1.25], ticks: [0, 0.5, 1] },
    });
    const gate = (x: number, name: string) => (
      <g>
        <line x1={plot.x(x)} y1={plot.y(1.08)} x2={plot.x(x)} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        <Label x={plot.x(x)} y={plot.y(1.13)} anchor="middle">
          {name}
        </Label>
      </g>
    );
    return {
      height: 300,
      content: (
        <>
          {gate(Math.PI / 2, "√SWAP")}
          {gate(Math.PI, "SWAP")}
          <Axes plot={plot} />
          <Curve plot={plot} data={stays} />
          <Curve plot={plot} data={swaps} dashed />
          {/* Both names sit above the curves' maximum, clear of either line. */}
          <Label x={plot.x(2 * Math.PI - 0.25)} y={plot.y(1.07)} anchor="middle">
            ↑↓
          </Label>
          <Label x={plot.x(narrow ? 4.1 : 3.9)} y={plot.y(1.07)} anchor="middle">
            ↓↑
          </Label>
          <circle cx={plot.x(theta)} cy={round(plot.y(stays(theta)))} r={6} fill={COLOR.ink} />
          <circle cx={plot.x(theta)} cy={round(plot.y(swaps(theta)))} r={6} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose max-w-178"
      caption="Two spins that start as up-down, with exchange switched on for a time t. Solid: still up-down. Dashed: swapped to down-up. Ideal gate: J is constant while on, and charge noise and the difference between the two dots' splittings are ignored."
    >
      <FigureCanvas
        label={`Probability of up-down (solid) and down-up (dashed) against J t over ħ from 0 to 2π. They trade places, meeting at 50% at π/2 and swapping completely at π. At ${inPi} the probability of up-down is ${percent(stays(theta))} and of down-up ${percent(swaps(theta))}.`}
        draw={draw}
        widths={[350, 640]}
      />
      <div className="mt-4 grid items-end gap-x-10 gap-y-4 font-sans sm:grid-cols-2">
        <Slider
          label="Time with J on, J t / ħ"
          value={step}
          min={0}
          max={72}
          step={1}
          format={(n) => (n === 0 ? "0" : `${Number((n / 36).toFixed(2))}π`)}
          endLabels={["0", "2π"]}
          onChange={setStep}
        />
        <Readouts
          items={[
            { label: "Probability of ↑↓", value: percent(stays(theta)) },
            { label: "Probability of ↓↑", value: percent(swaps(theta)) },
          ]}
        />
      </div>
    </Figure>
  );
}
