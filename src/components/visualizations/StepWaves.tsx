"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, labelWidth, LevelLine, Tex } from "@/components/figure/marks";
import { COLOR, EXTENSION_OPACITY, STROKE } from "@/components/figure/spec";

const V0 = 4;
const E = 6;
const K1 = Math.sqrt(2 * E);
const K2 = Math.sqrt(2 * (E - V0));
const R = (K1 - K2) / (K1 + K2);
const T = (2 * K1) / (K1 + K2);
const X = 5;
/* Pixels of height for amplitude 1. */
const UNIT = 36;

function draw({ width }: Frame) {
  const left = 2;
  const right = width - 2;
  const x = (v: number) => left + ((v + X) / (2 * X)) * (right - left);
  const step = x(0);
  /* One row for each wave. The transmitted one has its own, so it does not
     read as the incident wave with a jump in it. */
  const upper = 104;
  const middle = 172;
  const lower = 240;
  const floor = 348;
  const rise = 40;
  /* The value of a wave at x = 0, on the step's side of it that is empty. */
  const atStep = (base: number, amplitude: number, value: string, lift: number) => (
    <g>
      <circle cx={step} cy={base - UNIT * amplitude} r={4} fill={COLOR.ink} />
      <Tex x={step + 9} y={base - UNIT * amplitude - lift} halo="ground">
        {value}
      </Tex>
    </g>
  );

  const wave = (from: number, to: number, base: number, value: (v: number) => number) => {
    const n = Math.ceil(x(to) - x(from));
    const d = Array.from({ length: n + 1 }, (_, i) => {
      const v = from + ((to - from) * i) / n;
      return `${i ? "L" : "M"}${x(v).toFixed(2)} ${(base - UNIT * value(v)).toFixed(2)}`;
    }).join("");
    return <path d={d} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />;
  };
  const zero = (from: number, to: number, base: number) => (
    <line x1={from} y1={base} x2={to} y2={base} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
  );
  /* One wavelength, measured between two crests or two troughs. */
  const wavelength = (from: number, to: number, y: number, value: string) => {
    return (
      <g>
        <Arrow from={[x(from), y]} to={[x(to), y]} width={STROKE.line} both />
        <Tex x={(x(from) + x(to)) / 2} y={y - 7} anchor="middle">
          {value}
        </Tex>
      </g>
    );
  };
  /* A name with the arrow of travel after it (or before it, leftward). */
  const heading = (at: number, y: number, name: string, leftward: boolean) => {
    const gap = labelWidth(name) + 8;
    return (
      <g>
        <Label x={leftward ? at + 34 : at} y={y}>
          {name}
        </Label>
        {leftward ? (
          <Arrow from={[at + 26, y - 5]} to={[at, y - 5]} />
        ) : (
          <Arrow from={[at + gap, y - 5]} to={[at + gap + 26, y - 5]} />
        )}
      </g>
    );
  };

  return {
    height: 392,
    content: (
      <>
        <line x1={step} y1={24} x2={step} y2={floor - rise} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />

        {heading(left, 16, "incident", false)}
        {zero(left, step, upper)}
        {wave(-X, 0, upper, (v) => Math.cos(K1 * v))}
        {wavelength(-4 * (Math.PI / K1), -2 * (Math.PI / K1), upper - UNIT - 6, "λ = 1.81")}
        {atStep(upper, 1, "1", -6)}

        {heading(step + 10, middle - T * UNIT - 30, "transmitted", false)}
        {zero(step, right, middle)}
        {wave(0, X, middle, (v) => T * Math.cos(K2 * v))}
        {/* Trough to trough, under the wave: the dot and its value are above. */}
        {wavelength(Math.PI / K2, (3 * Math.PI) / K2, middle + T * UNIT + 28, "λ = 3.14")}
        {atStep(middle, T, "1.27", 4)}

        {heading(left, lower - 30, "reflected", true)}
        {zero(left, step, lower)}
        {wave(-X, 0, lower, (v) => R * Math.cos(K1 * v))}
        {atStep(lower, R, "0.27", -6)}

        <rect x={step} y={floor - rise} width={right - step} height={rise} fill={COLOR.apparatus} />
        <path d={`M${left} ${floor}H${step}V${floor - rise}H${right}`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <LevelLine x1={left} x2={right} y={floor - (E / V0) * rise} />
        <Tex x={left} y={floor - (E / V0) * rise - 8}>
          E = 6
        </Tex>
        <Tex x={left} y={floor - 8}>
          V = 0
        </Tex>
        <Tex x={right - 8} y={floor - rise / 2 + 6} anchor="end" color={COLOR.edge}>
          V_0 = 4
        </Tex>
        <Arrow from={[step - 40, floor + 18]} to={[step + 40, floor + 18]} width={STROKE.line} />
        <Tex x={step + 48} y={floor + 24}>
          x
        </Tex>
        <Label x={step} y={floor + 40} anchor="middle" muted>
          step at x = 0
        </Label>
      </>
    ),
  };
}

/** The incident, reflected and transmitted waves at a step, one by one. */
export function StepWaves() {
  return (
    <Figure
      className="not-prose"
      caption="The three waves at E = 6 on a step of height V₀ = 4, each on its own row: the real part of each at one instant, all on one vertical scale. The amplitudes are 1 (incident), 0.27 (reflected) and 1.27 (transmitted). At x = 0 the incident and reflected values add to the transmitted one, 1 + 0.27 = 1.27, so ψ is continuous. The step is perfectly sharp."
    >
      <FigureCanvas
        label="Three cosine waves, each on its own row, above a potential step at x = 0. Left of the step, the incident wave of amplitude 1 and wavelength 1.81 travels right, and a much smaller reflected wave of amplitude 0.27 and the same wavelength travels left. Right of the step, the transmitted wave of amplitude 1.27 travels right with the longer wavelength 3.14. Dots mark the values at x = 0: 1 and 0.27 add to 1.27. The energy 6 lies above the step of height 4."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
