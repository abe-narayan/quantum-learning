"use client";

/**
 * Stopping voltage against the frequency of the light for sodium and zinc,
 * V = hf/e − W/e. The two lines are parallel because their slope is h/e.
 */
import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { maxKineticEnergyEv, photonEnergyEv, SPEED_OF_LIGHT, thresholdFrequency, WORK_FUNCTION_EV } from "@/lib/quantum/lightQuanta";

const METALS = [
  { name: "Sodium", work: WORK_FUNCTION_EV.sodium },
  { name: "Zinc", work: WORK_FUNCTION_EV.zinc },
] as const;

/* Frequencies here are in units of 10¹⁴ Hz. */
const MIN = 4;
const MAX = 15;
const voltage = (work: number) => (x: number) => maxKineticEnergyEv(x * 1e14, work);
const threshold = (work: number) => thresholdFrequency(work) / 1e14;
const px = (value: number) => Math.round(value * 100) / 100;

export function StoppingVoltage() {
  const [f, setF] = useState(7.5);
  const wavelength = Math.round(SPEED_OF_LIGHT / (f * 1e14) / 1e-9);
  const result = (work: number) => {
    const volts = voltage(work)(f);
    return volts > 0 ? `${volts.toFixed(2)} V` : "no electrons";
  };

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 340 : 380;
    const plot = plotFrame({
      width,
      height,
      x: { name: "frequency of the light, 10¹⁴ Hz", domain: [0, MAX], ticks: [0, 5, 10, 15] },
      y: { name: "stopping voltage, V", domain: [-5, 4], ticks: [-4, -2, 0, 2, 4] },
      right: 20,
    });
    const at = px(plot.x(f));
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <line x1={at} y1={plot.top} x2={at} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {METALS.map(({ name, work }) => (
            <g key={name}>
              <line
                x1={px(plot.x(0))}
                y1={px(plot.y(-work))}
                x2={px(plot.x(threshold(work)))}
                y2={px(plot.y(0))}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
                strokeDasharray={LEVEL_DASH}
              />
              <Curve plot={plot} data={voltage(work)} from={threshold(work)} />
            </g>
          ))}
          <Dots plot={plot} points={METALS.filter(({ work }) => f > threshold(work)).map(({ work }) => [f, voltage(work)(f)])} />
          <Label x={px(plot.x(12.3))} y={px(plot.y(3.15))} anchor="end" halo="ground">
            sodium
          </Label>
          <Label x={px(plot.x(14.9))} y={px(plot.y(0.35))} anchor="end" halo="ground">
            zinc
          </Label>
          <Handle
            x={at}
            y={plot.bottom}
            axis="x"
            label="Frequency of the light"
            valueText={`${f.toFixed(1)} times 10 to the 14 hertz, sodium ${result(METALS[0].work)}, zinc ${result(METALS[1].work)}`}
            value={f}
            min={MIN}
            max={MAX}
            step={0.1}
            fromPoint={([x]) => plot.x.invert(x)}
            onChange={setF}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Drag the frequency from red light (4) into the ultraviolet (15). Each solid line starts at the metal’s threshold frequency, where the stopping voltage is zero. The lines are computed from Einstein’s equation with W = 2.46 eV for sodium and 4.31 eV for zinc. The dashed parts extend them back to zero frequency, where they meet the vertical axis at −W/e. No electrons come out there, so nothing is measured on the dashed parts."
    >
      <FigureCanvas
        role="group"
        label="Stopping voltage against the frequency of the light from 0 to 15 times 10 to the 14 hertz. The line for sodium leaves zero at 5.9 and reaches 3.7 volts at 15. The line for zinc leaves zero at 10.4 and reaches 1.9 volts at 15. The two lines are parallel. Extended back to zero frequency they meet the vertical axis at minus 2.46 and minus 4.31 volts."
        draw={draw}
        widths={[350, 760]}
      />
      <Readouts
        className="mt-4 flex flex-wrap gap-x-10 border-t border-rule pt-3 font-sans"
        items={[
          { label: "Frequency f", value: <>{f.toFixed(1)}×10<sup>14</sup> Hz</> },
          { label: "Wavelength", value: `${wavelength} nm` },
          { label: "Energy hf", value: `${photonEnergyEv(f * 1e14).toFixed(2)} eV` },
          { label: "Sodium", value: result(METALS[0].work) },
          { label: "Zinc", value: result(METALS[1].work) },
        ]}
      />
    </Figure>
  );
}
