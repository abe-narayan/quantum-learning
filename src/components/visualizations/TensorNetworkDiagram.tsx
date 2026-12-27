"use client";

import { useState } from "react";
import { Readouts, Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { stateVectorAmplitudeCount, stateVectorMemoryBytes } from "@/lib/quantum/simulationCost";

const NODE_RADIUS = 14;

/** A small D, the lesson's D = 16, and the most a cut of n qubits can use. */
function bondDimensionOptions(n: number): number[] {
  // A cut can carry at most 2^floor(n/2): the dimension of its smaller side.
  // A short chain cannot reach 16, so it is not offered one.
  const most = 2 ** Math.floor(n / 2);
  return [...new Set([2, 16, most].filter((d) => d <= most))];
}

/* The bond after site k of an open chain: never more than its cut can carry. */
const bondAt = (k: number, n: number, d: number) => Math.min(d, 2 ** Math.min(k, n - k));

/** Bytes for the trimmed chain: 16 per complex entry of each
 * χ_{i−1} × 2 × χ_i tensor. */
function trimmedMpsBytes(n: number, d: number): number {
  let entries = 0;
  for (let site = 1; site <= n; site++) entries += bondAt(site - 1, n, d) * 2 * bondAt(site, n, d);
  return 16 * entries;
}

/* Decimal units, as in the lessons' memory figures: 1 MB is 10⁶ bytes. */
function formatBytes(bytes: number): string {
  if (bytes < 1000) return `${bytes.toFixed(0)} B`;
  const units = ["KB", "MB", "GB", "TB", "PB"];
  let value = bytes;
  let unitIndex = -1;
  do {
    value /= 1000;
    unitIndex++;
  } while (value >= 1000 && unitIndex < units.length - 1);
  return `${value.toFixed(value < 10 ? 2 : 1)} ${units[unitIndex]}`;
}

/** The sites drawn. A long chain keeps its two ends and elides the middle. */
function chainSites(n: number, narrow: boolean): (number | null)[] {
  if (n <= (narrow ? 4 : 6)) return Array.from({ length: n }, (_, i) => i + 1);
  return narrow ? [1, 2, null, n] : [1, 2, 3, null, n - 1, n];
}

function draw(n: number, d: number, { width, narrow }: Frame) {
  const sites = chainSites(n, narrow);
  const pad = 26;
  const step = Math.min(176, (width - 2 * pad) / Math.max(1, sites.length - 1));
  // From the left edge, which the control and the readouts below share.
  const x = (i: number) => pad + i * step;
  const [left, right] = [x(0) - 24, x(sites.length - 1) + 24];
  const chain = 172;
  const line = (x1: number, y1: number, x2: number, y2: number, w: number = STROKE.line) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={w} />
  );
  const dots = (cx: number, cy: number) =>
    [-8, 0, 8].map((dx) => <circle key={dx} cx={cx + dx} cy={cy} r={1.8} fill={COLOR.ink} />);

  return {
    height: 240,
    content: (
      <>
        <Label x={(left + right) / 2} y={18} anchor="middle">
          State vector: {stateVectorAmplitudeCount(n).toLocaleString("en-US")} numbers
        </Label>
        <rect x={left} y={32} width={right - left} height={34} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <Tex x={(left + right) / 2} y={55} anchor="middle">
          ψ
        </Tex>

        <Label x={(left + right) / 2} y={130} anchor="middle">
          Matrix product state
        </Label>
        {sites.map((site, i) => {
          const next = sites[i + 1];
          if (next === undefined) return null;
          // The bond that leaves a drawn site is the one after it; the bond that
          // enters one is the one before it.
          const k = site ?? (next as number) - 1;
          const from = x(i) + (site === null ? 16 : NODE_RADIUS);
          const to = x(i + 1) - (next === null ? 16 : NODE_RADIUS);
          return (
            <g key={i}>
              {line(from, chain, to, chain, STROKE.curve)}
              <Label x={(from + to) / 2} y={chain - 8} anchor="middle">
                {bondAt(k, n, d).toLocaleString("en-US")}
              </Label>
            </g>
          );
        })}
        {sites.map((site, i) =>
          site === null ? (
            <g key="elided">
              {dots(x(i), 80)}
              {dots(x(i), chain)}
              {/* The middle bond is the one D reaches first. */}
              <Label x={x(i)} y={chain - 12} anchor="middle">
                {bondAt(Math.floor(n / 2), n, d).toLocaleString("en-US")}
              </Label>
            </g>
          ) : (
            <g key={site}>
              {line(x(i), 66, x(i), 94)}
              <circle cx={x(i)} cy={chain} r={NODE_RADIUS} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
              {line(x(i), chain + NODE_RADIUS, x(i), chain + NODE_RADIUS + 24)}
              <Tex x={x(i)} y={chain + 58} anchor="middle">
                {`q_{${site}}`}
              </Tex>
            </g>
          ),
        )}
      </>
    ),
  };
}

/**
 * The state of n qubits drawn two ways in tensor notation: one tensor with a leg
 * for every qubit, and a matrix product state, a chain of small tensors joined by
 * bonds. Each bond carries its dimension, and where the chain is long enough to
 * allow a choice the reader picks the largest.
 */
export function TensorNetworkDiagram({
  n = 20,
  symbol = "D",
  ariaLabel,
}: {
  n?: number;
  /** The letter the lesson uses for the bond dimension. */
  symbol?: string;
  ariaLabel: string;
}) {
  const options = bondDimensionOptions(n);
  const [choice, setChoice] = useState(String(options[0]));
  const d = Number(choice);

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          Each leg is one qubit, with two values. The number on a bond is its dimension, at most <var>{symbol}</var>.
          {n > 6 && " The number over the dots is the bond in the middle of the chain."}
        </>
      }
    >
      <FigureCanvas
        label={`${ariaLabel}. Largest bond dimension shown: ${symbol} = ${d.toLocaleString("en-US")}.`}
        widths={[310, 900]}
        draw={(frame) => draw(n, d, frame)}
      />
      {options.length > 1 && (
        <Segmented
          label={`Bond dimension ${symbol}`}
          className="mt-4 max-w-md font-sans"
          options={options.map((value) => ({ value: String(value), label: `${symbol} = ${value.toLocaleString("en-US")}` }))}
          value={choice}
          onChange={setChoice}
        />
      )}
      {/* Atomic, so a change is read with the name of each quantity. */}
      <div aria-live="polite" aria-atomic="true">
        <Readouts
          className="mt-4 max-w-md font-sans text-t1 [&_var]:font-serif [&_var]:text-[1.08em]"
          items={[
            {
              label: (
                <>
                  Formula 32·<var>n</var>·<var>{symbol}</var>², <var>n</var> = {n}
                </>
              ),
              value: formatBytes(32 * n * d * d),
            },
            { label: "Chain with trimmed bonds, at most", value: formatBytes(trimmedMpsBytes(n, d)) },
            { label: "Full state vector", value: formatBytes(stateVectorMemoryBytes(n)) },
          ]}
        />
      </div>
    </Figure>
  );
}
