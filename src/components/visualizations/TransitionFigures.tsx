"use client";

/**
 * The two-level transition probability for a coupling V switched on at t = 0,
 * level splitting ω = 1 and ħ = 1: the first-order formula 4V² sin²(t/2)
 * against the exact solution 4V²/(1 + 4V²) sin²(√(1 + 4V²) t/2).
 */
import { useState, type ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts, Slider } from "@/components/figure/controls";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame, type Plot } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const firstOrder = (V: number, t: number) => 4 * V * V * Math.sin(t / 2) ** 2;
const exact = (V: number, t: number) => {
  const q = 4 * V * V;
  return (q / (1 + q)) * Math.sin((Math.sqrt(1 + q) * t) / 2) ** 2;
};

/** Both curves in one frame, the first-order one dashed. */
function Pair({ plot, V }: { plot: Plot; V: number }) {
  return (
    <>
      <Curve plot={plot} data={(t) => firstOrder(V, t)} dashed />
      <Curve plot={plot} data={(t) => exact(V, t)} />
    </>
  );
}

/* The two curves cross and lie on each other, so they are keyed, not labelled. */
function Key(): ReactNode {
  return (
    <>
      <line x1={2} y1={11} x2={30} y2={11} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
      <Label x={38} y={16}>
        exact
      </Label>
      <line x1={104} y1={11} x2={132} y2={11} stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeDasharray="10 5" />
      <Label x={140} y={16}>
        first order
      </Label>
    </>
  );
}

/* The time the lesson's table and practice answers quote. */
const AT = 3;
const three = (v: number) => (v < 0.001 ? v.toFixed(6) : v.toPrecision(3));

export function TransitionCurves() {
  const [V, setV] = useState(0.5);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 300 : 340;
    const plot = plotFrame({
      width,
      height: height - 28,
      at: [0, 28],
      x: { name: "time t, natural units", domain: [0, 4 * Math.PI], unit: Math.PI },
      y: { name: "transition probability", domain: [0, 1.5], ticks: [0, 0.5, 1, 1.5] },
    });
    return {
      height,
      content: (
        <>
          <Key />
          <LevelLine x1={plot.left} x2={plot.right} y={plot.y(1)} label="limit: P = 1" />
          <line x1={plot.x(AT)} y1={plot.top} x2={plot.x(AT)} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.5} />
          <Label x={plot.x(AT) + 6} y={plot.y(1.3)}>
            t = 3
          </Label>
          <Axes plot={plot} />
          <Pair plot={plot} V={V} />
          <Dots plot={plot} points={[[AT, exact(V, AT)]]} />
          <Dots plot={plot} points={[[AT, firstOrder(V, AT)]]} ring />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="First order and the exact solution for a level splitting of 1, over two periods of the first-order formula. Raise V: the first-order curve grows without limit, while the exact one stays below 1 and oscillates faster."
    >
      <FigureCanvas
        label={`Transition probability against time from 0 to 4π at coupling V = ${V.toFixed(2)}. The first-order curve, dashed, peaks at ${three(4 * V * V)}. The exact curve, solid, peaks at ${three((4 * V * V) / (1 + 4 * V * V))} and repeats sooner. At t = 3 they read ${three(firstOrder(V, AT))} and ${three(exact(V, AT))}.`}
        draw={draw}
      />
      <Slider
        className="mt-3 max-w-md font-sans text-t2"
        label={
          <>
            coupling strength <i className="font-serif">V</i>
          </>
        }
        value={V}
        min={0.01}
        max={0.6}
        step={0.01}
        format={(v) => v.toFixed(2)}
        endLabels={["0.01", "0.60"]}
        onChange={setV}
      />
      <Readouts
        className="mt-3 max-w-md font-sans text-t2"
        items={[
          { label: "First order at t = 3", value: three(firstOrder(V, AT)) },
          { label: "Exact at t = 3", value: three(exact(V, AT)) },
          { label: "Ratio", value: (firstOrder(V, AT) / exact(V, AT)).toPrecision(4) },
        ]}
      />
    </Figure>
  );
}

const WEAK = 0.1;
const WINDOWS = [
  { title: "at the start", domain: [0, 13] as const, ticks: [0, 4, 8, 12] },
  { title: "much later", domain: [87, 100] as const, ticks: [88, 92, 96, 100] },
];

function drift({ width, narrow }: Frame) {
  const panel = narrow ? width : (width - 32) / 2;
  const height = narrow ? 210 : 250;
  return {
    height: narrow ? 2 * height + 40 : height + 28,
    content: (
      <>
        <Key />
        {WINDOWS.map(({ title, domain, ticks }, i) => {
          const at = narrow ? ([0, 28 + i * (height + 12)] as const) : ([i * (panel + 32), 28] as const);
          const plot = plotFrame({
            width: panel,
            height,
            at,
            x: { name: "time t, natural units", domain, ticks },
            y: { name: `probability, ${title}`, domain: [0, 0.045], ticks: [0, 0.02, 0.04] },
          });
          return (
            <g key={title}>
              <Axes plot={plot} />
              <Pair plot={plot} V={WEAK} />
            </g>
          );
        })}
      </>
    ),
  };
}

export function PhaseDrift() {
  return (
    <Figure
      className="not-prose"
      caption="Weak coupling, V = 0.1. The heights stay matched, but the exact solution oscillates a little faster, at √1.04 in place of 1. After about fifteen periods its peaks have moved visibly ahead."
    >
      <FigureCanvas
        label="Two windows of the transition probability at coupling 0.1. From t = 0 to 13 the exact curve and the first-order curve lie almost on top of each other, both peaking near 0.04. From t = 87 to 100 they have the same heights but the exact curve runs ahead by about a third of a period."
        draw={drift}
      />
    </Figure>
  );
}
