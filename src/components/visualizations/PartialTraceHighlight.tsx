"use client";

/**
 * The index sum of the partial trace, one entry at a time. The reader picks an
 * entry of the reduced matrix and sees which entries of the 4x4 joint matrix
 * add up to it. Entries whose traced-out indices disagree are struck through: they
 * reach no reduced entry at all. The fill means "in the sum" and nothing else. The lesson computes every matrix on the server and
 * passes plain numbers, so nothing here does physics beyond the sum itself.
 */
import { useState, type ReactNode } from "react";
import { Segmented, Slider } from "@/components/figure/controls";
import { formatValue } from "@/components/figure/plot";
import { cn } from "@/lib/utils";
import type { MatrixCell } from "./MatrixGrid";

/** ρ_AB and both of its single-qubit reductions, all for the same 2-qubit state. */
export type PartialTracePanels = {
  /** The full 4x4 joint density matrix, basis order |00⟩,|01⟩,|10⟩,|11⟩. */
  rhoAB: MatrixCell[][];
  /** Tr_B(ρ_AB): qubit 0's reduced state (traces out qubit 1). */
  rhoA0: MatrixCell[][];
  /** Tr_A(ρ_AB): qubit 1's reduced state (traces out qubit 0). */
  rhoA1: MatrixCell[][];
};

export type PartialTraceFrame = PartialTracePanels & {
  /** Pre-formatted by the lesson, e.g. "θ = 30°". */
  paramLabel: string;
};

export type PartialTracePreset = {
  /** Button text, e.g. "|+0⟩, product". */
  label: string;
  /** A single fixed state has one frame; a family like ψ(θ) supplies several for the slider. */
  frames: PartialTraceFrame[];
  /** Required when a preset has more than one frame. */
  sliderLabel?: string;
};

const BITS_1 = ["0", "1"];
const BITS_2 = ["00", "01", "10", "11"];

/** Qubit 0 is the most significant bit: index = 2 * qubit0 + qubit1. */
const bitOf = (index: number, qubit: 0 | 1) => (qubit === 0 ? Math.floor(index / 2) : index % 2);

/* The states here are real; a zero is printed as 0, as in the text. */
const entry = ({ re, im }: MatrixCell, digits: number) => {
  if (Math.abs(re) < 1e-9 && Math.abs(im) < 1e-9) return "0";
  if (Math.abs(im) > 1e-9) return `${formatValue(re, digits)} ${im < 0 ? "−" : "+"} ${formatValue(Math.abs(im), digits)}i`;
  return formatValue(re, digits);
};

const Rho = ({ of }: { of: "AB" | "A" | "B" }) => (
  <>
    <i>ρ</i>
    <sub>{of}</sub>
  </>
);

export function PartialTraceHighlight({
  presets,
  ariaLabel,
  digits = 2,
}: {
  presets: PartialTracePreset[];
  ariaLabel: string;
  digits?: number;
}) {
  const [presetIndex, setPresetIndex] = useState(0);
  const [frameIndex, setFrameIndex] = useState(0);
  const [traced, setTraced] = useState<0 | 1>(1);
  const [selected, setSelected] = useState({ row: 0, col: 0 });

  const preset = presets[Math.min(presetIndex, presets.length - 1)];
  const frame = preset.frames[Math.min(frameIndex, preset.frames.length - 1)];
  const kept = traced === 1 ? 0 : 1;
  const reduced = traced === 1 ? frame.rhoA0 : frame.rhoA1;
  const name = traced === 1 ? "A" : "B";

  const feeds = (r: number, c: number) =>
    bitOf(r, traced) === bitOf(c, traced) && bitOf(r, kept) === selected.row && bitOf(c, kept) === selected.col;
  const terms: [number, number][] = [];
  for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if (feeds(r, c)) terms.push([r, c]);
  const chosen = `${selected.row}${selected.col}`;

  return (
    <div className="panel p-(--panel-pad)">
      <div className="grid gap-3 sm:grid-cols-2">
        {presets.length > 1 && (
          <Segmented
            label="State"
            className="sm:col-span-2"
            options={presets.map((p, i) => ({ value: String(i), label: p.label }))}
            value={String(presetIndex)}
            onChange={(v) => {
              setPresetIndex(Number(v));
              setFrameIndex(0);
            }}
          />
        )}
        <Segmented
          label="Which qubit to trace out"
          options={[
            { value: "1", label: "Trace out qubit 1" },
            { value: "0", label: "Trace out qubit 0" },
          ]}
          value={String(traced)}
          onChange={(v) => setTraced(Number(v) as 0 | 1)}
        />
      </div>

      <div
        role="group"
        aria-label={`${ariaLabel}: ${preset.label}, ${frame.paramLabel}`}
        tabIndex={0}
        className="mt-6 flex flex-wrap items-start justify-center gap-x-12 gap-y-8 overflow-x-auto font-serif tabular-nums"
      >
        <Matrix title={<Rho of="AB" />} labels={BITS_2}>
          {(r, c) => {
            const eligible = bitOf(r, traced) === bitOf(c, traced);
            return (
              <span
                className={cn(
                  "relative flex h-11 w-14 items-center justify-center border-2 text-t2",
                  feeds(r, c) ? "border-ink bg-(--fig-fill-2) font-semibold" : "border-transparent",
                  !eligible && "text-ink-2",
                )}
              >
                {!eligible && (
                  <svg aria-hidden className="absolute inset-0 size-full">
                    <line x1="0" y1="100%" x2="100%" y2="0" stroke="var(--ink-2)" />
                  </svg>
                )}
                {/* The strike stops at the number: a slashed 0 would read as the empty set. */}
                <span className={cn(!eligible && "relative bg-(--panel) px-1")}>{entry(frame.rhoAB[r][c], digits)}</span>
                <span className="sr-only">
                  {!eligible ? ", excluded from every reduced entry" : feeds(r, c) ? ", in the sum" : ""}
                </span>
              </span>
            );
          }}
        </Matrix>

        <Matrix title={<Rho of={name} />} labels={BITS_1}>
          {(r, c) => {
            const on = selected.row === r && selected.col === c;
            return (
              <button
                type="button"
                aria-pressed={on}
                aria-label={`Entry ${r}${c} of ρ_${name}: ${entry(reduced[r][c], digits)}`}
                onClick={() => setSelected({ row: r, col: c })}
                className={cn(
                  "flex h-12 w-16 cursor-pointer items-center justify-center border-2 text-t2",
                  on ? "border-ink bg-(--fig-fill-2) font-semibold" : "border-rule",
                )}
              >
                {entry(reduced[r][c], digits)}
              </button>
            );
          }}
        </Matrix>
      </div>

      <p className="mt-6 font-serif text-t2" aria-live="polite" aria-atomic="true">
        (<Rho of={name} />)<sub>{chosen}</sub> ={" "}
        {terms.map(([r, c], i) => (
          <span key={`${r}${c}`}>
            {i > 0 && " + "}
            <span className="whitespace-nowrap">
              (<Rho of="AB" />)<sub>{`${BITS_2[r]}, ${BITS_2[c]}`}</sub>
            </span>
          </span>
        ))}{" "}
        = {terms.map(([r, c]) => entry(frame.rhoAB[r][c], digits)).join(" + ")} = {entry(reduced[selected.row][selected.col], digits)}
      </p>
      <p className="mt-2 text-t1 text-ink-2">
        In <Rho of="AB" />, the shaded boxes are in this sum. Struck-through entries have different qubit {traced} indices
        in the row and the column, so they are in no sum.
      </p>

      {preset.frames.length > 1 && (
        <Slider
          className="mt-5 max-w-md font-sans text-t2"
          label={preset.sliderLabel ?? "Parameter"}
          value={frameIndex}
          min={0}
          max={preset.frames.length - 1}
          step={1}
          format={(i) => preset.frames[i]?.paramLabel ?? ""}
          ends={false}
          onChange={setFrameIndex}
        />
      )}
    </div>
  );
}

/* A matrix between parentheses, its rows named by bras and columns by kets,
   drawn as MatrixGrid draws its own. */
function Matrix({
  title,
  labels,
  children,
}: {
  title: ReactNode;
  labels: string[];
  children: (row: number, col: number) => ReactNode;
}) {
  const n = labels.length;
  const rows = { gridRow: `2 / span ${n}` };
  return (
    <div>
      <p aria-hidden className="mb-2 text-center text-t3">
        {title}
      </p>
      <div role="table" className="inline-grid" style={{ gridTemplateColumns: `auto 0.45em repeat(${n}, auto) 0.45em` }}>
        <div role="row" className="col-span-full row-start-1 grid grid-cols-subgrid">
          <span role="cell" className="sr-only">
            {title}
          </span>
          {labels.map((l, c) => (
            <span key={l} role="columnheader" className="justify-self-center pb-1 text-t1 text-ink-2" style={{ gridColumn: c + 3 }}>
              |{l}⟩
            </span>
          ))}
        </div>
        {labels.map((rowLabel, r) => (
          <div key={rowLabel} role="row" className="col-span-full grid grid-cols-subgrid" style={{ gridRow: r + 2 }}>
            <span role="rowheader" className="col-start-1 self-center justify-self-end pr-2 text-t1 whitespace-nowrap text-ink-2">
              ⟨{rowLabel}|
            </span>
            {labels.map((colLabel, c) => (
              <span key={colLabel} role="cell" className="p-px" style={{ gridColumn: c + 3 }}>
                {children(r, c)}
              </span>
            ))}
          </div>
        ))}
        <span
          aria-hidden
          className="border-l-2 border-ink [border-radius:100%_0_0_100%/1.4em_0_0_1.4em]"
          style={{ ...rows, gridColumn: 2 }}
        />
        <span
          aria-hidden
          className="border-r-2 border-ink [border-radius:0_100%_100%_0/0_1.4em_1.4em_0]"
          style={{ ...rows, gridColumn: n + 3 }}
        />
      </div>
    </div>
  );
}
