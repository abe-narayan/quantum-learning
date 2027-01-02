"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Arrow, Dimension, Label, Meter, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE, TEXT } from "@/components/figure/spec";

/** The longest wait on the plot, in µs. */
const LONGEST = 4;
const PULSE = 46;

/* Rounded, because sin and cos can differ in the last digit between the server
   and the browser, which would break hydration of the drawing. */
const round = (value: number) => Math.round(value * 1e4) / 1e4;

/** Ideal pulses and no decay: P1 = (1 + cos Δτ) / 2, with Δ/2π in MHz and τ in µs. */
const chanceOfOne = (detuning: number, wait: number) => round((1 + Math.cos(2 * Math.PI * detuning * wait)) / 2);

/**
 * The Ramsey experiment: two quarter-turn pulses around a wait, the qubit's
 * phase against the drive during the wait, and the fringes against wait time.
 */
export function RamseyFringes() {
  const [detuning, setDetuning] = useState(0.5);
  const [wait, setWait] = useState(0.6);
  const chance = chanceOfOne(detuning, wait);
  // The phase the qubit has gained on the drive, in degrees from 0 to 359.
  const turned = Math.round(360 * detuning * wait) % 360;
  const period = detuning > 0 ? 1 / detuning : Infinity;

  const draw = ({ width, narrow }: Frame) => {
    const pulse = (x: number) => (
      <g>
        <rect x={x} y={14} width={PULSE} height={38} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <Tex x={x + PULSE / 2} y={39} anchor="middle">
          π/2
        </Tex>
      </g>
    );
    // The gap between the pulses grows with the wait.
    const room = Math.min(width, 620) - 2 * PULSE - 100;
    const gap = 6 + (wait / LONGEST) * (room - 6);
    const second = 24 + PULSE + gap;

    const plot = plotFrame({
      width: narrow ? width : width - 270,
      height: 250,
      at: [0, 108],
      x: { name: "wait τ (µs)", domain: [0, LONGEST], ticks: [0, 1, 2, 3, 4] },
      y: { name: "chance of reading 1", format: percentTick, domain: [0, 1.3], ticks: [0, 0.5, 1] },
    });

    const r = 56;
    const cx = narrow ? width / 2 : width - 120;
    const cy = narrow ? 488 : 236;
    const angle = (turned * Math.PI) / 180;
    const tip = [round(cx + r * Math.sin(angle)), round(cy - r * Math.cos(angle))] as const;

    return {
      height: narrow ? 600 : 372,
      content: (
        <>
          <line x1={0} y1={33} x2={second + PULSE + 24} y2={33} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {pulse(24)}
          {pulse(second)}
          <Meter x={second + PULSE + 44} y={33} size={38} />
          {/* The wait itself, with its ends at the two pulses. */}
          <path d={`M${24 + PULSE} 58v12M${second} 58v12M${24 + PULSE} 64H${second}`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Label x={24 + PULSE + Math.max(gap / 2, 40)} y={90} anchor="middle">
            {"drive off for "}
            <tspan style={{ fontFamily: "var(--serif)", fontSize: TEXT.math }} fontStyle="italic">
              τ
            </tspan>
          </Label>

          <Axes plot={plot} />
          <Curve plot={plot} data={(t) => chanceOfOne(detuning, t)} />
          {period <= LONGEST && (
            <Dimension
              from={[plot.x(0), plot.y(1.13)]}
              to={[plot.x(period), plot.y(1.13)]}
              value={`one fringe, ${Number(period.toFixed(2))} µs`}
            />
          )}
          {detuning === 0 && (
            <Label x={plot.x(2)} y={plot.y(1.13)} anchor="middle">
              on resonance: no fringes
            </Label>
          )}
          <line x1={plot.x(wait)} y1={plot.y(chance)} x2={plot.x(wait)} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Handle
            axis="x"
            x={plot.x(wait)}
            y={plot.y(chance)}
            value={wait}
            min={0}
            max={LONGEST}
            step={0.05}
            label="Wait between the two pulses"
            valueText={`${wait.toFixed(2)} microseconds`}
            fromPoint={([px]) => plot.x.invert(px)}
            onChange={setWait}
          />

          <Label x={cx} y={cy - r - 40} anchor="middle" muted>
            the equator, during the wait
          </Label>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={cx} y1={cy} x2={cx} y2={cy - r} stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeDasharray={LEVEL_DASH} />
          <Label x={cx} y={cy - r - 10} anchor="middle">
            start
          </Label>
          <Arrow from={[cx, cy]} to={tip} />
          <circle cx={cx} cy={cy} r={3} fill={COLOR.ink} />
          <Label x={cx} y={cy + r + 28} anchor="middle">
            {`qubit is ${turned}° from its start`}
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      caption="The Ramsey sequence, and the chance of reading 1 after it. The circle keeps step with the drive, so during the wait the qubit's arrow turns away from its start at the detuning rate. The second pulse takes an arrow back at its start to 1 and an opposite one to 0. So one full fringe takes 1 ÷ (Δ/2π). Drag the point to change the wait. The pulses are drawn far too wide (they last nanoseconds), they are treated as perfect, and decay is left out, so the fringes never shrink."
    >
      <FigureCanvas
        role="group"
        label={`A quarter-turn pulse, a wait of ${wait.toFixed(2)} microseconds, a second quarter-turn pulse and a measurement. Below, the chance of reading 1 oscillates with the wait, ${detuning === 0 ? "staying at 100% because the drive is on resonance" : `one full oscillation every ${period.toFixed(2)} microseconds`}. At this wait the qubit's arrow is ${turned} degrees from where the wait began and the chance of reading 1 is ${Math.round(100 * chance)} percent.`}
        draw={draw}
      />
      <div className="mt-4 grid gap-x-10 gap-y-4 font-sans sm:grid-cols-2">
        <Slider
          label="Detuning Δ/2π"
          value={detuning}
          min={0}
          max={1}
          step={0.05}
          unit="MHz"
          mark={{ value: 0, label: "resonance" }}
          onChange={setDetuning}
        />
        <Readouts
          items={[
            { label: "Wait τ", value: `${wait.toFixed(2)} µs` },
            { label: "Chance of 1", value: `${Math.round(100 * chance)}%`, outcome: 1 },
          ]}
        />
      </div>
    </Figure>
  );
}
