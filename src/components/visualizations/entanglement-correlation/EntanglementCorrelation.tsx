"use client";

/**
 * Alice and Bob measure two qubits along the same axis, many times. The source
 * is either the Bell pair |Φ+⟩ or two matched coins, the 50/50 mixture of
 * |00⟩ and |11⟩. Along Z the two look the same; along X only the Bell pair
 * still agrees. The dashed marks are the exact probabilities from the engine
 * and the bars are the sampled frequencies.
 */
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Label, StateDot } from "@/components/figure/marks";
import { Axes, Bars, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { HADAMARD, applySingleQubitGate } from "@/lib/quantum/gates";
import { StateVector } from "@/lib/quantum/state";
import { Complex } from "@/lib/quantum/complex";

type Source = "bell" | "coins";
type Axis = "Z" | "X";

const H = new Complex(Math.SQRT1_2);
const BELL = new StateVector([H, Complex.ZERO, Complex.ZERO, H]);
const BASIS = (i: number) => new StateVector([0, 1, 2, 3].map((k) => (k === i ? Complex.ONE : Complex.ZERO)));

/** Each source as pure states with their weights. */
const SOURCES: Record<Source, readonly { weight: number; state: StateVector }[]> = {
  bell: [{ weight: 1, state: BELL }],
  coins: [
    { weight: 0.5, state: BASIS(0) },
    { weight: 0.5, state: BASIS(3) },
  ],
};

/** P(00), P(01), P(10), P(11) along the axis. An X reading is H, then Z. */
function probabilities(source: Source, axis: Axis) {
  const turned = SOURCES[source].map(({ weight, state }) => ({
    weight,
    p: (axis === "X" ? applySingleQubitGate(applySingleQubitGate(state, HADAMARD, 0), HADAMARD, 1) : state).probabilities(),
  }));
  return [0, 1, 2, 3].map((i) => turned.reduce((sum, { weight, p }) => sum + weight * p[i], 0));
}

const NAMES: Record<Axis, readonly string[]> = {
  Z: ["00", "01", "10", "11"],
  X: ["++", "+−", "−+", "−−"],
};

const percent = (v: number) => `${Math.round(100 * v)}%`;

/** One random pair of results: the index into `p` that the draw lands on. */
function draw(p: readonly number[]): number {
  let r = Math.random();
  const hit = p.findIndex((share) => (r -= share) < 0);
  return hit < 0 ? p.length - 1 : hit;
}

type Run = { counts: number[]; last: number | null };
const NONE: Run = { counts: [0, 0, 0, 0], last: null };

export function EntanglementCorrelation() {
  const [source, setSource] = useState<Source>("bell");
  const [axis, setAxis] = useState<Axis>("Z");
  const [run, setRun] = useState<Run>(NONE);

  const exact = probabilities(source, axis);
  const total = run.counts.reduce((a, b) => a + b, 0);
  const share = run.counts.map((n) => (total ? n / total : 0));
  const names = NAMES[axis];

  const sample = (times: number) => {
    const counts = [...run.counts];
    let last = 0;
    for (let k = 0; k < times; k += 1) {
      last = draw(exact);
      counts[last] += 1;
    }
    setRun({ counts, last });
  };
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setRun(NONE);
  };

  const sourceName = source === "bell" ? "Bell pair |Φ+⟩" : "matched coins";
  const reading = run.last === null ? null : { a: names[run.last][0], b: names[run.last][1] };

  const bench = ({ width, narrow }: Frame) => {
    const mid = width / 2;
    const boxW = narrow ? 60 : 80;
    const arm = narrow ? width / 2 - 74 : 250;
    const y = 52;
    const side = (dir: -1 | 1, who: string, result: string | undefined) => {
      const x = mid + dir * arm;
      return (
        <g>
          <line x1={mid + dir * (boxW / 2)} x2={x - dir * 22} y1={y} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <ApparatusRect x={x - 22} y={y - 22} width={44} height={44} label={axis} />
          <Label x={x} y={y - 32} anchor="middle">
            {who}
          </Label>
          {result === undefined ? (
            <Label x={x} y={y + 45} anchor="middle" muted>
              no reading
            </Label>
          ) : (
            <>
              <StateDot cx={x - 10} cy={y + 39} r={8} outcome={result === "0" || result === "+" ? 0 : 1} />
              <Label x={x + 6} y={y + 45}>
                {result}
              </Label>
            </>
          )}
        </g>
      );
    };
    return {
      height: 108,
      content: (
        <>
          <rect x={mid - boxW / 2} y={y - 18} width={boxW} height={36} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Label x={mid} y={y + 5.5} anchor="middle">
            source
          </Label>
          {side(-1, "Alice", reading?.a)}
          {side(1, "Bob", reading?.b)}
        </>
      ),
    };
  };

  const tally = ({ width, narrow }: Frame) => {
    const height = narrow ? 230 : 250;
    const plot = plotFrame({
      width: Math.min(width, 560),
      height,
      at: [Math.max(0, (width - 560) / 2), 0],
      x: { name: "Alice and Bob's pair of readings" },
      y: { name: "share of runs", format: percentTick, domain: [0, 1.1], ticks: [0, 0.5, 1] },
    });
    const pitch = (plot.right - plot.left) / 4;
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <Bars plot={plot} kind="register" values={share} labels={names} format={total ? percent : () => ""} />
          {exact.map((p, i) => (
            <line
              key={i}
              x1={plot.left + pitch * (i + 0.5) - 24}
              x2={plot.left + pitch * (i + 0.5) + 24}
              y1={plot.y(p)}
              y2={plot.y(p)}
              stroke={COLOR.ink}
              strokeWidth={STROKE.outline}
              strokeDasharray={LEVEL_DASH}
            />
          ))}
        </>
      ),
    };
  };

  return (
    <div className="panel p-(--panel-pad)">
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented
          label="Source"
          options={[
            { value: "bell", label: "Bell pair |Φ+⟩" },
            { value: "coins", label: "Matched coins" },
          ]}
          value={source}
          onChange={change(setSource)}
        />
        <Segmented
          label="Axis both measure along"
          options={[
            { value: "Z", label: "Both along Z" },
            { value: "X", label: "Both along X" },
          ]}
          value={axis}
          onChange={change(setAxis)}
        />
      </div>

      <div className="mt-5">
        <FigureCanvas
          label={`A source sends one qubit to Alice and one to Bob, who both measure along ${axis}. ${
            reading ? `Last run: Alice read ${reading.a}, Bob read ${reading.b}.` : "No run yet."
          }`}
          draw={bench}
        />
      </div>
      <div className="mt-3">
        <FigureCanvas
          label={`Share of runs for each pair of readings, ${sourceName}, both along ${axis}, ${total} runs. ${names
            .map((n, i) => `${n}: seen ${total ? percent(share[i]) : "none"}, predicted ${percent(exact[i])}`)
            .join("; ")}.`}
          draw={tally}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Button onClick={() => sample(1)}>Measure one pair</Button>
        <Button variant="secondary" onClick={() => sample(100)}>
          Measure 100 pairs
        </Button>
        {/* aria-disabled, so that pressing it does not throw the focus to the page. */}
        <Button variant="secondary" onClick={() => setRun(NONE)} aria-disabled={total === 0}>
          Reset
        </Button>
        <p className="font-sans text-t2" aria-live="polite">
          {total} {total === 1 ? "run" : "runs"}
        </p>
      </div>
      <p className="mt-2 font-sans text-t1 text-ink-2">
        Dashed marks are the exact probabilities. Alice alone reads {names[0][0]} in {percent(exact[0] + exact[1])} of runs
        and so does Bob, whatever the source and axis.
      </p>
    </div>
  );
}
