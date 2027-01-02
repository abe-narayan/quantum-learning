"use client";

/**
 * The picture: an energy axis and a position axis, the potential and its
 * levels, the probability on a scale of its own, the classical ball, and the
 * things that can be dragged.
 */
import { useCallback, useState, type ReactNode } from "react";
import { Handle } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Arrow, Label, labelWidth, Tex, type Point } from "@/components/figure/marks";
import { Area, Axes, Curve, plotFrame } from "@/components/figure/plot";
import { niceTicks } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { infiniteSquareWellEnergyLevel, harmonicOscillatorEnergyLevel } from "@/lib/quantum/potentials";
import type { Wavefunction1D } from "@/lib/quantum/wavefunction";
import { usePictureHeight } from "../shared/SimulatorFrame";
import {
  FREE_HALF,
  SPECS,
  wellLevels,
  type measure,
  type momentumSpectrum,
  type Run,
  type State,
  type View,
} from "./model";
import { fixed, percent } from "./narration";

type Props = {
  state: State;
  view: View;
  run: Run;
  t: number;
  /** Nothing has moved yet: the packet can be given a momentum. */
  start: boolean;
  psi: Wavefunction1D;
  stats: ReturnType<typeof measure>;
  spectrum: ReturnType<typeof momentumSpectrum>;
  /** Height the momentum axis holds, so that it does not move under the curve. */
  momentumPeak: number;
  /** The average energy of `psi`. */
  energy: number;
  /** Shade the chance within one spread of the average position. */
  band: boolean;
  onChange: (key: string, value: number) => void;
};

const WALL = 14;

/* How far the barrier's knobs stand off it, so that they never cover it. */
const LIFT = 24;

/* The position axis as [from, to, tick spacing]: wide, then phone. The well
   keeps room past its right wall for the names of the levels. */
const WINDOW = {
  "free-gaussian": [
    [-FREE_HALF, FREE_HALF, 10],
    [-FREE_HALF, FREE_HALF, 20],
  ],
  tunneling: [
    [-32, 32, 10],
    [-32, 32, 20],
  ],
  "infinite-well": [
    [-8, 11, 2],
    [-8, 13, 4],
  ],
  "harmonic-coherent": [
    [-7, 7, 2],
    [-7, 7, 2],
  ],
  "harmonic-level": [
    [-7, 7, 2],
    [-6, 6, 2],
  ],
} as const;

const multiples = (from: number, to: number, step: number) => {
  const first = Math.ceil(from / step);
  return Array.from({ length: Math.floor(to / step) - first + 1 }, (_, i) => (first + i) * step);
};

const within = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

function frame({ width, height }: { width: number; height: number }, x: Parameters<typeof plotFrame>[0]["x"], y: Parameters<typeof plotFrame>[0]["y"]) {
  const at: Point = [width < 600 ? 10 : 20, 8];
  return plotFrame({ at, width: width - at[0], height: height - at[1] - 2, x, y, right: width < 600 ? 10 : 22 });
}

const dashed = (x1: number, x2: number, y: number) => (
  <line x1={x1} y1={y} x2={x2} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
);

/* Words are put where nothing is drawn. Boxes are [left, top, right, bottom]. */
type Box = readonly [number, number, number, number];
type Spot = readonly [x: number, y: number, anchor: "start" | "middle" | "end"];

function boxAt([x, y, anchor]: Spot, width: number): Box {
  const from = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;
  return [from, y - 13, from + width, y + 4];
}

const hits = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

function placer([left, top, right, bottom]: Box) {
  const taken: Box[] = [];
  return {
    block: (...boxes: Box[]) => void taken.push(...boxes),
    line: (points: readonly Point[]) => {
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1], points[i]];
        taken.push([Math.min(a[0], b[0]) - 1, Math.min(a[1], b[1]) - 1, Math.max(a[0], b[0]) + 1, Math.max(a[1], b[1]) + 1]);
      }
    },
    /** The first clear spot. With none the words are left out, never laid over something. */
    put: (spots: readonly Spot[], width: number) => {
      const spot = spots.find((candidate) => {
        const box = boxAt(candidate, width);
        return box[0] >= left && box[1] >= top && box[2] <= right && box[3] <= bottom && !taken.some((other) => hits(other, box));
      });
      if (spot) taken.push(boxAt(spot, width));
      return spot;
    },
  };
}

/* Math is set at 18, two points above the words `labelWidth` measures. */
const mathWidth = (text: string) => (labelWidth(text) * 18) / 16;

/* One spread of a packet, measured from its middle, with the arrows outside
   where there is no room for them between. */
function Width({ from, to, y }: { from: number; to: number; y: number }) {
  return (
    <g>
      {[from, to].map((x, i) => (
        <line key={i} x1={x} y1={y - 7} x2={x} y2={y + 7} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      ))}
      {to - from >= 26 ? (
        <Arrow from={[from, y]} to={[to, y]} width={STROKE.line} both />
      ) : (
        <>
          <Arrow from={[from - 22, y]} to={[from, y]} width={STROKE.line} />
          <Arrow from={[to + 22, y]} to={[to, y]} width={STROKE.line} />
        </>
      )}
    </g>
  );
}

const KEY_WIDTH = 150;

/* Re is the solid line and Im the dashed one, as Curve draws them. */
function Key({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {(["Re", "Im"] as const).map((part, i) => (
        <g key={part}>
          <line
            x1={x + 82 * i}
            y1={y - 5}
            x2={x + 82 * i + 24}
            y2={y - 5}
            stroke={COLOR.ink}
            strokeWidth={STROKE.curve}
            strokeDasharray={part === "Im" ? "10 5" : undefined}
          />
          <Label x={x + 82 * i + 30} y={y}>
            {part}{" "}
            <tspan fontStyle="italic" style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
              ψ
            </tspan>
          </Label>
        </g>
      ))}
    </g>
  );
}

function position(size: Frame & { height: number }, props: Props) {
  const { state, view, run, t, start, psi, stats, energy, band, onChange } = props;
  const { kind, params } = state;
  const { narrow } = size;
  const [lowest, furthest, spacing] = WINDOW[kind][narrow ? 1 : 0];
  const { top } = run;
  const waves = view === "real-imaginary";
  /* Re and Im are drawn about the energy line, so they need room on both sides
     of it; the axis reaches below zero where the energy is near the floor. */
  const swing = Math.max(0, Math.min((top - energy) / 1.2, 0.26 * top, Math.max(0.12 * top, energy / 1.15)));
  const plot = frame(
    size,
    { name: "position", domain: [lowest, furthest], ticks: multiples(lowest, furthest, spacing) },
    { name: "energy", domain: [waves ? Math.min(0, energy - 1.2 * swing) : 0, top], ticks: niceTicks(0, top) },
  );
  const { x, y, left, right, bottom } = plot;
  const ground = y(0);
  const toPixels = ([at, value]: Point): Point => [x(at), y(value)];
  const density = stats.density;
  const highest = density.reduce((a, b) => Math.max(a, b), 0);
  /* The probability has its own scale, which gives way if a peak would leave the
     picture. A fast packet's energy line is high up: the hill stays clear of it. */
  const tall = energy > 0.55 * top ? 0.5 : 0.62;
  const scale = Math.min((tall * top) / run.peak, (0.94 * top) / highest);
  const curve = psi.grid.x.map((at, i): Point => [at, scale * density[i]]);
  const unit = Math.min(swing / Math.sqrt(run.peak), (1.15 * swing) / Math.sqrt(highest));
  /* The highest thing the wave draws, in pixels. */
  const crown = y(waves ? energy + unit * Math.sqrt(highest) : scale * highest);
  const barrier = kind === "tunneling";
  const well = kind === "infinite-well";
  const free = kind === "free-gaussian";
  const oscillator = kind === "harmonic-coherent" || kind === "harmonic-level";
  const w = barrier ? params.barrierHalfWidth : 0;
  const hw = well ? params.halfWidth : 0;

  const words = placer([left + 1, plot.top - 6, size.width - 1, bottom - 1]);
  const labels: ReactNode[] = [];
  const say = (spot: Spot | undefined, content: ReactNode) => {
    if (!spot) return;
    labels.push(
      <Label key={labels.length} x={spot[0]} y={spot[1]} anchor={spot[2]} halo="panel">
        {content}
      </Label>,
    );
  };
  const sayMath = (spot: Spot | undefined, content: string) => {
    if (!spot) return;
    labels.push(
      <Tex key={labels.length} x={spot[0]} y={spot[1]} anchor={spot[2]} halo="panel">
        {content}
      </Tex>,
    );
  };

  /* The classical particle, at the height of its energy. */
  const ball = run.ball(t);
  const bx = x(ball.x);
  const by = y(Math.min(top, run.ballEnergy));
  const heading = Math.abs(ball.v) < 1e-6 ? 0 : Math.sign(ball.v);
  const showBall = bx > left + 8 && bx < right - 8;
  if (showBall) {
    words.block([bx - 10, by - 10, bx + 10, by + 10]);
    if (heading !== 0) words.block([Math.min(bx, bx + heading * 36), by - 4, Math.max(bx, bx + heading * 36), by + 4]);
  }

  /* One spread of the free packet, from its middle, clear of the peak and the ball. */
  let width: ReactNode = null;
  let rule = crown;
  if (free && !waves) {
    rule = Math.min(crown, by - 10) - 16;
    const from = within(x(stats.mean), left, right);
    const to = within(x(stats.mean + stats.spread), left, right);
    const text = `Δx = ${stats.spread.toFixed(2)}`;
    // Arrows that point in from outside stick out past the two ends.
    const past = to - from < 26 ? 24 : 0;
    words.block([from - past, rule - 8, to + past, rule + 8]);
    say(
      words.put(
        [
          [to + past + 8, rule + 5.5, "start"],
          [from - past - 8, rule + 5.5, "end"],
          [to, rule - 14, "start"],
        ],
        labelWidth(text),
      ),
      text,
    );
    width = <Width from={from} to={to} y={rule} />;
  }

  /* The momentum of a waiting packet, an arrow the reader can stretch, just over
     the packet. Its foot is placed so that no allowed value takes the tip out of
     the picture, or on to the barrier. */
  let momentum: ReactNode = null;
  if (start && (barrier || free)) {
    const p = params.momentum;
    const spec = barrier ? SPECS.tunneling.momentum : SPECS["free-gaussian"].momentum;
    const step = narrow ? 12 : 22;
    // The head of the knob reaches 19 past the tip.
    const reach = spec.max * step + 20;
    // The barrier's packet only moves right, so its arrow starts behind it.
    const foot = barrier ? x(run.ball(0).x) - 3 * step : within(x(params.center), left + reach, right - reach);
    const tip = foot + p * step;
    let height = (free && !waves ? rule : crown) - 44;
    // The arrow and its name go over the ball where they would run into it.
    if (by > height - 36 && by < height + 22) height = by - 34;
    height = Math.max(plot.top + 26, height);
    const text = `momentum ${fixed(p, 1)}`;
    const middle = within(foot + (p * step) / 2, left + labelWidth(text) / 2 + 2, right - labelWidth(text) / 2);
    say(words.put([[middle, height - 12, "middle"]], labelWidth(text)), text);
    words.block([Math.min(foot, tip) - 20, height - 10, Math.max(foot, tip) + 20, height + 10]);
    momentum = (
      <>
        {/* The knob's one head is the head of the arrow. */}
        <line x1={foot} y1={height} x2={tip} y2={height} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <Handle
          axis="x"
          x={tip}
          y={height}
          arrows={[p < 0 ? "left" : "right"]}
          label="Momentum of the packet"
          value={p}
          min={spec.min}
          max={spec.max}
          step={spec.step}
          valueText={fixed(p, 1)}
          fromPoint={([px]) => (px - foot) / step}
          onChange={(value) => onChange("momentum", value)}
        />
      </>
    );
  }

  /* What holds or blocks the particle, behind everything else, and its handles. */
  let potential: ReactNode = null;
  let handles: ReactNode = null;
  if (barrier) {
    const height = params.barrierHeight;
    const spec = SPECS.tunneling;
    const crest = y(height);
    /* The half-width's knob moves at least 16 per unit, also where the barrier's
       own edge moves 5. Both mappings hold for every size, so a drag never jumps. */
    const gain = Math.max(x(1) - x(0), 16);
    const sideFrom = x(0) + LIFT;
    const sideX = sideFrom + w * gain;
    const sideAt = crest + 0.72 * (ground - crest);
    potential = <ApparatusRect x={x(-w)} y={crest} width={x(w) - x(-w)} height={ground - crest} />;
    words.block(
      [x(-w), crest, x(w), ground],
      [x(0) - 12, crest - LIFT - 20, x(0) + 12, crest],
      [x(w), sideAt - 10, sideX + 20, sideAt + 10],
    );
    handles = (
      <>
        <line className="print:hidden" x1={x(0)} y1={crest} x2={x(0)} y2={crest - LIFT} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line className="print:hidden" x1={x(w)} y1={sideAt} x2={sideX} y2={sideAt} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <Handle
          axis="y"
          x={x(0)}
          y={crest - LIFT}
          label="Barrier height"
          value={height}
          min={spec.barrierHeight.min}
          max={spec.barrierHeight.max}
          step={spec.barrierHeight.step}
          valueText={height.toFixed(2)}
          fromPoint={([, py]) => y.invert(py + LIFT)}
          onChange={(value) => onChange("barrierHeight", value)}
        />
        <Handle
          axis="x"
          x={sideX}
          y={sideAt}
          label="Barrier half-width"
          value={w}
          min={spec.barrierHalfWidth.min}
          max={spec.barrierHalfWidth.max}
          step={spec.barrierHalfWidth.step}
          valueText={w.toFixed(2)}
          fromPoint={([px]) => (px - sideFrom) / gain}
          onChange={(value) => onChange("barrierHalfWidth", value)}
        />
      </>
    );
  } else if (well) {
    const spec = SPECS["infinite-well"].halfWidth;
    const walls = [x(-hw) - WALL, x(hw)];
    potential = walls.map((wall) => (
      <ApparatusRect key={wall} x={wall} y={plot.top} width={WALL} height={bottom - plot.top} />
    ));
    words.block(...walls.map((wall): Box => [wall, plot.top, wall + WALL, bottom]));
    words.block([x(hw) - 14, y(top * 0.93) - 10, x(hw) + WALL + 14, y(top * 0.93) + 10]);
    handles = (
      <Handle
        axis="x"
        x={x(hw) + WALL / 2}
        y={y(top * 0.93)}
        label="Half-width of the well"
        value={hw}
        min={spec.min}
        max={spec.max}
        step={spec.step}
        valueText={`${hw.toFixed(1)}, so the walls are ${(2 * hw).toFixed(1)} apart`}
        fromPoint={([px]) => x.invert(px - WALL / 2)}
        onChange={(value) => onChange("halfWidth", value)}
      />
    );
  } else if (oscillator) {
    const edge = Math.min(furthest, Math.sqrt(2 * top) / params.omega);
    const bowl = Array.from({ length: 97 }, (_, i): Point => {
      const at = -edge + (i * edge) / 48;
      return toPixels([at, (params.omega * params.omega * at * at) / 2]);
    });
    words.line(bowl);
    const name: Spot = [x(edge * 0.96) + 8, y(0.9 * top), "start"];
    words.block(boxAt(name, mathWidth("V(x)")));
    potential = (
      <g>
        <path
          d={bowl.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(2)} ${py.toFixed(2)}`).join("")}
          fill="none"
          stroke={COLOR.ink2}
          strokeWidth={STROKE.line}
        />
        <Tex x={name[0]} y={name[1]} color={COLOR.ink2}>
          V(x)
        </Tex>
      </g>
    );
    if (kind === "harmonic-level") {
      const { n, omega } = params;
      const range = SPECS["harmonic-level"].omega;
      const turnAt = (w2: number) => Math.sqrt((2 * n + 1) / w2);
      const turn = turnAt(omega);
      const level = y(harmonicOscillatorEnergyLevel(n, omega));
      words.block([x(turn) - 20, level - 10, x(turn) + 20, level + 10]);
      handles = (
        <Handle
          axis="x"
          x={x(turn)}
          y={level}
          label="Turning point"
          value={turn}
          min={turnAt(range.max)}
          max={turnAt(range.min)}
          step={(turnAt(range.min) - turnAt(range.max)) / 40}
          valueText={`${turn.toFixed(2)}, with ω = ${omega.toFixed(2)}`}
          fromPoint={([px]) => x.invert(px)}
          onChange={(value) => onChange("omega", Math.round((100 * (2 * n + 1)) / (value * value)) / 100)}
        />
      );
    } else {
      const range = SPECS["harmonic-coherent"].x0;
      words.block([x(params.x0) - 22, bottom - 12, x(params.x0) + 22, bottom + 10]);
      // Inside the packet's fill, where a halo would show as a rim.
      labels.push(
        <Label key="start" x={x(params.x0)} y={bottom - 26} anchor="middle">
          start
        </Label>,
      );
      words.block(boxAt([x(params.x0), bottom - 26, "middle"], labelWidth("start")));
      handles = (
        <Handle
          axis="x"
          x={x(params.x0)}
          y={bottom}
          label="Starting point of the packet"
          value={params.x0}
          min={range.min}
          max={range.max}
          step={range.step}
          valueText={fixed(params.x0, 2)}
          fromPoint={([px]) => x.invert(px)}
          onChange={(value) => onChange("x0", value)}
        />
      );
    }
  }

  /* The probability, or the two parts of the amplitude. */
  let wave: ReactNode;
  let parts: Point[][] = [];
  if (waves) {
    parts = (["re", "im"] as const).map((part) =>
      psi.grid.x.map((at, i): Point => [at, energy + unit * psi.amplitudes[i][part]]),
    );
    parts.forEach((points) => words.line(points.map(toPixels)));
    // The energy line, drawn with the levels, is where the wave is zero.
    wave = (
      <g>
        <Curve plot={plot} data={parts[0]} />
        <Curve plot={plot} data={parts[1]} dashed />
      </g>
    );
  } else {
    words.line(curve.map(toPixels));
    wave = (
      <g>
        {barrier ? (
          <>
            <Area plot={plot} data={curve} to={-w} />
            <Area plot={plot} data={curve} from={w} strong />
          </>
        ) : (
          <Area plot={plot} data={curve} />
        )}
        {band && <Area plot={plot} data={curve} from={stats.mean - stats.spread} to={stats.mean + stats.spread} strong />}
        <Curve plot={plot} data={curve} />
      </g>
    );
  }

  /* A share of the probability, over the middle of the part it counts and clear
     of the barrier. */
  if (barrier && !waves) {
    const share = (from: number, to: number, value: number, note: string, edge: Spot) => {
      if (value <= 5e-4) return;
      const inside = curve.filter(([at]) => at >= from && at <= to);
      const seen = (inside.reduce((sum, [, p]) => sum + p, 0) * psi.grid.dx) / scale;
      const text = `${percent(value)} ${note}`;
      const phrase = (before: string, after: string) => (
        <>
          {before}
          <tspan fontWeight={600}>{percent(value)}</tspan> {note}
          {after}
        </>
      );
      // Late in a long run most of a part has left the picture: say so at its edge.
      if (seen < value / 2) {
        const before = edge[2] === "start" ? "← " : "";
        const after = edge[2] === "end" ? " →" : "";
        const spots = [0, 24, 48].map((up): Spot => [edge[0], edge[1] - up, edge[2]]);
        say(words.put(spots, labelWidth(before + text + after) + 4), phrase(before, after));
        return;
      }
      const centre = inside.reduce((sum, [at, p]) => sum + at * p, 0) / inside.reduce((sum, [, p]) => sum + p, 0);
      const width = labelWidth(text) + 4;
      const at = within(x(centre), x(from) + width / 2 + 4, x(to) - width / 2 - 4);
      const peak = inside.reduce((max, [v, p]) => (Math.abs(x(v) - at) <= width / 2 + 4 ? Math.max(max, p) : max), 0);
      const above = Math.max(plot.top + 14, y(peak) - 12);
      // With the energy line just over a tall hill, the only room is beside it.
      const beside = [0.65, 0.4].flatMap((part): Spot[] => [
        [x(centre - 4), y(part * peak), "end"],
        [x(centre + 4), y(part * peak), "start"],
      ]);
      const outer = from === lowest ? x(from) + width / 2 + 8 : x(to) - width / 2 - 8;
      const higher = [at, outer].flatMap((column) =>
        Array.from({ length: 8 }, (_, i): Spot => [column, plot.top + 16 + 24 * i, "middle"]),
      );
      const spots: Spot[] = [[at, above, "middle"], [at, above - 20, "middle"], [at, above - 40, "middle"], ...beside, ...higher];
      // A name stays on its own side of the barrier.
      const own = spots.filter((spot) => {
        const box = boxAt(spot, width);
        return box[0] >= x(from) - 8 && box[2] <= x(to) + 8;
      });
      say(words.put(own, width), phrase("", ""));
    };
    const low = y(0.1 * top);
    share(lowest, -w, stats.near, narrow ? "near side" : "on the near side", [left + 8, low, "start"]);
    share(w, furthest, stats.far, narrow ? "through" : "got through", [right - 2, low, "end"]);
  }

  /* Energies: the levels of a well or a bowl, else the average. */
  let levels: ReactNode = null;
  const average = (digits: number) => {
    const text = `${narrow ? "" : "average "}energy ${energy.toFixed(digits)}`;
    const height = y(energy);
    words.block([left, height - 1, right, height + 1]);
    return { height, text, width: labelWidth(text) };
  };
  if (well) {
    const { weight, only } = wellLevels(params);
    const after = x(hw) + WALL + 6;
    const lines = [1, 2, 3, 4].map((n) => ({ n, value: infiniteSquareWellEnergyLevel(n, 2 * hw) }));
    for (const { n, value } of lines) {
      const height = y(value);
      words.block([x(-hw), height - 1, x(hw), height + 1]);
      const share = n === params.n ? 1 - weight : n === params.m ? weight : 0;
      const chosen = only === null ? share > 0 : only === n;
      const mix = chosen && only === null ? `, ${Math.round(100 * share)}%` : "";
      const full = `n = ${n}${chosen ? `, E = ${value.toFixed(4)}` : ""}${mix}`;
      // The energy is left to the readout where the margin cannot hold it.
      const name = after + mathWidth(full) < size.width ? full : `n = ${n}${mix}`;
      sayMath(words.put([[after, height + 6, "start"]], mathWidth(name)), name);
    }
    if (only === null) {
      const height = y(energy);
      words.block([x(-hw), height - 1, x(hw), height + 1]);
      say(
        words.put(
          [[after, height + 6, "start"], [x(-hw) + 8, height - 7, "start"], [x(-hw) + 8, height + 17, "start"]],
          labelWidth("average"),
        ),
        "average",
      );
    }
    levels = (
      <g>
        {lines.map(({ n, value }) => (
          <g key={n}>{dashed(x(-hw), x(hw), y(value))}</g>
        ))}
        {only === null && dashed(x(-hw), x(hw), y(energy))}
      </g>
    );
  } else if (kind === "harmonic-level") {
    levels = [0, 1, 2, 3].map((n) => {
      const value = harmonicOscillatorEnergyLevel(n, params.omega);
      const height = y(value);
      const name = n === params.n && !narrow ? `n = ${n}, E = ${value.toFixed(2)}` : `n = ${n}`;
      // Each line runs out of the bowl to its name, at the edge where nothing else is.
      const end = right - mathWidth(name) - 8;
      const from = x(-Math.sqrt(2 * value) / params.omega);
      words.block([from, height - 1, end, height + 1]);
      sayMath(words.put([[right - 2, height + 6, "end"]], mathWidth(name)), name);
      return <g key={n}>{dashed(from, end, height)}</g>;
    });
  } else {
    const { height, text, width } = average(2);
    say(
      words.put(
        [
          [right - 2, height - 8, "end"],
          [right - 2, height + 17, "end"],
          [left + 8, height - 8, "start"],
          [left + 8, height + 17, "start"],
          [right - 2, height - 28, "end"],
          [left + 8, height - 28, "start"],
        ],
        width,
      ),
      text,
    );
    levels = dashed(left, right, height);
  }

  if (barrier) {
    const crest = y(params.barrierHeight);
    // At the height of its knob.
    const knob = crest - LIFT;
    const text = `${narrow ? "barrier" : "barrier height"} ${params.barrierHeight.toFixed(2)}`;
    say(
      words.put(
        [
          [Math.max(x(w), x(0) + 12) + 10, knob + 5.5, "start"],
          [Math.min(x(-w), x(0) - 12) - 10, knob + 5.5, "end"],
          [x(0), knob - 26, "middle"],
          [Math.max(x(w), x(0) + 12) + 10, knob - 18, "start"],
          [Math.min(x(-w), x(0) - 12) - 10, knob - 18, "end"],
        ],
        labelWidth(text),
      ),
      text,
    );
  }

  if (waves) {
    const zero = y(energy);
    sayMath(
      words.put([[right - 2, zero - 8, "end"], [right - 2, zero + 18, "end"], [left + 8, zero - 8, "start"]], mathWidth("ψ = 0")),
      "ψ = 0",
    );
    /* The two curves cross too often for a name on each to say which is which,
       so a key gives the line of each, in a corner the wave leaves free. */
    const rows = [plot.top + 16, plot.top + 44, plot.top + 72, bottom - 12];
    const spot = words.put(
      rows.flatMap((row): Spot[] => [[left + 10, row, "start"], [right - 4, row, "end"], [x(0), row, "middle"]]),
      KEY_WIDTH,
    );
    if (spot) labels.push(<Key key="key" x={boxAt(spot, KEY_WIDTH)[0]} y={spot[1]} />);
  }

  if (showBall && start) {
    const text = "classical ball";
    say(
      words.put(
        [
          [bx, by + 27, "middle"],
          [bx, by - 18, "middle"],
          [bx + 44, by - 8, "start"],
          [bx - 44, by - 8, "end"],
          [bx + 44, by + 18, "start"],
          [bx - 44, by + 18, "end"],
        ],
        labelWidth(text),
      ),
      text,
    );
  }

  return (
    <>
      {potential}
      <Axes plot={plot} />
      {levels}
      {wave}
      {width}
      {showBall && (
        <g>
          {heading !== 0 && <Arrow from={[bx + heading * 9, by]} to={[bx + heading * 36, by]} color={COLOR.classical} />}
          <circle cx={bx} cy={by} r={9} fill={COLOR.classical} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
        </g>
      )}
      {labels}
      {momentum}
      {handles}
    </>
  );
}

function momentum(size: Frame & { height: number }, props: Props) {
  const { state, run, start, spectrum, momentumPeak, onChange } = props;
  const peak = spectrum.points.reduce((a, p) => Math.max(a, p[1]), momentumPeak);
  const plot = frame(
    size,
    { name: "momentum", domain: [-run.kMax, run.kMax] },
    { name: "probability density", domain: [0, 1.3 * peak] },
  );
  const { x, left, right, bottom } = plot;
  const from = within(x(spectrum.mean), left, right);
  const to = within(x(spectrum.mean + spectrum.spread), left, right);
  const p = state.params.momentum;
  const spec = state.kind === "tunneling" ? SPECS.tunneling.momentum : SPECS["free-gaussian"].momentum;
  // The label sits right of the width mark, and left of it near the right edge.
  const spreadText = `Δp = ${spectrum.spread.toFixed(2)}`;
  const gap = to - from >= 26 ? 8 : 26;
  const fits = to + gap + labelWidth(spreadText) <= right;
  return (
    <>
      <Axes plot={plot} />
      <Area plot={plot} data={spectrum.points} />
      <Curve plot={plot} data={spectrum.points} />
      <Width from={from} to={to} y={plot.top + 26} />
      <Label x={fits ? to + gap : from - gap} y={plot.top + 31} anchor={fits ? "start" : "end"} halo="panel">
        {spreadText}
      </Label>
      {start && (state.kind === "tunneling" || state.kind === "free-gaussian") && (
        <Handle
          axis="x"
          x={x(p)}
          y={bottom}
          label="Momentum of the packet"
          value={p}
          min={spec.min}
          max={spec.max}
          step={spec.step}
          valueText={fixed(p, 1)}
          fromPoint={([px]) => x.invert(px)}
          onChange={(value) => onChange("momentum", value)}
        />
      )}
    </>
  );
}

export function WavefunctionPicture(props: Props) {
  const pictureHeight = usePictureHeight();
  const { view, t, stats, spectrum, state } = props;
  // Beside the settings, which are taller than the usual picture here, the
  // drawing takes the whole cell. It is absolute there, so it never sets the
  // height it reads.
  const [cell, setCell] = useState(0);
  const measure = useCallback((node: HTMLDivElement) => {
    const observer = new ResizeObserver(() => {
      const beside = getComputedStyle(node).position === "absolute";
      setCell(beside ? Math.min(node.clientHeight, Math.round(window.innerHeight * 0.75)) : 0);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const draw = (size: Frame) => {
    const sized = { ...size, height: Math.max(pictureHeight(size.width), cell) };
    return { height: sized.height, content: view === "momentum" ? momentum(sized, props) : position(sized, props) };
  };

  const time = `at time ${t.toFixed(1)}`;
  const label =
    view === "momentum"
      ? `The probability of each momentum ${time}. The average is ${fixed(spectrum.mean, 2)} and the spread ${spectrum.spread.toFixed(2)}.`
      : state.kind === "tunneling"
        ? `A wave packet and a barrier ${time}. ${percent(stats.near)} of the probability is on the near side and ${percent(stats.far)} beyond the barrier.`
        : `${view === "real-imaginary" ? "The real and imaginary parts of the wavefunction" : "The probability of finding the particle along a line"} ${time}. The average position is ${fixed(stats.mean, 1)} and the spread ${stats.spread.toFixed(2)}.`;

  return (
    <div ref={measure} className="@min-[880px]/sim:absolute @min-[880px]/sim:inset-0">
      <FigureCanvas role="group" widths={[350, 948]} label={label} draw={draw} />
    </div>
  );
}
