"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Bars, plotFrame } from "@/components/figure/plot";

const SHOTS = 5000;
const NAMES = ["000", "001", "010", "011", "100", "101", "110", "111"];

/* Expected counts when the ideal outcome is 000 or 111, each half the time, and
   every bit is then read wrongly with probability e, independently. */
const expected = (e: number) =>
  NAMES.map((name) => {
    const d = [...name].filter((bit) => bit === "1").length;
    return (SHOTS / 2) * (e ** d * (1 - e) ** (3 - d) + e ** (3 - d) * (1 - e) ** d);
  });

const whole = (v: number) => Math.round(v).toLocaleString("en-US");

/** The GHZ counts from an ideal run beside the counts with readout error. */
export function GhzReadoutError() {
  const [percent, setPercent] = useState(2);
  const noisy = expected(percent / 100);
  const panels = [
    { title: "Ideal", values: expected(0) },
    { title: `Readout error e = ${percent / 100}`, values: noisy },
  ];

  const draw = ({ width, narrow }: Frame) => {
    const gap = 24;
    const panelWidth = narrow ? width : (width - gap) / 2;
    const panelHeight = 240;
    const step = panelHeight + 26;
    const height = narrow ? 2 * step : step;
    return {
      height,
      content: (
        <>
          {panels.map((panel, i) => {
            const at: [number, number] = narrow ? [0, i * step + 22] : [i * (panelWidth + gap), 22];
            const plot = plotFrame({
              width: panelWidth,
              height: panelHeight,
              at,
              x: { name: "bits read" },
              y: { name: "expected counts", domain: [0, 2800], ticks: [0, 1000, 2000] },
            });
            return (
              <g key={i}>
                <Label x={at[0]} y={at[1] - 6}>
                  <tspan fontWeight={600}>{panel.title}</tspan>
                </Label>
                <Axes plot={plot} />
                <Bars plot={plot} kind="register" values={panel.values} labels={NAMES} format={whole} />
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Expected counts in 5,000 shots, without shot noise. Only readout error is included: each of the three bits is read wrongly with probability e, independently of the others. Gate errors and decay are left out."
    >
      <FigureCanvas
        label={`Two bar charts of the eight three-bit outcomes in 5,000 shots. Ideally 000 and 111 get 2,500 each and the rest none. With readout error ${percent / 100}, 000 and 111 get ${whole(noisy[0])} each and each of the six other strings gets ${whole(noisy[1])}.`}
        draw={draw}
      />
      <Slider
        className="mt-4 max-w-sm"
        label="Readout error per bit, e"
        value={percent}
        min={0}
        max={10}
        step={1}
        format={(v) => (v / 100).toFixed(2)}
        onChange={setPercent}
      />
    </Figure>
  );
}
