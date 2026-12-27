"use client";

/**
 * One QAOA layer on the triangle at a fixed cost angle, with the mixer angle β
 * free: the probability of all eight colorings, and ⟨cut⟩ as a curve in β.
 */
import { useState } from "react";
import { Handle, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Bars, Curve, plotFrame, percentTick } from "@/components/figure/plot";
import { expectedCutSize, qaoaCircuit } from "@/lib/quantum/qaoa";

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
];
const LABELS = ["000", "001", "010", "011", "100", "101", "110", "111"];
const STEP = Math.PI / 128;

export function MixerAngle({ gamma }: { gamma: number }) {
  const [beta, setBeta] = useState(Math.PI / 8);
  const state = (b: number) => qaoaCircuit(3, EDGES, [gamma], [b]);
  const cut = (b: number) => expectedCutSize(state(b), EDGES);
  const probabilities = state(beta).probabilities();
  const mean = cut(beta);
  const summary = `At mixer angle β = ${beta.toFixed(2)} the expected cut is ${mean.toFixed(3)}. Probabilities of colorings 000 to 111: ${probabilities.map((p) => `${(100 * p).toFixed(1)}%`).join(", ")}.`;

  const draw = ({ width, narrow }: Frame) => {
    const half = narrow ? width : Math.floor((width - 40) / 2);
    const bars = plotFrame({
      width: half,
      height: 270,
      x: { name: "coloring" },
      y: { name: "probability", format: percentTick, domain: [0, 0.5], ticks: [0, 0.25, 0.5] },
    });
    const curve = plotFrame({
      width: half,
      height: 270,
      at: narrow ? [0, 290] : [width - half, 0],
      x: { name: "mixer angle β", domain: [0, Math.PI], ticks: [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4, Math.PI], unit: Math.PI },
      y: { name: "expected cut ⟨C⟩", domain: [0, 2.2], ticks: [0, 1, 2] },
    });
    const x = curve.x(beta);
    return {
      height: narrow ? 560 : 270,
      content: (
        <>
          <Axes plot={bars} />
          <Bars plot={bars} kind="register" values={probabilities} labels={LABELS} format={(p) => `${(100 * p).toFixed(1)}%`} />
          <LevelLine x1={curve.left} x2={curve.right} y={curve.y(1.5)} />
          {/* Above the first trough, the one stretch of the line the curve stays under. */}
          <Label x={curve.x(Math.PI / 3)} y={curve.y(1.5) - 8} anchor="middle" halo="ground">
            guessing, 1.5
          </Label>
          <Axes plot={curve} />
          <Curve plot={curve} data={cut} />
          <line x1={x} x2={x} y1={curve.y(0)} y2={curve.y(mean)} stroke="var(--fig-ink)" strokeWidth={1} />
          <Handle
            x={x}
            y={curve.y(mean)}
            axis="x"
            label="Mixer angle β"
            valueText={`β = ${beta.toFixed(2)}, expected cut ${mean.toFixed(3)}`}
            value={beta}
            min={0}
            max={Math.PI}
            step={STEP}
            fromPoint={([px]) => curve.x.invert(px)}
            onChange={setBeta}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="One cost layer with γ = π/4, then the mixer, on the triangle. The bars are the probability of each coloring, and the curve is the expected cut at every angle β. The six colorings that split the triangle cut two edges each; 000 and 111 cut none."
    >
      <FigureCanvas role="group" label={summary} draw={draw} />
      <Slider
        className="mt-4 max-w-md font-sans"
        label="Mixer angle β"
        value={beta}
        min={0}
        max={Math.PI}
        step={STEP}
        format={(b) => b.toFixed(2)}
        endLabels={["0", "π"]}
        onChange={setBeta}
      />
      <p className="mt-2 font-sans">
        Expected cut ⟨C⟩ = <span className="font-semibold">{mean.toFixed(3)}</span>
      </p>
    </Figure>
  );
}
