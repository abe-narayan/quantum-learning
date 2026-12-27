"use client";

import { useState } from "react";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Label, Tex } from "@/components/figure/marks";
import { Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { thermalPhotonOccupation } from "@/lib/quantum/thermalPhysics";

const FREQUENCY_HZ = 5e9;
/* The temperatures the reader steps through, in kelvin. */
const STOPS = [0.015, 0.05, 0.1, 0.35, 1, 2, 4];

const X_TICKS = [
  [0.01, "10 mK"],
  [0.1, "100 mK"],
  [1, "1 K"],
] as const;
const Y_TICKS = [
  [-9, "10^{−9}"],
  [-6, "10^{−6}"],
  [-3, "10^{−3}"],
  [0, "1"],
] as const;

/* log₁₀ of the occupation at log₁₀ of the temperature, rounded so that server
   and browser, whose exp and log can differ in the last digit, draw the same. */
const curve = (logT: number) => Math.round(1e4 * Math.log10(thermalPhotonOccupation(FREQUENCY_HZ, 10 ** logT))) / 1e4;

const temperature = (t: number) => (t < 1 ? `${Math.round(1000 * t)} mK` : `${t} K`);

function occupation(t: number) {
  const n = thermalPhotonOccupation(FREQUENCY_HZ, t);
  if (n >= 10) return n.toFixed(1);
  if (n >= 0.01) return n.toFixed(2);
  if (n >= 0.001) return n.toPrecision(2);
  const exponent = Math.floor(Math.log10(n));
  const raised = String(Math.abs(exponent)).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]);
  return `${(n / 10 ** exponent).toFixed(1)}×10⁻${raised}`;
}

/** Thermal photon number against temperature for a 5 GHz mode, on logarithmic scales. */
export function ThermalOccupationPlot() {
  const [stop, setStop] = useState(0);
  const t = STOPS[stop];

  const draw = ({ width, narrow }: Frame) => {
    const plot = plotFrame({
      width,
      height: narrow ? 320 : 340,
      // The ticks only set the margins: both scales are labelled by hand below.
      x: { name: "", domain: [-2, Math.log10(5)], ticks: [-2, -1, 0] },
      y: { name: "", domain: [-11, 2], ticks: [-9, -6, -3, 0] },
      right: 24,
    });
    const left = plot.left + 24;
    const x = (logT: number) => Math.round(100 * (left + ((logT + 2) / (Math.log10(5) + 2)) * (plot.right - left))) / 100;
    const scaled = { ...plot, left, x: Object.assign(x, { invert: (px: number) => ((px - left) / (plot.right - left)) * (Math.log10(5) + 2) - 2 }) };
    const at = Math.log10(t);
    const line = { stroke: COLOR.ink, strokeWidth: STROKE.line };

    return {
      height: narrow ? 320 : 340,
      content: (
        <>
          <line x1={left} y1={plot.top} x2={left} y2={plot.bottom} {...line} />
          <line x1={left} y1={plot.bottom} x2={plot.right} y2={plot.bottom} {...line} />
          {Y_TICKS.map(([value, text]) => (
            <g key={value}>
              <line x1={left - TICK_LENGTH} y1={plot.y(value)} x2={left} y2={plot.y(value)} {...line} />
              <Tex x={left - TICK_LENGTH - 4} y={plot.y(value) + 5.5} anchor="end" color={COLOR.ink2}>
                {text}
              </Tex>
            </g>
          ))}
          {X_TICKS.map(([value, text]) => (
            <g key={value}>
              <line x1={x(Math.log10(value))} y1={plot.bottom} x2={x(Math.log10(value))} y2={plot.bottom + TICK_LENGTH} {...line} />
              <Label x={x(Math.log10(value))} y={plot.bottom + 24} anchor="middle" muted>
                {text}
              </Label>
            </g>
          ))}
          <Label x={0} y={16} muted>
            thermal photons in the mode
          </Label>
          <Label x={(left + plot.right) / 2} y={plot.bottom + 46} anchor="middle" muted>
            temperature
          </Label>

          <line x1={left} y1={plot.y(0)} x2={plot.right} y2={plot.y(0)} {...line} strokeDasharray={LEVEL_DASH} />
          <Tex x={left + 10} y={plot.y(0) - 8}>
            n̄ = 1
          </Tex>
          <Curve plot={scaled} data={curve} />
          <line x1={x(at)} y1={curve(at) > -11 ? plot.y(curve(at)) : plot.bottom} x2={x(at)} y2={plot.bottom} {...line} />
          <Label x={x(at) + (at > 0 ? -12 : 12)} y={plot.y(curve(at)) + 24} anchor={at > 0 ? "end" : "start"} halo="panel">
            {temperature(t)}
          </Label>
          <Handle
            axis="x"
            x={x(at)}
            y={plot.y(curve(at))}
            value={stop}
            min={0}
            max={STOPS.length - 1}
            step={1}
            label="Temperature"
            valueText={temperature(t)}
            fromPoint={([px]) =>
              STOPS.reduce((best, s, i) => (Math.abs(x(Math.log10(s)) - px) < Math.abs(x(Math.log10(STOPS[best])) - px) ? i : best), 0)
            }
            onChange={setStop}
          />
        </>
      ),
    };
  };

  return (
    <div className="panel p-(--panel-pad) font-sans">
      <FigureCanvas
        role="group"
        label={`The mean number of thermal photons in a 5 GHz mode against temperature, both on logarithmic scales, rising steeply from about 4 times 10 to the minus 11 at 10 mK, crossing 1 near 350 mK. At ${temperature(t)} it is ${occupation(t)}.`}
        draw={draw}
      />
      <div className="mt-4 grid items-end gap-x-10 gap-y-4 sm:grid-cols-2">
        <Slider
          label="Temperature"
          value={stop}
          min={0}
          max={STOPS.length - 1}
          step={1}
          format={(i) => temperature(STOPS[i])}
          ends={false}
          onChange={setStop}
        />
        <Readouts items={[{ label: "Thermal photons n̄", value: occupation(t) }]} />
      </div>
    </div>
  );
}
