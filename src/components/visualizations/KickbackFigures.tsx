"use client";

/**
 * The two figures of the phase kickback lesson. They draw the numbers the
 * lesson computes and compute none of their own.
 */
import { useState } from "react";
import { Circuit, type CircuitColumn } from "@/components/figure/Circuit";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Tex } from "@/components/figure/marks";
import { Axes, Bars, formatValue, plotFrame } from "@/components/figure/plot";
import { BarChart } from "./BarChart";

const signed = (value: number) => `${value > 0 ? "+" : ""}${formatValue(value, 3)}`;

/** The ancilla's two amplitudes, before and after a bit flip. */
export function AncillaFlip({
  before,
  after,
}: {
  before: readonly [number, number];
  after: readonly [number, number];
}) {
  const draw = ({ width, narrow }: Frame) => {
    const gap = narrow ? 12 : 56;
    const half = (width - gap) / 2;
    const panels = [
      { title: "|−⟩", values: before },
      { title: "X|−⟩ = −|−⟩", values: after },
    ].map((panel, i) => ({
      ...panel,
      plot: plotFrame({
        width: half,
        height: 260,
        at: [i * (half + gap), 30],
        x: { name: "" },
        y: { name: "amplitude", domain: [-1, 1], ticks: [-1, 0, 1] },
      }),
    }));
    return {
      height: 268,
      content: panels.map(({ title, values, plot }, i) => (
        <g key={title}>
          <Tex x={(plot.left + plot.right) / 2} y={20} anchor="middle">
            {title}
          </Tex>
          <Axes plot={plot} xName={false} yName={i === 0} />
          <Bars plot={plot} kind="outcome" values={values} format={signed} />
        </g>
      )),
    };
  };

  return (
    <Figure
      className="not-prose max-w-2xl"
      caption="The ancilla's amplitudes on |0⟩ and |1⟩, before and after X. The two bars trade places, which gives the same state with every sign reversed. Both amplitudes are real."
    >
      <FigureCanvas
        label={`Two bar charts of the ancilla's amplitudes. In the minus state, the amplitude on 0 is ${signed(before[0])} and on 1 is ${signed(before[1])}. After X the two have traded places: ${signed(after[0])} on 0 and ${signed(after[1])} on 1, which is minus one times the minus state.`}
        widths={[350, 640]}
        draw={draw}
      />
    </Figure>
  );
}

export type KickbackFrame = {
  /** The ancilla's state, as a ket. */
  ancilla: string;
  instructions: readonly CircuitColumn[];
  circuitLabel: string;
  /** Real amplitudes on |00⟩ to |11⟩, just before and just after the oracle. */
  before: readonly number[];
  after: readonly number[];
};

const BASIS = ["00", "01", "10", "11"];

/** One choice of ancilla, its circuit, and the amplitudes around the oracle. */
export function KickbackAncillaExplorer({ frames }: { frames: readonly KickbackFrame[] }) {
  // Opens on |+⟩: the question above the figure asks what |0⟩ does.
  const [chosen, setChosen] = useState((frames[2] ?? frames[0]).ancilla);
  const frame = frames.find((f) => f.ancilla === chosen) ?? frames[0];
  const bars = (values: readonly number[]) =>
    values.map((value, i) => ({
      label: `|${BASIS[i]}⟩`,
      value,
      caption: formatValue(value, value === 0 ? 0 : 3),
    }));
  // One scale for every choice, so the bars can be compared across them.
  const all = frames.flatMap((f) => [bars(f.before), bars(f.after)]);
  const top = Math.max(...frames.flatMap((f) => [...f.before, ...f.after].map(Math.abs)));

  return (
    <div className="not-prose panel p-(--panel-pad) font-sans">
      <p aria-hidden className="mb-2">
        Ancilla prepared in
      </p>
      <Segmented
        label="Ancilla prepared in"
        className="max-w-md"
        value={chosen}
        onChange={setChosen}
        options={frames.map((f) => ({ value: f.ancilla, label: <span className="font-serif">{f.ancilla}</span> }))}
      />
      <div className="mt-5">
        <Circuit wires={2} columns={frame.instructions} active={frame.instructions.length - 1} label={frame.circuitLabel} />
      </div>
      <div className="mt-5 grid gap-x-8 gap-y-6 border-t border-rule pt-4 md:grid-cols-2">
        {(["before", "after"] as const).map((side) => (
          <BarChart
            key={side}
            bars={bars(frame[side])}
            all={all}
            maxValue={top}
            xName="input qubit, then ancilla"
            yName={`amplitude ${side} the oracle`}
            ariaLabel={`Amplitudes ${side} the oracle with the ancilla in ${frame.ancilla}`}
          />
        ))}
      </div>
    </div>
  );
}
