"use client";

import { useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { Sym } from "@/components/figure/Symbols";
import { simulatorPath } from "@/lib/simulatorLinks";
import { SimulatorFrame, usePlayback } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import {
  makeRun,
  measure,
  momentumSpectrum,
  parseLink,
  SPECS,
  startState,
  wellLevels,
  type Kind,
  type Spec,
  type StartId,
  type State,
  type View,
} from "./model";
import { fixed, narrate } from "./narration";
import { WavefunctionPicture } from "./WavefunctionPicture";

type Setup = Exclude<Kind, "harmonic-level">;

const SETUPS: readonly { value: Setup; label: string }[] = [
  { value: "free-gaussian", label: "Free packet" },
  { value: "infinite-well", label: "Infinite well" },
  { value: "harmonic-coherent", label: "Oscillator" },
  { value: "tunneling", label: "Barrier" },
];

const OSCILLATOR_STATES: readonly { value: Kind; label: string }[] = [
  { value: "harmonic-coherent", label: "Coherent state" },
  { value: "harmonic-level", label: "Energy level" },
];

const math = (text: ReactNode) => <span className="font-serif">{text}</span>;

const VIEWS: readonly { value: View; label: ReactNode }[] = [
  {
    value: "density",
    label: (
      <>
        <span aria-hidden className="font-serif">
          |ψ|²
        </span>
        <span className="sr-only">Probability</span>
      </>
    ),
  },
  { value: "real-imaginary", label: "Re, Im" },
  { value: "momentum", label: "Momentum" },
];

type Control = { key: string; label: ReactNode; format: (value: number) => string };

const digits = (n: number) => (value: number) => fixed(value, n);
const whole = digits(0);
const omega: Control = { key: "omega", label: <>Frequency {math(<i>ω</i>)}</>, format: digits(2) };

const SLIDERS: Record<Kind, readonly Control[]> = {
  "free-gaussian": [
    { key: "momentum", label: "Momentum", format: digits(1) },
    { key: "width", label: <>Packet width {math(<>Δ<i>x</i></>)}</>, format: digits(1) },
    { key: "center", label: "Start position", format: digits(1) },
  ],
  "infinite-well": [
    { key: "n", label: <>Level {math(<i>n</i>)}</>, format: whole },
    { key: "m", label: <>Second level {math(<i>m</i>)}</>, format: whole },
    { key: "share", label: <>Share of level {math(<i>m</i>)}</>, format: (v) => `${v}%` },
  ],
  "harmonic-coherent": [{ key: "x0", label: "Start position", format: digits(2) }, omega],
  "harmonic-level": [{ key: "n", label: <>Level {math(<i>n</i>)}</>, format: whole }, omega],
  tunneling: [
    { key: "momentum", label: "Momentum", format: digits(1) },
    { key: "barrierHeight", label: "Barrier height", format: digits(2) },
    { key: "barrierHalfWidth", label: "Barrier half-width", format: digits(2) },
  ],
};

/* The classical ball's symbol after the words for it, and variables in italics. */
const MARKS = /(\{ball\}|(?<![\p{L}’'])[npxψω](?![\p{L}’']))/u;
const typeset = (text: string) =>
  text.split(MARKS).map((part, i) => {
    if (i % 2 === 0) return part;
    return part === "{ball}" ? <Sym key={i} name="classicalBall" /> : <i key={i}>{part}</i>;
  });

export function WavefunctionExplorer({
  initialPresetId,
  showMeanSpreadOverlay = false,
}: {
  /** Where a lesson starts. The simulator's own page opens on the barrier. */
  initialPresetId?: StartId;
  /** Shades the chance within one spread of the average position. */
  showMeanSpreadOverlay?: boolean;
} = {}) {
  const query = useUrlParams();
  const ownPage = usePathname() === simulatorPath("wavefunction-explorer");
  const [opening] = useState(
    () =>
      parseLink(query) ?? {
        ...startState(initialPresetId ?? (ownPage ? "tunneling" : "free-gaussian")),
        view: "density" as View,
      },
  );
  const [state, setState] = useState<State>({ kind: opening.kind, params: opening.params });
  const [view, setView] = useState<View>(opening.view);
  // A lesson turns the shading on by prop, and a link copied there carries it.
  const band = showMeanSpreadOverlay || query.get("wave_spread") === "1";

  const run = useMemo(() => makeRun(state), [state]);
  const clock = usePlayback({ frames: run.last + 1 });
  const { frame } = clock;
  const t = frame * run.frameTime;
  const { kind, params } = state;
  const halfWidth = kind === "tunneling" ? params.barrierHalfWidth : 0;
  const psi = useMemo(() => run.psi(frame), [run, frame]);
  const stats = useMemo(() => measure(psi, halfWidth), [psi, halfWidth]);
  // Energy is conserved, so the average at t = 0 is the average throughout. Taken
  // at every frame, the oscillator's time steps would move its last digit.
  const energy = useMemo(() => run.energy(run.psi(0)), [run]);
  const spectrum = useMemo(() => {
    const found = momentumSpectrum(psi, view === "momentum");
    // All the energy in the well is kinetic, which gives Δp without the long tail the grid cuts off.
    const spread = kind === "infinite-well" ? Math.sqrt(2 * energy - found.mean ** 2) : found.spread;
    // Without the noise of the transform, which could tip the last digit printed from frame to frame.
    return { ...found, spread: Number(spread.toPrecision(9)) };
  }, [psi, view, kind, energy]);
  // Only the momentum view reads it, and the well and the oscillator pay a long transform for it.
  const momentumPeak = useMemo(
    () => (view === "momentum" ? momentumSpectrum(run.psi(0), true).points.reduce((a, p) => Math.max(a, p[1]), 0) : 0),
    [run, view],
  );

  const link = useSimulatorLink("wavefunction-explorer", {
    wave_preset: kind,
    wave_params: JSON.stringify(params),
    wave_mode: view,
    wave_spread: band ? "1" : null,
  });

  const open = (next: State) => {
    setState(next);
    clock.seek(0);
  };
  const change = (key: string, value: number) => open({ kind, params: { ...params, [key]: value } });
  const choose = (next: Kind) => open(startState(next));

  const words = narrate({
    state,
    view,
    start: frame === 0,
    end: frame === run.last,
    play: clock.action.label === "Advance" ? "Advance" : "Play",
    mean: stats.mean,
    spread: stats.spread,
    near: stats.near,
    far: stats.far,
    meanMomentum: spectrum.mean,
  });

  const oscillator = kind === "harmonic-coherent" || kind === "harmonic-level";
  const stride = kind === "infinite-well" ? 12 : Math.max(1, Math.round(0.5 / run.frameTime));
  const position = { label: <>Mean position {math("⟨x⟩")}</>, value: fixed(stats.mean, 1) };
  const meanMomentum = { label: <>Mean momentum {math("⟨p⟩")}</>, value: fixed(spectrum.mean, 2) };
  const total = {
    label: "Total probability",
    value: (view === "momentum" ? spectrum.total : stats.total).toFixed(4),
  };
  const stationary = kind === "harmonic-level" || (kind === "infinite-well" && wellLevels(params).only !== null);
  const energyReadout = {
    label: stationary ? "Energy" : "Average energy",
    value: energy.toFixed(kind === "infinite-well" ? 4 : 2),
  };
  const readouts =
    view === "momentum"
      ? [meanMomentum, { label: <>Spread {math("Δp")}</>, value: spectrum.spread.toFixed(2) }, total]
      : kind === "free-gaussian"
        ? [position, meanMomentum, total]
        : [energyReadout, position, total];

  return (
    <SimulatorFrame
      label="Wavefunction simulator"
      picture={
        <WavefunctionPicture
          state={state}
          view={view}
          run={run}
          t={t}
          start={frame === 0}
          psi={psi}
          stats={stats}
          spectrum={spectrum}
          momentumPeak={momentumPeak}
          energy={energy}
          band={band}
          onChange={change}
        />
      }
      setups={
        <div className="grid gap-2.5">
          <Segmented
            label="Setup"
            options={SETUPS}
            value={kind === "harmonic-level" ? "harmonic-coherent" : kind}
            onChange={choose}
          />
          {oscillator && (
            <Segmented label="State of the oscillator" options={OSCILLATOR_STATES} value={kind} onChange={choose} />
          )}
          {/* Columns as wide as their words: "Momentum" does not fit a third of the column in a lesson. */}
          <Segmented label="What to plot" options={VIEWS} value={view} onChange={setView} className="grid-cols-[auto_auto_auto] [&>button]:px-2" />
        </div>
      }
      sliders={
        <>
          {SLIDERS[kind].map(({ key, label, format }) => {
            const spec = (SPECS[kind] as Record<string, Spec>)[key];
            return (
              <Slider
                key={`${kind}-${key}`}
                label={label}
                value={params[key]}
                min={spec.min}
                max={spec.max}
                step={spec.step}
                format={format}
                // Kept when the energy is off the scale, so nothing below moves.
                mark={key === "barrierHeight" ? { value: energy, label: "average energy" } : undefined}
                onChange={(value) => change(key, value)}
              />
            );
          })}
        </>
      }
      readouts={<Readouts items={readouts} />}
      action={clock.action}
      // Half a time unit, or a twentieth of a period in the well: enough to see.
      step={{ ...clock.step, onClick: () => clock.seek(frame + stride) }}
      speed={clock.speed}
      time={{ value: frame, max: run.last, text: `t = ${t.toFixed(1)}`, onChange: clock.seek }}
      // Back to how it opened, or to the defaults of a setup chosen since.
      onReset={() => open(kind === opening.kind ? { kind, params: opening.params } : startState(kind))}
      link={link}
      playing={clock.playing}
      sentence={typeset(words.sentence)}
      tryThis={typeset(words.tryThis)}
      units={
        <>
          Natural units (<i>ħ</i> = <i>m</i> = 1). Position, time, momentum and energy are plain numbers.{" "}
          {view === "momentum"
            ? <>Momentum is the same number as the wavenumber <i>k</i>.</>
            : view === "density"
              ? "The energy axis is to scale, and the probability curve has a scale of its own."
              : "The energy axis is to scale. ψ is zero on the energy line, and the wave has a scale of its own."}
          {kind === "tunneling" && " The packet has a spread of energies around the average."}
        </>
      }
    />
  );
}
