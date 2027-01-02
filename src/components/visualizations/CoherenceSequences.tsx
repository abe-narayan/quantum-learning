"use client";

/**
 * The three pulse sequences behind T1, T2* and echo T2, each beside the curve
 * it traces. With ideal, instantaneous pulses and exponential decay:
 *
 *   inversion recovery  π, wait t                  P1 = exp(-t/T1)
 *   Ramsey              π/2, wait t, π/2           P1 = (1 + exp(-t/T2*) cos 2πΔf t)/2
 *   Hahn echo           π/2, t/2, π, t/2, −π/2     P1 = (1 + exp(-t/T2))/2
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Ket, Label, Meter, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Times in μs. An illustrative device: T2* ≤ T2 ≤ 2 T1. */
const T1 = 80;
const T2_STAR = 20;
const T2_ECHO = 30;
const LONGEST = 150;

type Pulse = { at: number; text: string };

/* One sequence on a wire from `left` to `left + width`. Pulse places are shares
   of the run between the first pulse and the last. */
function Sequence({ left, y, width, pulses, waits }: { left: number; y: number; width: number; pulses: Pulse[]; waits: string }) {
  const first = left + 56;
  const last = left + width - 62;
  const x = (share: number) => first + share * (last - first);
  const meter = left + width - 16;
  /* The stretches the qubit waits: between pulses, and up to the meter. */
  const stops = [...pulses.map((p) => x(p.at)), ...(pulses.length > 1 ? [] : [meter])];
  return (
    <g>
      <Ket label="0" x={left} y={y + 6} />
      <line x1={left + 26} y1={y} x2={meter - 16} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {stops.slice(1).map((to, i) => (
        <Tex key={to} x={(stops[i] + to) / 2} y={y - 8} anchor="middle">
          {waits}
        </Tex>
      ))}
      {pulses.map(({ at, text }) => (
        <g key={at}>
          <rect x={x(at) - 22} y={y - 18} width={44} height={36} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Tex x={x(at)} y={y + 6} anchor="middle">
            {text}
          </Tex>
        </g>
      ))}
      <Meter x={meter} y={y} size={32} />
    </g>
  );
}

export function CoherenceSequences() {
  const [detuning, setDetuning] = useState(0.1);

  const rows = [
    {
      title: "Inversion recovery gives T₁",
      pulses: [{ at: 0, text: "π" }],
      waits: "t",
      curve: (t: number) => Math.exp(-t / T1),
      value: "T₁ = 80 μs",
    },
    {
      title: "Ramsey gives T₂*",
      pulses: [
        { at: 0, text: "π/2" },
        { at: 1, text: "π/2" },
      ],
      waits: "t",
      curve: (t: number) => (1 + Math.exp(-t / T2_STAR) * Math.cos(2 * Math.PI * detuning * t)) / 2,
      value: "T₂* = 20 μs",
    },
    {
      title: "An echo gives T₂",
      pulses: [
        { at: 0, text: "π/2" },
        { at: 0.5, text: "π" },
        { at: 1, text: "−π/2" },
      ],
      waits: "t/2",
      curve: (t: number) => (1 + Math.exp(-t / T2_ECHO)) / 2,
      value: "T₂ = 30 μs",
    },
  ];

  const draw = ({ width, narrow }: Frame) => {
    const row = narrow ? 252 : 178;
    const drawing = narrow ? width : Math.min(340, width * 0.42);
    const gap = narrow ? 0 : 32;
    return {
      height: 3 * row,
      content: (
        <>
          {rows.map((r, i) => {
            const top = i * row;
            const plot = plotFrame({
              width: narrow ? width : width - drawing - gap,
              height: narrow ? 172 : row,
              at: narrow ? [0, top + 80] : [drawing + gap, top],
              x: { name: "wait t (μs)", domain: [0, LONGEST], ticks: [0, 50, 100, 150] },
              y: { name: "chance of reading 1", format: percentTick, domain: [0, 1], ticks: [0, 0.5, 1] },
            });
            const wire = top + (narrow ? 52 : 70);
            return (
              <g key={r.title}>
                <Label x={0} y={top + 16}>
                  <tspan fontWeight={600}>{r.title}</tspan>
                </Label>
                <Sequence left={0} y={wire} width={drawing} pulses={r.pulses} waits={r.waits} />
                <Axes plot={plot} xName={i === 2} />
                <Curve plot={plot} data={r.curve} />
                <Label x={plot.right} y={plot.top + 4} anchor="end" halo="ground">
                  {r.value}
                </Label>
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
      caption="Each sequence is repeated at many waiting times t, and the fraction of runs that read 1 traces the curve. The numbers are illustrative. The pulses are taken as instantaneous and perfect and every decay as exponential, which low-frequency noise often is not. The last echo pulse turns the opposite way, so that its curve starts at 100% like the Ramsey one."
    >
      <FigureCanvas
        label={`Three pulse sequences and their curves. After a π pulse the chance of reading 1 decays from 100% toward 0% with T1. Two π/2 pulses give ${detuning > 0 ? "oscillating Ramsey fringes that settle" : "a Ramsey curve without fringes that settles"} at 50% with T2 star. An echo, with a π pulse in the middle, decays smoothly from 100% to 50% with T2.`}
        draw={draw}
      />
      <div className="mt-4 grid items-center gap-x-10 gap-y-3 border-t border-rule pt-4 font-sans min-[701px]:grid-cols-[18rem_minmax(0,1fr)]">
        <Slider
          label="Drive detuning Δf"
          value={detuning}
          min={0}
          max={0.3}
          step={0.01}
          unit="MHz"
          format={(v) => v.toFixed(2)}
          onChange={setDetuning}
        />
        <p aria-live="polite" className="font-serif">
          {detuning > 0
            ? `The Ramsey fringes repeat every 1/Δf = ${(1 / detuning).toFixed(1)} μs. The echo curve does not move, because the middle pulse cancels a fixed offset.`
            : "With the drive exactly on resonance the Ramsey curve has no fringes. The echo curve is the same for any fixed offset."}
        </p>
      </div>
    </Figure>
  );
}
