"use client";

import { useState } from "react";
import { Segmented, Slider } from "@/components/figure/controls";
import { Handle } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const CHOICES = [
  { value: "0", label: "m = 0", m: 0 },
  { value: "1", label: "m = 1", m: 1 },
  { value: "2", label: "m = 2", m: 2 },
  { value: "0.5", label: "m = 1/2", m: 0.5 },
  { value: "1.5", label: "m = 3/2", m: 1.5 },
] as const;

type Choice = (typeof CHOICES)[number]["value"];

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const signed = (value: number) => (Math.abs(value) < 5e-3 ? "0.00" : value.toFixed(2).replace("-", "−"));

/**
 * Walk once around the z axis (left) and follow e^{imφ} in the complex plane
 * (right). After a full lap the walker is back; the value is back only for a
 * whole number m.
 */
export function PhaseWindingCircle({ ariaLabel }: { ariaLabel: string }) {
  const [choice, setChoice] = useState<Choice>("0.5");
  const [degrees, setDegrees] = useState(0);
  const m = CHOICES.find((c) => c.value === choice)!.m;
  const phi = rad(degrees);
  const re = Math.cos(m * phi);
  const im = Math.sin(m * phi);
  const value = `${signed(re)} ${im < -5e-3 ? "−" : "+"} ${signed(Math.abs(im))} i`;
  const lap = degrees === 360;
  const back = Math.abs(re - 1) < 1e-9 || Math.hypot(re - 1, im) < 1e-6;

  const sentence = !lap
    ? `At φ = ${degrees}° the value of the function is ${value}.`
    : back
      ? "One full turn: same place, same value, 1. This m is allowed."
      : "One full turn: same place, but the value is −1 where it was 1. The function has two values at one point, so this m is not allowed.";

  function draw({ width, narrow }: Frame) {
    const cell = width / 2;
    const r = narrow ? Math.min(62, cell / 2 - 18) : 92;
    const cy = r + 58;
    const left = cell / 2;
    const right = cell * 1.5;
    const here = [left + r * Math.cos(phi), cy - r * Math.sin(phi)] as const;
    const tip = [right + r * re, cy - r * im] as const;
    /* How far the arrow has turned, drawn as a slow spiral so laps stay apart. */
    const spiral = Array.from({ length: 121 }, (_, i) => {
      const a = (i / 120) * m * phi;
      const s = r * (0.24 + 0.09 * (a / (2 * Math.PI)));
      return `${(right + s * Math.cos(a)).toFixed(2)} ${(cy - s * Math.sin(a)).toFixed(2)}`;
    });
    const axes = (cx: number) => (
      <g stroke={COLOR.ink} strokeWidth={STROKE.line}>
        <line x1={cx - r - 8} y1={cy} x2={cx + r + 8} y2={cy} />
        <line x1={cx} y1={cy - r - 8} x2={cx} y2={cy + r + 8} />
      </g>
    );
    return {
      height: cy + r + 26,
      content: (
        <>
          <Label x={left} y={18} anchor="middle">
            {narrow ? "where you are" : "where you are, seen down z"}
          </Label>
          <Label x={right} y={18} anchor="middle">
            {narrow ? "value there" : "the value of the function there"}
          </Label>
          <Tex x={right} y={cy - r - 16} anchor="middle">
            {"e^{imφ}"}
          </Tex>
          {axes(left)}
          {axes(right)}
          <circle cx={left} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <circle cx={right} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={left} y1={cy} x2={here[0]} y2={here[1]} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Tex x={left + 10} y={cy + 24} halo="ground">
            {`φ = ${degrees}°`}
          </Tex>
          {degrees > 0 && m > 0 && <path d={`M${spiral.join("L")}`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />}
          {/* The starting point, kept as a ring so the return can be checked. */}
          <circle cx={right + r} cy={cy} r={9} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <circle cx={left + r} cy={cy} r={9} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Arrow from={[right, cy]} to={tip} />
          <circle cx={tip[0]} cy={tip[1]} r={5} fill={COLOR.ink} />
          <Label x={right + r - 4} y={cy + 26} anchor="middle" muted halo="ground">
            1
          </Label>
          <Label x={right - r + 4} y={cy + 26} anchor="middle" muted halo="ground">
            −1
          </Label>
          <Handle
            x={here[0]}
            y={here[1]}
            directions={[
              [-Math.sin(phi), -Math.cos(phi)],
              [Math.sin(phi), Math.cos(phi)],
            ]}
            label="Angle φ around the z axis"
            min={0}
            max={360}
            now={degrees}
            text={`${degrees} degrees`}
            onDrag={([x, y]) => {
              const found = ((Math.atan2(cy - y, x - left) * 180) / Math.PI + 360) % 360;
              let next = Math.round(found / 5) * 5;
              /* A drag does not jump across the start: it stops at the end it came to. */
              if (degrees > 270 && next < 90) next = 360;
              if (degrees < 90 && next > 270) next = 0;
              setDegrees(next);
            }}
            onKey={(key) => {
              const next = { ArrowUp: degrees + 5, ArrowRight: degrees + 5, ArrowDown: degrees - 5, ArrowLeft: degrees - 5, Home: 0, End: 360 }[key];
              if (next === undefined) return false;
              setDegrees(Math.min(360, Math.max(0, next)));
              return true;
            }}
          />
        </>
      ),
    };
  }

  return (
    <Figure
      panel
      className="not-prose"
      caption="The ring marks the starting point in both circles. The spiral inside the right circle only counts how far the arrow has turned; the value itself always lies on the circle."
    >
      <FigureCanvas label={`${ariaLabel} Now m = ${m} and φ = ${degrees} degrees. ${sentence}`} draw={draw} widths={[310, 700]} role="group" />
      <Segmented label="Value of m" value={choice} options={CHOICES} onChange={setChoice} className="mt-4 grid-cols-5 [&>button]:px-1 [&>button]:text-center" />
      <Slider
        className="mt-4"
        label="Angle φ walked around the axis"
        value={degrees}
        min={0}
        max={360}
        step={5}
        unit="°"
        endLabels={["0°", "360°"]}
        onChange={setDegrees}
      />
      <p className="small mt-3 min-h-12" aria-live="polite">
        {sentence}
      </p>
    </Figure>
  );
}
