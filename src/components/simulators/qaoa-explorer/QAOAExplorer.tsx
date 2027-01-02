"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { bruteForceMaxCut, expectedCutSize, qaoaCircuit } from "@/lib/quantum/qaoa";
import { SimulatorFrame } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { BETA_MAX, cutsOf, GAMMA_MAX, landscape, likeliest, parseAngles } from "./model";
import { floorTo, narrate } from "./narration";
import { QAOA_GRAPH_PRESETS } from "./presets";
import { QAOAPicture } from "./QAOAPicture";

const TRIANGLE = QAOA_GRAPH_PRESETS[1];
const GRAPHS = QAOA_GRAPH_PRESETS.map((preset) => ({ value: preset.id, label: preset.label }));

const math = (text: ReactNode) => <span className="font-serif">{text}</span>;

/** One layer of QAOA for Max-Cut on a small graph, with both angles in the reader's hands. */
export function QAOAExplorer() {
  const query = useUrlParams();
  const [opening] = useState(() => ({
    preset: QAOA_GRAPH_PRESETS.find((p) => p.id === query.get("qaoa_g")) ?? TRIANGLE,
    ...parseAngles(query.get("qaoa_gamma"), query.get("qaoa_beta")),
  }));
  const [{ preset, gamma, beta }, setState] = useState(opening);
  const link = useSimulatorLink("qaoa-explorer", {
    qaoa_g: preset.id,
    qaoa_gamma: gamma.toFixed(3),
    qaoa_beta: beta.toFixed(3),
  });

  const state = useMemo(() => qaoaCircuit(preset.n, preset.edges, [gamma], [beta]), [preset, gamma, beta]);
  const surface = useMemo(() => landscape(preset), [preset]);
  const cuts = useMemo(() => cutsOf(preset, state.probabilities()), [preset, state]);
  const shown = likeliest(cuts);
  const average = expectedCutSize(state, preset.edges);
  const best = bruteForceMaxCut(preset.n, preset.edges);

  const set = (next: Partial<typeof opening>) => setState((current) => ({ ...current, ...next }));

  return (
    <SimulatorFrame
      label="Max-Cut simulator"
      picture={
        <QAOAPicture
          preset={preset}
          cuts={cuts}
          shown={shown}
          gamma={gamma}
          beta={beta}
          average={average}
          surface={surface}
          onChange={(g, b) => set({ gamma: g, beta: b })}
        />
      }
      setups={
        <Segmented
          label="Graph"
          className="[&>button]:px-1.5"
          options={GRAPHS}
          value={preset.id}
          onChange={(id) => set({ preset: QAOA_GRAPH_PRESETS.find((p) => p.id === id) })}
        />
      }
      sliders={
        <>
          <Slider
            label={<>Cost angle {math("γ")}</>}
            value={gamma}
            min={0}
            max={GAMMA_MAX}
            step={0.01}
            unit="rad"
            format={(v) => v.toFixed(2)}
            endLabels={["0", String(GAMMA_MAX)]}
            onChange={(value) => set({ gamma: value })}
          />
          <Slider
            label={<>Mixer angle {math("β")}</>}
            value={beta}
            min={0}
            max={BETA_MAX}
            step={0.01}
            unit="rad"
            format={(v) => v.toFixed(2)}
            endLabels={["0", String(BETA_MAX)]}
            onChange={(value) => set({ beta: value })}
          />
        </>
      }
      readouts={
        <Readouts
          items={[
            { label: <>Average edges cut {math("⟨C⟩")}</>, value: floorTo(average, 3) },
            { label: "Best possible cut", value: `${best} ${best === 1 ? "edge" : "edges"}` },
            { label: "Average ÷ best", value: `${floorTo((100 * average) / best, 1)}%` },
          ]}
        />
      }
      onReset={() => setState(opening)}
      link={link}
      sentence={narrate(cuts, shown, preset.edges.length)}
      tryThis="Drag the point on the map toward a higher contour and watch which bars grow."
      units={
        <>
          The circuit starts with every bit string equally likely, gives each a phase in proportion to the edges it cuts
          (angle {math("γ")}), then mixes them (angle {math("β")}). Both angles are in radians. A contour joins angles with
          the same average number of edges cut. Thick edges are cut. Each bar adds a bit string and its mirror image, and
          the strings start at vertex 0.
          {preset.id === "square" && " On the square, one layer reaches an average of 3 of the 4 edges at best."}
        </>
      }
    />
  );
}
