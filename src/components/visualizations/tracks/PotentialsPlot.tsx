"use client";

import Link from "next/link";
import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { formatValue } from "@/components/figure/plot";
import { ApparatusRect, Arrow, Label, type Point } from "@/components/figure/marks";
import { linearScale } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { cn } from "@/lib/utils";
import {
  BARRIER,
  BOHR_RADIUS,
  BOX,
  COULOMB,
  FINITE,
  OSCILLATOR,
  barrierState,
  boxEnergy,
  boxState,
  finiteState,
  finiteStates,
  hydrogenEnergy,
  hydrogenState,
  oscillatorEnergy,
  oscillatorPotential,
  oscillatorState,
} from "./potentials";

export type PotentialId = "box" | "oscillator" | "finite" | "barrier" | "coulomb";

/* The shared energy axis, eV. */
const E_MIN = -15;
const E_MAX = 11;
/** The length one panel shows on its own, nm. */
const SPAN = 1.4;
const TOP = 26;
const BOTTOM = 314;
/** The position axis under each panel, with room below it for two lines. */
const X_AXIS = BOTTOM + 8;
const HEIGHT = X_AXIS + 48;
const AXIS = 52;
/** Container width from which all five stand side by side. */
const WIDE = 1000;
/** Pixels of the tallest bound state, and of the barrier's incoming wave. */
const PEAK = 40;
const INCOMING = 16;

const finite = finiteStates();

type Choice = {
  value: number;
  energy: number;
  /** Where the level line runs: the classically allowed stretch, nm. */
  span?: readonly [number, number];
  density: (x: number) => number;
  /** The line under the buttons. */
  readout: string;
};

const eV = (energy: number) => `${formatValue(energy, 2)} eV`;
const bound = (n: number, energy: number, span: Choice["span"], wave: (x: number) => number): Choice => ({
  value: n,
  energy,
  span,
  density: (x) => wave(x) ** 2,
  readout: `n = ${n}, E = ${eV(energy)}`,
});
const symmetric = (half: number) => [-half, half] as const;

type Well = {
  id: PotentialId;
  name: string;
  setting: string;
  choices: readonly Choice[];
  /** The choice shown first. */
  start: number;
  /** What the buttons pick, and how each is printed. */
  picks: string;
  print: (value: number) => string;
  /** Its column's share of the width when all five stand side by side. */
  share: number;
  /** The least length its panel shows there, nm. */
  least: number;
  /** The axis is r, starting at 0, and not x about the centre. */
  radial?: boolean;
};

const level = { picks: "level n", print: String };

const WELLS: readonly Well[] = [
  {
    ...level,
    id: "box",
    name: "Infinite well",
    setting: `${BOX.width} nm wide`,
    choices: [1, 2, 3].map((n) => bound(n, boxEnergy(n), symmetric(BOX.width / 2), (x) => boxState(n, x))),
    start: 2,
    share: 3,
    least: 1.1,
  },
  {
    ...level,
    id: "oscillator",
    name: "Harmonic oscillator",
    setting: `ħω = ${OSCILLATOR.hbarOmega} eV`,
    choices: [0, 1, 2, 3, 4].map((n) => {
      const energy = oscillatorEnergy(n);
      // The turning points, where the parabola reaches this energy.
      const turn = Math.sqrt(energy / oscillatorPotential(1));
      return bound(n, energy, symmetric(turn), (x) => oscillatorState(n, x));
    }),
    start: 3,
    share: 5,
    least: SPAN,
  },
  {
    ...level,
    id: "finite",
    name: "Finite well",
    setting: `${FINITE.depth} eV deep, ${FINITE.width} nm wide`,
    choices: finite.map((state) =>
      bound(state.n, state.energy, symmetric(FINITE.width / 2), (x) => finiteState(state, x)),
    ),
    start: 3,
    share: 4,
    least: SPAN,
  },
  {
    id: "barrier",
    name: "Barrier",
    setting: `${BARRIER.height} eV high, ${BARRIER.width} nm wide`,
    choices: [2, 4, 8].map((energy) => {
      const state = barrierState(energy);
      return {
        value: energy,
        energy,
        density: state.density,
        readout: `${Math.round(100 * state.transmission)}% chance of getting through`,
      };
    }),
    start: 4,
    picks: "energy",
    print: (value) => `${value} eV`,
    share: 3,
    least: 1.1,
  },
  {
    ...level,
    id: "coulomb",
    name: "Coulomb potential",
    setting: "hydrogen, r from the proton",
    choices: ([1, 2, 3] as const).map((n) => {
      const energy = hydrogenEnergy(n);
      return bound(n, energy, [0, COULOMB / -energy], (r) => hydrogenState(n, r / BOHR_RADIUS));
    }),
    start: 2,
    share: 4,
    least: SPAN,
    radial: true,
  },
];

const y = linearScale([E_MIN, E_MAX], [BOTTOM, TOP]);
const px = (value: number) => Math.round(value * 100) / 100;
const path = (points: readonly Point[]) => points.map(([u, v], i) => `${i ? "L" : "M"}${px(u)} ${px(v)}`).join("");

const samples = (from: number, to: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);

/** V(x) of one panel, drawn in ink; the barrier is the one built object. */
function Potential({
  id,
  x,
  from,
  to,
}: {
  id: PotentialId;
  x: (value: number) => number;
  from: number;
  to: number;
}) {
  const zero = y(0);
  if (id === "barrier") {
    const half = BARRIER.width / 2;
    const top = y(BARRIER.height);
    return (
      <g>
        <path d={`M${x(from)} ${zero}H${x(to)}`} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <ApparatusRect x={px(x(-half))} y={px(top)} width={px(x(half) - x(-half))} height={px(zero - top)} />
      </g>
    );
  }

  let d: string;
  if (id === "box") {
    const half = BOX.width / 2;
    d = `M${x(-half)} ${TOP}V${zero}H${x(half)}V${TOP}`;
  } else if (id === "finite") {
    const half = FINITE.width / 2;
    d = `M${x(from)} ${zero}H${x(-half)}V${y(-FINITE.depth)}H${x(half)}V${zero}H${x(to)}`;
  } else {
    const turn = Math.sqrt(E_MAX / oscillatorPotential(1));
    const points =
      id === "oscillator"
        ? samples(-turn, turn, 80).map((v): Point => [x(v), y(oscillatorPotential(v))])
        : // Closer together near the proton, where the curve is steep.
          samples(Math.sqrt(COULOMB / -E_MIN), Math.sqrt(to), 80).map((s): Point => [x(s * s), y(-COULOMB / (s * s))]);
    d = path(points);
  }
  return <path d={d} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />;
}

function Panel({
  well,
  chosen,
  left,
  width,
  length,
  onChoose,
}: {
  well: Well;
  chosen: Choice;
  left: number;
  width: number;
  /** The length the panel shows, nm. */
  length: number;
  onChoose: (value: number) => void;
}) {
  const from = well.radial ? 0 : -length / 2;
  const to = from + length;
  const x = linearScale([from, to], [left + 8, left + width - 8]);
  // No electron gets past the walls of the box, so its curve and level stop there.
  const [low, high] = well.id === "box" ? symmetric(BOX.width / 2) : [from, to];
  const xs = samples(low, high, Math.ceil(width));
  const values = xs.map(chosen.density);
  const scale = well.id === "barrier" ? INCOMING : PEAK / Math.max(...values);
  const base = y(chosen.energy);
  const curve = path(xs.map((v, i): Point => [x(v), base - scale * values[i]]));
  const dashed = (start: number, end: number, at: number) => (
    <line
      x1={px(x(start))}
      x2={px(x(end))}
      y1={px(at)}
      y2={px(at)}
      stroke={COLOR.ink}
      strokeWidth={STROKE.line}
      strokeDasharray={LEVEL_DASH}
    />
  );

  return (
    <g>
      <line x1={left + 8} x2={left + width - 8} y1={y(0)} y2={y(0)} stroke="var(--rule)" />
      {/* r = 0, the proton, down to its mark on the axis. */}
      {well.radial && <line x1={px(x(0))} x2={px(x(0))} y1={TOP} y2={X_AXIS} stroke="var(--rule)" />}
      <Potential id={well.id} x={x} from={from} to={to} />
      {well.choices.map(
        (c) => c !== chosen && c.span && <g key={c.value}>{dashed(c.span[0], c.span[1], y(c.energy))}</g>,
      )}
      <path d={`${curve}L${px(x(high))} ${px(base)}H${px(x(low))}Z`} fill={COLOR.fill} />
      {dashed(low, high, base)}
      <path d={curve} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
      {/* Which way the electron comes, under its level and left of the barrier. */}
      {well.id === "barrier" && (
        <g>
          <Arrow from={[px(x(from)), px(base + 12)]} to={[px(x(from) + 26), px(base + 12)]} />
          <Label x={px(x(from) + 31)} y={px(base + 17)}>
            in
          </Label>
        </g>
      )}
      <line x1={left + 8} x2={left + width - 8} y1={X_AXIS} y2={X_AXIS} stroke={COLOR.ink} />
      {(well.radial ? [0, 0.5, 1] : [-0.5, 0, 0.5]).map((tick) => (
        <g key={tick}>
          <line x1={px(x(tick))} x2={px(x(tick))} y1={X_AXIS} y2={X_AXIS + 6} stroke={COLOR.ink} />
          <Label x={px(x(tick))} y={X_AXIS + 22} anchor="middle" muted>
            {formatValue(tick, tick % 1 ? 1 : 0)}
          </Label>
        </g>
      ))}
      <Label x={px(left + width / 2)} y={X_AXIS + 42} anchor="middle">
        {well.radial ? "r, nm" : "x, nm"}
      </Label>
      {/* A level can also be picked in the drawing; the buttons do it from the keyboard. */}
      {well.choices.map((c) => (
        <line
          key={c.value}
          x1={left + 8}
          x2={left + width - 8}
          y1={px(y(c.energy))}
          y2={px(y(c.energy))}
          stroke="transparent"
          strokeWidth={18}
          className="cursor-pointer"
          onClick={() => onChoose(c.value)}
        />
      ))}
    </g>
  );
}

/** One panel in words, for the drawing's accessible name. */
const describe = (well: Well, chosen: Choice) =>
  `${well.name}, ${well.setting}: ` +
  (well.id === "barrier"
    ? `no bound levels. Shown: an electron of ${eV(chosen.energy)} with a ${chosen.readout}`
    : `levels at ${well.choices.map((c) => eV(c.energy)).join(", ")}. Shown: the state ${chosen.readout}`);

/* The wide columns are the wells' `share`s, so that they line up with the drawing.
   The oscillator's five buttons need the most room. */
const GRID =
  "grid grid-cols-[52px_minmax(0,1fr)] @min-[1000px]:grid-cols-[52px_minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)_minmax(0,4fr)]";

/**
 * Five potentials on one energy axis, each with its levels and one state.
 * Narrower than 1000 px, one potential at a time.
 */
export function PotentialsPlot({ lessons }: { lessons: Record<PotentialId, { href: string; title: string }> }) {
  const [shown, setShown] = useState<PotentialId>("finite");
  const [values, setValues] = useState(() => WELLS.map((well) => well.start));

  const choose = (index: number) => (value: number) =>
    setValues((old) => old.map((v, i) => (i === index ? value : v)));
  const chosen = (index: number) => WELLS[index].choices.find((c) => c.value === values[index])!;
  const column = (id: PotentialId) => cn("min-w-0 px-2", id !== shown && "hidden @min-[1000px]:block");

  const draw = ({ width }: Frame) => {
    const wide = width >= WIDE;
    const panels = WELLS.map((well, index) => ({ well, index })).filter(({ well }) => wide || well.id === shown);
    const shares = panels.reduce((sum, { well }) => sum + well.share, 0);
    const widths = panels.map(({ well }) => ((width - AXIS) * well.share) / shares);
    // Pixels per nm, the same in every panel, set by the tightest one.
    const scale = Math.min(...panels.map(({ well }, i) => (widths[i] - 16) / (wide ? well.least : SPAN)));
    return {
      height: HEIGHT,
      label: panels.map(({ well, index }) => describe(well, chosen(index))).join(". "),
      content: (
        <>
          <Label x={0} y={14}>
            E, eV
          </Label>
          <line x1={AXIS - 6} x2={AXIS - 6} y1={TOP} y2={BOTTOM} stroke={COLOR.ink} />
          {[-10, -5, 0, 5, 10].map((tick) => (
            <g key={tick}>
              <line x1={AXIS - 12} x2={AXIS - 6} y1={px(y(tick))} y2={px(y(tick))} stroke={COLOR.ink} />
              <Label x={AXIS - 16} y={px(y(tick) + 5.5)} anchor="end" muted>
                {formatValue(tick, 0)}
              </Label>
            </g>
          ))}
          {panels.map(({ well, index }, i) => (
            <Panel
              key={well.id}
              well={well}
              chosen={chosen(index)}
              left={widths.slice(0, i).reduce((sum, w) => sum + w, AXIS)}
              width={widths[i]}
              length={(widths[i] - 16) / scale}
              onChoose={choose(index)}
            />
          ))}
        </>
      ),
    };
  };

  return (
    <div className="@container">
      <Segmented
        label="Potential"
        options={WELLS.map((well) => ({ value: well.id, label: well.name }))}
        value={shown}
        onChange={setShown}
        className="mb-4 grid-cols-2 @min-[520px]:grid-cols-5 @min-[1000px]:hidden [&>button:last-child]:col-span-2 @min-[520px]:[&>button:last-child]:col-span-1"
      />
      <div className={cn(GRID, "mb-2")}>
        <span />
        {WELLS.map((well) => (
          <div key={well.id} className={column(well.id)}>
            {/* Narrower, the choice above already names it. */}
            <p className="hidden font-semibold @min-[1000px]:block">{well.name}</p>
            <p className="text-t1 text-ink-2">{well.setting}</p>
          </div>
        ))}
      </div>
      <FigureCanvas label="Five potentials with their energy levels" draw={draw} widths={[350, 1224]} wideFrom={WIDE} />
      <div className={cn(GRID, "mt-3")}>
        <span />
        {WELLS.map((well, index) => (
          <div key={well.id} className={column(well.id)}>
            <Segmented
              label={`${well.name}, ${well.picks}`}
              options={well.choices.map((c) => ({ value: String(c.value), label: well.print(c.value) }))}
              value={String(values[index])}
              onChange={(value) => choose(index)(Number(value))}
              className="max-w-80 grid-flow-col auto-cols-fr grid-cols-none @min-[1000px]:max-w-none [&>button]:px-0 [&>button]:text-center"
            />
            <p className="mt-2 text-t1 tabular-nums @min-[1000px]:min-h-[2lh]" aria-live="polite">
              {chosen(index).readout}
            </p>
            {/* One potential at a time, two lines are held so that switching moves nothing below. */}
            <Link
              href={lessons[well.id].href}
              className="mt-1 block min-h-[calc(2lh+22px)] py-2.75 text-t1 leading-snug underline @min-[1000px]:min-h-11"
            >
              {lessons[well.id].title}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
