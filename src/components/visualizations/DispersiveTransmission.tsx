"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Ket, Label, StateDot } from "@/components/figure/marks";
import { Axes, Curve, formatValue, plotFrame, type Plot } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* Illustrative values, in MHz: the linewidth κ/2π and the dispersive shift χ/2π. */
const KAPPA = 2;
const CHI = 1;
const SPAN = 4;

/**
 * The resonator's response (κ/2) / (κ/2 + i(f − f_r ∓ χ)) at `offset` = f − f_r,
 * with the upper sign (resonance at +χ) for the qubit in |0⟩.
 */
function response(offset: number, state: 0 | 1) {
  const u = (2 * (offset - (state === 0 ? CHI : -CHI))) / KAPPA;
  return { re: 1 / (1 + u * u), im: -u / (1 + u * u) };
}

/* Rounded, because atan2 and hypot can differ in the last digit between the
   server and the browser, which would break hydration of the drawing. */
const round = (value: number) => Math.round(value * 1e4) / 1e4;
const size = (offset: number, state: 0 | 1) => round(Math.hypot(response(offset, state).re, response(offset, state).im));
const phase = (offset: number, state: 0 | 1) =>
  round((Math.atan2(response(offset, state).im, response(offset, state).re) * 180) / Math.PI);

/** A true minus sign and a sign on every phase. */
const degrees = (value: number) => {
  const whole = Math.round(value);
  return `${whole > 0 ? "+" : whole < 0 ? "−" : ""}${Math.abs(whole)}°`;
};

function Probe({ plot, offset }: { plot: Plot; offset: number }) {
  return (
    <line x1={plot.x(offset)} y1={plot.top} x2={plot.x(offset)} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
  );
}

/**
 * Transmission of the readout resonator for the two qubit states, against the
 * probe frequency the reader chooses, and the two signals in the IQ plane.
 */
export function DispersiveTransmission() {
  const [offset, setOffset] = useState(0);
  const zero = response(offset, 0);
  const one = response(offset, 1);
  const distance = Math.hypot(zero.re - one.re, zero.im - one.im);
  const set = (value: number) => setOffset(Math.round(value * 10) / 10);

  const draw = ({ width, narrow }: Frame) => {
    const side = narrow ? 0 : 290;
    const curves = width - side - (narrow ? 0 : 30);
    const x = { name: "probe frequency − resonator frequency (MHz)", domain: [-SPAN, SPAN] as const };
    const magnitude = plotFrame({
      width: curves,
      height: 200,
      x: { ...x, name: "" },
      y: { name: "strength of the signal", domain: [0, 1.25], ticks: [0, 0.5, 1] },
    });
    const angle = plotFrame({
      width: curves,
      height: 200,
      at: [0, 206],
      x: { ...x, name: narrow ? "probe − resonator frequency (MHz)" : x.name },
      y: { name: "phase of the signal (degrees)", domain: [-90, 90], ticks: [-90, 0, 90] },
    });

    // The IQ plane, with equal scales on both axes.
    const r = 100;
    const left = narrow ? Math.round((width - 2 * r) / 2) + 14 : width - 2 * r - 26;
    const top = narrow ? 466 : 92;
    const iq = (re: number, im: number) => [left + re * 2 * r, top + r - im * 2 * r] as const;
    const origin = iq(0, 0);
    const [zx, zy] = iq(zero.re, zero.im);
    const [ox, oy] = iq(one.re, one.im);

    return {
      height: narrow ? 700 : 412,
      content: (
        <>
          <Axes plot={magnitude} xName={false} />
          <Curve plot={magnitude} data={(f) => size(f, 0)} />
          <Curve plot={magnitude} data={(f) => size(f, 1)} dashed />
          <Probe plot={magnitude} offset={offset} />
          <Ket x={magnitude.x(CHI) + 6} y={magnitude.y(1.07)} label="0" halo="panel" />
          <Ket x={magnitude.x(-CHI) - 6} y={magnitude.y(1.07)} anchor="end" label="1" halo="panel" />
          <StateDot cx={magnitude.x(offset)} cy={magnitude.y(size(offset, 0))} r={7} outcome={0} />
          <StateDot cx={magnitude.x(offset)} cy={magnitude.y(size(offset, 1))} r={7} outcome={1} />

          <Axes plot={angle} />
          <Curve plot={angle} data={(f) => phase(f, 0)} />
          <Curve plot={angle} data={(f) => phase(f, 1)} dashed />
          <Probe plot={angle} offset={offset} />
          <Ket x={angle.x(2.6)} y={angle.y(phase(2.6, 0)) - 10} label="0" halo="panel" />
          <Ket x={angle.x(-2.6)} y={angle.y(phase(-2.6, 1)) + 24} anchor="end" label="1" halo="panel" />
          <StateDot cx={angle.x(offset)} cy={angle.y(phase(offset, 0))} r={7} outcome={0} />
          <StateDot cx={angle.x(offset)} cy={angle.y(phase(offset, 1))} r={7} outcome={1} />
          <Handle
            axis="x"
            x={angle.x(offset)}
            y={angle.bottom}
            value={offset}
            min={-3}
            max={3}
            step={0.1}
            label="Probe frequency minus resonator frequency"
            valueText={`${formatValue(offset, 1)} MHz`}
            fromPoint={([px]) => angle.x.invert(px)}
            onChange={set}
          />

          <Label x={narrow ? 0 : left - r / 2 + 12} y={top - 34} muted>
            the same two signals in the IQ plane
          </Label>
          <line x1={left - 24} y1={origin[1]} x2={left + 2 * r + 10} y2={origin[1]} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={origin[0]} y1={top - 14} x2={origin[0]} y2={top + 2 * r + 14} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Label x={left + 2 * r + 10} y={origin[1] + 22} anchor="end" muted>
            I
          </Label>
          <Label x={origin[0] - 8} y={top - 6} anchor="end" muted>
            Q
          </Label>
          {/* Every probe frequency puts both signals on this circle. */}
          <circle cx={left + r} cy={origin[1]} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35} />
          <line x1={origin[0]} y1={origin[1]} x2={zx} y2={zy} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={origin[0]} y1={origin[1]} x2={ox} y2={oy} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={zx} y1={zy} x2={ox} y2={oy} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <StateDot cx={zx} cy={zy} r={9} outcome={0} />
          <StateDot cx={ox} cy={oy} r={9} outcome={1} />
          <Ket x={zx + 13} y={zy - 8} label="0" halo="panel" />
          <Ket x={ox + 13} y={oy + 18} label="1" halo="panel" />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      caption="Top and middle: how strongly the resonator responds, and with what phase, when the qubit is 0 (solid) and when it is 1 (dashed). Right or below: the same two answers as points, I across and Q up. Drag the probe frequency. Halfway between the two resonances both answers are equally strong and differ only in phase, and the two points are as far apart as they get. The linewidth (2 MHz) and shift (1 MHz) are illustrative, and the plot shows the resonator's own response, without the part of the probe tone that passes it by."
    >
      <FigureCanvas
        role="group"
        label={`Two resonance curves against probe frequency, one centred 1 MHz above the resonator frequency for qubit state 0 and one 1 MHz below for state 1. At ${formatValue(offset, 1)} MHz the strengths are ${size(offset, 0).toFixed(2)} and ${size(offset, 1).toFixed(2)}, the phases ${degrees(phase(offset, 0))} and ${degrees(phase(offset, 1))}, and the two points in the IQ plane are ${distance.toFixed(2)} apart.`}
        draw={draw}
      />
      <div className="mt-4 grid gap-x-10 gap-y-4 font-sans sm:grid-cols-2">
        <Slider
          label="Probe frequency − resonator frequency"
          value={offset}
          min={-3}
          max={3}
          step={0.1}
          unit="MHz"
          onChange={set}
        />
        <Readouts
          items={[
            { label: "Signal if 0", value: `${size(offset, 0).toFixed(2)} at ${degrees(phase(offset, 0))}` },
            { label: "Signal if 1", value: `${size(offset, 1).toFixed(2)} at ${degrees(phase(offset, 1))}` },
            { label: "Distance between the points", value: distance.toFixed(2) },
          ]}
        />
      </div>
    </Figure>
  );
}
