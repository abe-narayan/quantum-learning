"use client";

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { ExchangeDiagramContent, type ExchangeVerdict } from "./ExchangeDiagram";
import type { MatrixCell } from "./MatrixGrid";

export type ExchangePreset = {
  label: string;
  before: MatrixCell[][];
  after: MatrixCell[][];
  beforeLabel?: string;
  afterLabel?: string;
  basisLabels?: string[];
  verdict?: ExchangeVerdict;
  verdictLabel?: string;
  operationLabel?: string;
};

/** A few precomputed two-particle states, one shown at a time. */
export function ExchangeDiagramExplorer({ presets, ariaLabel }: { presets: ExchangePreset[]; ariaLabel: string }) {
  const [index, setIndex] = useState(0);
  const preset = presets[index] ?? presets[0];
  const exchange = (preset.operationLabel ?? "exchange") === "exchange";
  // Rings are only explained where some state has one.
  const negative = presets.some((p) =>
    [...p.before, ...p.after].some((row) => row.some(({ re, im }) => re < 0 && Math.abs(im) < 1e-9))
  );

  return (
    <Figure
      caption={`A filled disc is a positive amplitude${negative ? " and a ring is a negative one" : ""}.${
        exchange ? " Exchanging the particles reflects the grid in the diagonal from top left to bottom right." : ""
      }`}
    >
      {presets.length > 1 && (
        <Segmented
          label="Choose a state"
          className="mb-5 max-w-xl"
          options={presets.map((p, i) => ({ value: String(i), label: p.label }))}
          value={String(index)}
          onChange={(value) => setIndex(Number(value))}
        />
      )}
      <div role="group" aria-label={ariaLabel}>
        <ExchangeDiagramContent {...preset} />
      </div>
    </Figure>
  );
}
