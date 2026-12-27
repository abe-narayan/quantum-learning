"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Axes, formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { AreaName, equalPlot, MomentumAxis, Numbers, PhaseInstrument } from "./PhaseSpacePanel";

/* m = ħ = 1. The orbit of level n is p²/2 + ω²x²/2 = (n + ½)ω. */
const LEVELS = [0, 1, 2, 3];
const OMEGA_MIN = 0.5;
const OMEGA_MAX = 2;

export const semiAxes = (n: number, omega: number) => ({
  x: Math.sqrt((2 * n + 1) / omega),
  p: Math.sqrt((2 * n + 1) * omega),
});

export function ActionEllipses({ ariaLabel }: { ariaLabel: string }) {
  const [omega, setOmega] = useState(1);
  const widest = semiAxes(LEVELS[LEVELS.length - 1], OMEGA_MIN).x;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 420 : 480;
    const plot = equalPlot(width, height, { x: "position x", p: "momentum p" }, [-widest, widest], [-widest, widest]);
    const ringAt = (n: number) => {
      const { x, p } = semiAxes(n, omega);
      return { rx: plot.x(x) - plot.x(0), ry: plot.y(0) - plot.y(p) };
    };
    const marked = ringAt(2);
    return {
      height,
      content: (
        <>
          <ellipse cx={plot.x(0)} cy={plot.y(0)} {...marked} fill={COLOR.fill} />
          <Axes plot={plot} />
          <MomentumAxis plot={plot} />
          {LEVELS.map((n) => (
            <ellipse
              key={n}
              cx={plot.x(0)}
              cy={plot.y(0)}
              {...ringAt(n)}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={n === 2 ? STROKE.curve : STROKE.line}
            />
          ))}
          {/* The leader ends on the n = 2 orbit itself, not on an inner one. */}
          <AreaName plot={plot} formula="5πħ" to={[plot.x(0) + marked.rx * Math.SQRT1_2, plot.y(0) - marked.ry * Math.SQRT1_2]} />
        </>
      ),
    };
  };

  const axes = semiAxes(2, omega);
  return (
    <PhaseInstrument drawing={<FigureCanvas label={ariaLabel} draw={draw} widths={[350, 480]} />}>
      <Slider
        label="Frequency ω"
        value={omega}
        min={OMEGA_MIN}
        max={OMEGA_MAX}
        step={0.05}
        format={(v) => formatValue(v, 2)}
        mark={{ value: 1, label: "start" }}
        onChange={setOmega}
      />
      <Numbers
        items={[
          ["Half-width of orbit 2", formatValue(axes.x, 2)],
          ["Half-height of orbit 2", formatValue(axes.p, 2)],
          ["Area ÷ 2πħ", formatValue((Math.PI * axes.x * axes.p) / (2 * Math.PI), 2)],
        ]}
      />
      <p className="small text-ink-2">
        Changing ω slowly stretches every orbit one way and squeezes it the other, and each area stays{" "}
        <span className="font-serif">(n + ½) 2πħ</span>. Units: m = ħ = 1. The orbits shown are n = 0 to 3.
      </p>
    </PhaseInstrument>
  );
}
