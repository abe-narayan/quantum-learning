"use client";

import { useId, type CSSProperties, type ReactNode, useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Label, labelWidth, Leader, Tex, type Point } from "@/components/figure/marks";
import { Axes, Dots, plotFrame, type Plot } from "@/components/figure/plot";
import { niceTicks } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, NARROW, STROKE } from "@/components/figure/spec";

export type CurveSeries = {
  /** Written at the curve. Unicode math, no TeX. */
  label: string;
  /**
   * "reference": what the main curve is compared with (a bound, the classical
   * count, the case without the effect). "marker": an upright line at the
   * current value. "apparatus": a wall. The last two span the height of the
   * plot and have no say in either axis.
   */
  role?: "reference" | "marker" | "apparatus";
  /** "points" for values measured or sampled at a few places: no joining line. */
  mode?: "line" | "points";
  points: { x: number; y: number }[];
};

export type CurveFrame = {
  /** Pre-formatted by the lesson, e.g. "η = 0.30": no function crosses the client boundary. */
  paramLabel: string;
  series: CurveSeries[];
};

/** Solid for the first curve. 6 4 is kept for reference levels. */
const DASHES = [undefined, "10 5", "2 4", "14 4 2 4"];
const HEIGHT = { wide: 300, narrow: 264 };
const KEY_ROW = 24;
const WALL = 8;
/** Between the marks that stand for a curve which would not show as a line. */
const MARK_GAP = 28;

const isRule = (s: CurveSeries) => s.role === "marker" || s.role === "apparatus";
const px = (value: number) => Math.round(value * 100) / 100;

/* ---------------------------------------------------------------- numbers */

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/* Very large or small values are divided by a power of ten, named on the axis,
   so ticks stay short numbers. */
function powerOfTen(values: number[]) {
  const size = Math.max(0, ...values.map(Math.abs));
  if (size === 0 || (size >= 0.01 && size < 10000)) return { factor: 1, suffix: "" };
  const exponent = Math.floor(Math.log10(size));
  const digits = String(Math.abs(exponent)).replace(/\d/g, (d) => SUPERSCRIPTS[Number(d)]);
  return { factor: 10 ** exponent, suffix: ` (×10${exponent < 0 ? "⁻" : ""}${digits})` };
}

/* The data's range widened to round values, and down to zero when it is near.
   A reference level (one of `levels`) on the bottom edge would lie on the x
   axis and not show, so it gets a step of room below. */
function valueAxis(values: number[], levels: number[]): { domain: [number, number]; ticks?: number[] } {
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (hi - lo <= 1e-9 * Math.max(1, Math.abs(hi))) {
    const pad = Math.abs(hi) / 2 || 1;
    lo -= pad;
    hi += pad;
  }
  const span = hi - lo;
  if (lo > 0 && lo <= span / 4) lo = 0;
  if (hi < 0 && -hi <= span / 4) hi = 0;
  const ticks = niceTicks(lo, hi);
  if (ticks.length < 2) return { domain: [lo, hi] };
  const step = ticks[1] - ticks[0];
  const clean = (v: number) => Number(v.toPrecision(12));
  const bottom = clean(Math.floor(lo / step + 1e-6) * step);
  const onAxis = levels.some((y) => y !== 0 && Math.abs(y - bottom) < 1e-3 * step);
  const domain: [number, number] = [onAxis ? clean(bottom - step) : bottom, clean(Math.ceil(hi / step - 1e-6) * step)];
  // The widened range can be numbered more coarsely than it was rounded, which
  // leaves its lowest value unnamed, and a curve ending there reads as ending at
  // zero. Such an axis is numbered at the step it was rounded to.
  if (niceTicks(...domain)[0] - domain[0] < 1e-3 * step) return { domain };
  const count = Math.round((domain[1] - domain[0]) / step) + 1;
  return { domain, ticks: Array.from({ length: count }, (_, i) => clean(domain[0] + i * step)) };
}

/* Lessons format values with toFixed, which writes a hyphen for minus. */
const minus = (text: string) => text.replace(/(^|[=(,\s])-(?=[\d\sπ])/g, "$1−");

const multiples = (step: number, lo: number, hi: number) => {
  const first = Math.ceil(lo / step) * step;
  return Array.from({ length: Math.floor((hi - first) / step) + 1 }, (_, i) => first + i * step);
};

/* The horizontal axis ends where the data ends, plus room for `marks` there to
   stand clear of the y axis. */
function inputAxis(values: number[], marks: boolean, degrees: boolean) {
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (!(hi > lo)) {
    lo -= 0.5;
    hi += 0.5;
  }
  const ofPi = (v: number) => Math.abs((v * 12) / Math.PI - Math.round((v * 12) / Math.PI)) < 1e-6;
  let ticks = niceTicks(lo, hi, ofPi(lo) && ofPi(hi) ? Math.PI : 1);
  const distinct = [...new Set(values)].sort((a, b) => a - b);
  // Angles are read in thirds and halves of a right angle.
  if (degrees) {
    const step = [15, 30, 45, 90].find((s) => multiples(s, lo, hi).length <= 6) ?? 180;
    ticks = multiples(step, lo, hi);
  } else if (values.every(Number.isInteger)) {
    // A count (qubits, steps) has no half values, and a short one is read off
    // tick by tick: at its own values when they are few and apart.
    if (distinct.length <= 7 && distinct.every((v, i) => i === 0 || v - distinct[i - 1] >= (hi - lo) / 8)) ticks = distinct;
    else ticks = hi - lo <= 12 ? multiples(hi - lo <= 6 ? 1 : 2, lo, hi) : ticks.filter(Number.isInteger);
  }
  const pad = marks ? (hi - lo) * 0.04 : 0;
  return { domain: [lo - pad, hi + pad] as const, ticks };
}

/* ------------------------------------------------------------------ words */

const FUNCTIONS = /(?<![A-Za-z])(?:sin|cos|tan|exp|log|ln|max|min|Re|Im)(?![A-Za-z])/g;
/** A label with no word or unit in it is math. */
const isMath = (text: string) => !/[A-Za-z]{2}|[µμ][ms]/.test(text.replace(FUNCTIONS, ""));

/* STIX at 18 runs wider than the label face, mostly in its spaced operators. */
const nameWidth = (text: string) => labelWidth(text) * (isMath(text) ? 1.2 : 1.02);

/* The label face has no good Greek or angle brackets. */
function mixed(text: string): ReactNode {
  return text.split(/([Α-Ωα-ω⟨⟩]+)/).map((part, i) =>
    i % 2 ? (
      <tspan key={i} style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
        {part}
      </tspan>
    ) : (
      part
    ),
  );
}

/** `leader` joins a name that stands away from its curve to the curve. */
type Placed = { text: string; x: number; y: number; anchor: "start" | "middle" | "end"; leader?: [Point, Point] };

function Name({ text, x, y, anchor, halo }: Omit<Placed, "leader"> & { halo?: "ground" }) {
  const props = { x: px(x), y: px(y), anchor, halo };
  return isMath(text) ? <Tex {...props}>{text}</Tex> : <Label {...props}>{mixed(text)}</Label>;
}

/* ------------------------------------------------------- where labels go */

type Box = readonly [x0: number, y0: number, x1: number, y1: number];

function boxOf({ text, x, y, anchor }: Placed): Box {
  const width = nameWidth(text);
  const left = anchor === "start" ? x : anchor === "middle" ? x - width / 2 : x - width;
  return [left, y - 14, left + width, y + 5];
}

const overlaps = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const inside = ([x, y]: Point, b: Box) => x > b[0] - 2 && x < b[2] + 2 && y > b[1] - 1 && y < b[3] + 1;
const distance = ([x, y]: Point, b: Box) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3]));

/* Points bucketed by where they are, so that a spot is tested against those near
   it alone: with every frame's curves there are tens of thousands of them.
   `cloud(x0, y0, x1, y1, hit)` hands `hit` at least every point in the
   rectangle, and stops when it returns true. */
const CELL = 8;
const COLUMN = 100_003;

function bucket(points: Point[]) {
  const cells = new Map<number, Point[]>();
  for (const p of points) {
    const key = Math.floor(p[0] / CELL) * COLUMN + Math.floor(p[1] / CELL);
    const cell = cells.get(key);
    if (cell) cell.push(p);
    else cells.set(key, [p]);
  }
  return (x0: number, y0: number, x1: number, y1: number, hit: (p: Point) => boolean) => {
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i += 1) {
      for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j += 1) {
        const cell = cells.get(i * COLUMN + j);
        if (cell) for (const p of cell) if (hit(p)) return true;
      }
    }
    return false;
  };
}

type Cloud = ReturnType<typeof bucket>;

/* Each curve point covered costs 10. A label or an edge in the way costs
   BLOCKED, so such a spot wins only when every spot is one. */
const CROWDED = 30;
const BLOCKED = 1e9;

function cheapest(candidates: Placed[], limits: Box, taken: Box[], points: Cloud, extra?: (b: Box, i: number) => number) {
  let best = { cost: Infinity, at: candidates[0] };
  candidates.forEach((at, i) => {
    const box = boxOf(at);
    let cost = box[0] < limits[0] || box[2] > limits[2] || box[1] < limits[1] || box[3] > limits[3] ? BLOCKED : 0;
    for (const other of taken) if (overlaps(box, other)) cost += BLOCKED;
    // Costs only add up, so a spot already dearer than the best is left there.
    const beaten = () => cost > best.cost + 1e-6;
    if (beaten()) return;
    points(box[0] - 2, box[1] - 1, box[2] + 2, box[3] + 1, (p) => {
      if (inside(p, box)) cost += 10;
      return beaten();
    });
    if (beaten()) return;
    cost += extra?.(box, i) ?? 0;
    if (cost < best.cost) best = { cost, at };
  });
  return best;
}

/* Points every few pixels along a polyline. */
function densify(points: Point[]) {
  const out: Point[] = [];
  points.forEach(([x, y], i) => {
    out.push([x, y]);
    const next = points[i + 1];
    if (!next) return;
    const steps = Math.floor(Math.hypot(next[0] - x, next[1] - y) / 4);
    for (let k = 1; k < steps; k += 1) out.push([x + ((next[0] - x) * k) / steps, y + ((next[1] - y) * k) / steps]);
  });
  return out;
}

/* The pixels each series covers. Rules are dealt with apart. */
const coverOf = (plot: Plot, series: CurveSeries[]) =>
  series.map((s) => {
    if (isRule(s)) return [];
    const points = s.points.map((p): Point => [plot.x(p.x), plot.y(p.y)]).filter(([, y]) => Number.isFinite(y));
    return s.mode === "points" ? points : densify(points);
  });

const upright = (plot: Plot, s: CurveSeries) =>
  densify([[plot.x(s.points[0].x), plot.top], [plot.x(s.points[0].x), plot.bottom]]);

/* Level lines, and the zero line of signed data. */
function linesOf(plot: Plot, levels: Level[]) {
  const [low, high] = plot.yAxis.domain;
  const across = [...levels.map((l) => l.y), ...(low < 0 && high > 0 ? [0] : [])];
  return across.flatMap((y) => densify([[plot.left, plot.y(y)], [plot.right, plot.y(y)]]));
}

/* Whether line i lies along an earlier line from end to end. */
const onEarlier = (series: CurveSeries[], cover: Point[][], i: number) =>
  series[i].mode !== "points" &&
  cover[i].length > 0 &&
  cover.some(
    (other, j) => j < i && series[j].mode !== "points" && other.length > 0 &&
      cover[i].every(([x, y]) => other.some(([a, b]) => Math.abs(a - x) < 4 && Math.abs(b - y) < 4)),
  );

/* A curve lying under an earlier one, or along zero, does not show as a line. */
function hiddenIn(plot: Plot, series: CurveSeries[]) {
  const cover = coverOf(plot, series);
  return cover.map((own, i) => {
    if (series[i].mode === "points" || own.length === 0) return false;
    return own.every(([, y]) => Math.abs(y - plot.y(0)) < 1) || onEarlier(series, cover, i);
  });
}

/* Points `gap` pixels apart along a dense polyline, the first after `first`. */
function spaced(points: Point[], gap: number, first: number) {
  const out: Point[] = [];
  let due = first;
  let travelled = 0;
  for (let k = 1; k < points.length; k += 1) {
    travelled += Math.hypot(points[k][0] - points[k - 1][0], points[k][1] - points[k - 1][1]);
    if (travelled >= due) {
      out.push(points[k]);
      due += gap;
    }
  }
  return out;
}

type Level = { y: number; label: string };

/** Where names may go: inside the box, clear of the y axis name and of a key. */
function room(plot: Plot, width: number, keyed: boolean) {
  // Room above the top tick lets a name sit on a peak that touches it.
  const limits: Box = [plot.left + 2, plot.top - 24, width, plot.bottom - 2];
  const taken: Box[] = [[0, 0, keyed ? width : nameWidth(plot.yAxis.name), plot.top - (keyed ? 21 : 13)]];
  return { limits, taken };
}

/* A little air above and below, so two names do not read as a list. */
const padded = (at: Placed): Box => {
  const [x0, y0, x1, y1] = boxOf(at);
  return [x0 - 4, y0 - 6, x1 + 4, y1 + 6];
};

/* A rule is named at its head, above the data, or else beside it. */
const besideRule = (plot: Plot, s: CurveSeries): Placed[] => {
  const x = plot.x(s.points[0].x);
  const middle = (plot.top + plot.bottom) / 2;
  const sides = [plot.top + 14, plot.bottom - 8, middle, plot.top + 36, plot.bottom - 30].flatMap((y): Placed[] => [
    { text: s.label, x: x + 8, y, anchor: "start" },
    { text: s.label, x: x - 8, y, anchor: "end" },
  ]);
  return [{ text: s.label, x, y: plot.top - 7, anchor: "middle" }, ...sides];
};

/* How far above or below the middle half of a box the points pass. */
function columnGap(points: Point[], [x0, y0, x1, y1]: Box) {
  const quarter = (x1 - x0) / 4;
  let gap = Infinity;
  for (const [x, y] of points) {
    if (x > x0 + quarter && x < x1 - quarter) gap = Math.min(gap, Math.max(y0 - y, y - y1, 0));
  }
  return gap;
}

/* Whether some point comes nearer than `within` to the box. */
const reaches = (points: Cloud, box: Box, within: number) =>
  points(box[0] - within, box[1] - within, box[2] + within, box[3] + within, (p) => distance(p, box) < within);

/* What may be taken for curve i. A measured mark lying on it is part of it. */
const rivals = (series: CurveSeries[], cover: Point[][], own: Point[], i: number) =>
  cover.flatMap((points, j) => {
    if (j === i) return [];
    return series[j].mode === "points"
      ? points.filter(([x, y]) => !own.some(([a, b]) => Math.hypot(a - x, b - y) < 4))
      : points;
  });

/* Aslant and straight out from a curve, where a name may stand on a leader. */
const OFFSETS = [[1, -1], [1, 1], [-1, -1], [-1, 1], [0, -1], [0, 1]] as const;

/**
 * The best spot for a curve's name: against the curve, or else a short leader
 * away. A cost of CROWDED or more means no spot reads as this curve's alone.
 */
function nameCurve(
  plot: Plot,
  text: string,
  own: Point[],
  others: Cloud,
  isPoints: boolean,
  obstacles: Cloud,
  limits: Box,
  taken: Box[],
) {
  // Spots a few pixels apart, so a narrow gap between curves is not stepped over.
  const step = isPoints ? 1 : Math.max(2, Math.floor(own.length / 90));
  const along: Point[] = [];
  for (let k = own.length - 1; k >= 0; k -= step) along.push(own[k]);
  // Names go near the right end when there is room.
  const early = ([x]: Point) => (plot.right - x) / (plot.right - plot.left);

  const gap = isPoints ? 4 : 0;
  const sides = along.flatMap(([x, y]) =>
    ([
      { x, y: y - 9 - gap, anchor: "middle" },
      { x, y: y + 21 + gap, anchor: "middle" },
      { x: x + 4, y: y - 8, anchor: "start" },
      { x: x - 4, y: y - 8, anchor: "end" },
      { x: x + 4, y: y + 19, anchor: "start" },
      { x: x - 4, y: y + 19, anchor: "end" },
      { x: x + 9, y: y + 5, anchor: "start" },
      { x: x - 9, y: y + 5, anchor: "end" },
    ] as const).map((side) => ({ from: [x, y] as Point, at: { text, ...side } as Placed })),
  );
  const close = cheapest(sides.map((s) => s.at), limits, taken, obstacles, (box, k) => {
    // A name that another curve comes about as near, or passes straight above
    // or below more closely, could be read as that curve's.
    const reach = distance(sides[k].from, box) + 10;
    let ambiguous = reaches(others, box, reach);
    if (!ambiguous && !isPoints) {
      const gap = Math.min(columnGap(own, box), 48);
      const quarter = (box[2] - box[0]) / 4;
      ambiguous = others(box[0] + quarter, box[1] - gap, box[2] - quarter, box[3] + gap, ([x, y]) =>
        x > box[0] + quarter && x < box[2] - quarter && Math.max(box[1] - y, y - box[3], 0) < gap,
      );
    }
    return (ambiguous ? CROWDED : 0) + early(sides[k].from);
  });
  if (close.cost < CROWDED) return close;

  // Leaders are dearer to test, so from every third spot.
  const near = ([x, y]: Point, within: number) =>
    others(x - within, y - within, x + within, y + within, ([a, b]) => Math.hypot(a - x, b - y) < within);
  const led = along
    .filter((from, k) => k % 3 === 0 && !near(from, 12))
    .flatMap((from) =>
      OFFSETS.flatMap(([dx, dy]) =>
        [28, 46].map((length): Placed => {
          const end: Point = [from[0] + dx * length * 0.7, from[1] + dy * length];
          const size = Math.hypot(end[0] - from[0], end[1] - from[1]);
          const start: Point = [from[0] + ((end[0] - from[0]) * 3) / size, from[1] + ((end[1] - from[1]) * 3) / size];
          return {
            text,
            x: end[0] + dx * 3,
            y: end[1] + (dx ? 5 : dy < 0 ? -8 : 17),
            anchor: dx > 0 ? "start" : dx < 0 ? "end" : "middle",
            leader: [start, end],
          };
        }),
      ),
    );
  const away = cheapest(led, limits, taken, obstacles, (box, k) => {
    const [start, end] = led[k].leader!;
    // The label stands clear of other curves and the leader crosses none.
    if (reaches(others, box, 6)) return BLOCKED;
    const crosses = densify([start, end]).some((p) => near(p, 4) || taken.some((other) => inside(p, other)));
    return crosses ? BLOCKED : 1 + early(start);
  });
  // Ten is one curve point under the label.
  return away.cost < 10 ? away : close;
}

const samePoints = (a: CurveSeries["points"], b: CurveSeries["points"]) =>
  a.length === b.length && a.every((p, i) => p.x === b[i].x && p.y === b[i].y);

/**
 * The names that hold still while the slider moves: those of the levels, and of
 * the rules and curves that stay put. They are chosen once, against the curves
 * of every frame. A rule or level name with no spot clear of other names is left
 * out, and a curve name with no clear spot is left to `place`.
 */
function placeFixed(plot: Plot, frames: CurveSeries[][], levels: Level[], width: number, keyed: boolean) {
  const still = frames[0].map(
    (first, i) =>
      isRule(first) &&
      frames.every((f) => f[i] && isRule(f[i]) && f[i].label === first.label && f[i].points[0].x === first.points[0].x),
  );
  const rules = frames[0].filter((_, i) => still[i]);
  const covers = frames.map((series) => coverOf(plot, series));
  const obstacles = bucket([...covers.flat(2), ...rules.flatMap((s) => upright(plot, s)), ...linesOf(plot, levels)]);
  const { limits, taken } = room(plot, width, keyed);
  const labels: Placed[] = [];
  const put = (at: Placed) => {
    labels.push(at);
    taken.push(padded(at));
  };
  const offer = (candidates: Placed[]) => {
    const best = cheapest(candidates, limits, taken, obstacles);
    if (best.cost < BLOCKED) put(best.at);
  };

  for (const s of rules) if (s.label) offer(besideRule(plot, s));
  const across = plot.right - plot.left;
  for (const level of levels) {
    if (!level.label) continue;
    const y = plot.y(level.y);
    const spots = [
      [1, "end"],
      [8 / across, "start"],
      [1 / 2, "middle"],
      [1 / 4, "start"],
      [3 / 4, "end"],
      [3 / 8, "middle"],
      [5 / 8, "middle"],
      [1 / 8, "middle"],
      [7 / 8, "middle"],
    ] as const;
    offer(
      spots.flatMap(([part, anchor]): Placed[] => {
        const x = plot.left + part * across;
        return [
          { text: level.label, x, y: y - 8, anchor },
          { text: level.label, x, y: y + 19, anchor },
        ];
      }),
    );
  }

  const data = frames[0].filter((s) => !isRule(s)).length;
  frames[0].forEach((first, i) => {
    if (frames.length < 2 || data < 2 || isRule(first) || first.mode === "points" || !first.label) return;
    const own = covers[0][i];
    if (own.length === 0 || onEarlier(frames[0], covers[0], i)) return;
    if (!frames.every((f) => f[i] && f[i].label === first.label && samePoints(f[i].points, first.points))) return;
    const others = bucket(frames.flatMap((series, f) => rivals(series, covers[f], own, i)));
    const best = nameCurve(plot, first.label, own, others, false, obstacles, limits, taken);
    if (best.cost >= CROWDED) return;
    put(best.at);
    still[i] = true;
  });
  return { labels, still };
}

/**
 * Adds the names of one frame's curves and moving rules to the fixed ones.
 * `clear` is false when some curve's name has no free spot, or two curves lie on
 * each other: then the figure carries a key instead.
 */
function place(
  plot: Plot,
  series: CurveSeries[],
  levels: Level[],
  fixed: ReturnType<typeof placeFixed>,
  width: number,
  keyed: boolean,
) {
  const dense = coverOf(plot, series);
  const rules = series.flatMap((s) => (isRule(s) ? upright(plot, s) : []));
  const obstacles = bucket([...dense.flat(), ...rules, ...linesOf(plot, levels)]);
  const { limits, taken } = room(plot, width, keyed);
  const labels = [...fixed.labels];
  taken.push(...labels.map(padded));
  let clear = true;

  const put = (at: Placed) => {
    labels.push(at);
    taken.push(padded(at));
  };

  series.forEach((s, i) => {
    if (!isRule(s) || !s.label || fixed.still[i]) return;
    const best = cheapest(besideRule(plot, s), limits, taken, obstacles);
    if (best.cost < BLOCKED) put(best.at);
  });

  const data = series.filter((s) => !isRule(s)).length;
  series.forEach((s, i) => {
    const own = dense[i];
    // One curve is named by its axis.
    if (data < 2 || isRule(s) || !s.label || own.length === 0 || fixed.still[i]) return;
    const others = rivals(series, dense, own, i);
    const best = nameCurve(plot, s.label, own, bucket(others), s.mode === "points", obstacles, limits, taken);
    if (onEarlier(series, dense, i) || best.cost >= CROWDED) clear = false;
    put(best.at);
  });

  return { labels, clear };
}

/* ------------------------------------------------------ names past the end */

/**
 * The room for names past the right end of the plot, for two or three curves
 * that part only toward that end. 0 when the figure cannot be named so.
 */
function endRoom(plot: Plot, frames: CurveSeries[][]) {
  let widest = 0;
  for (const series of frames) {
    const cover = coverOf(plot, series);
    const ends: number[] = [];
    for (const [i, s] of series.entries()) {
      if (isRule(s)) continue;
      const last = cover[i].at(-1);
      if (s.mode === "points" || !s.label || !last || last[0] < plot.right - 2 || onEarlier(series, cover, i)) return 0;
      ends.push(last[1]);
      widest = Math.max(widest, nameWidth(s.label));
    }
    ends.sort((a, b) => a - b);
    if (ends.length < 2 || ends.length > 3 || ends.some((y, i) => i > 0 && y - ends[i - 1] < 8)) return 0;
  }
  return Math.ceil(widest) + 16;
}

/* Each name beside the end of its curve, moved apart where the ends are close. */
function endNames(plot: Plot, series: CurveSeries[]): Placed[] {
  const ends = series
    .filter((s) => !isRule(s))
    .map((s) => ({ text: s.label, end: plot.y(s.points.filter((p) => Number.isFinite(p.y)).at(-1)!.y) }))
    .sort((a, b) => a.end - b.end);
  let below = -Infinity;
  const rows = ends.map(({ end }) => (below = Math.max(end, below + 22)));
  const over = Math.max(0, below - (plot.bottom - 6));
  return ends.map(({ text, end }, i) => {
    const y = rows[i] - over;
    const moved = Math.abs(y - end) > 3;
    return {
      text,
      x: plot.right + 10,
      y: y + 5,
      anchor: "start",
      leader: moved ? [[plot.right + 1, end], [plot.right + 8, y]] : undefined,
    };
  });
}

/* -------------------------------------------------------------------- key */

const SAMPLE = 26;

function keyItems(series: CurveSeries[], width: number) {
  let x = 0;
  let row = 0;
  const items = series.map((s) => {
    const size = SAMPLE + 8 + nameWidth(s.label);
    if (x > 0 && x + size > width) {
      x = 0;
      row += 1;
    }
    // The first row of the key is under the y axis name.
    const at = { x, y: row * KEY_ROW + 40 };
    x += size + 24;
    return at;
  });
  return { items, height: (row + 1) * KEY_ROW + 14 };
}

/* The line style of each series: rules and marks are not counted, references
   come last. */
function dashes(series: CurveSeries[], hidden: boolean[]) {
  const ranked = series
    .filter((s, i) => !isRule(s) && s.mode !== "points" && !hidden[i])
    .sort((a, b) => Number(a.role === "reference") - Number(b.role === "reference"));
  return series.map((s) => DASHES[Math.max(0, ranked.indexOf(s)) % DASHES.length]);
}

function Sample({ marks, x, y, dash, ring }: { marks: boolean; x: number; y: number; dash?: string; ring: boolean }) {
  if (marks) {
    return <circle cx={x + SAMPLE / 2} cy={y - 5} r={4} fill={ring ? COLOR.ground : COLOR.ink} stroke={COLOR.ink} strokeWidth={STROKE.outline} />;
  }
  return <line x1={x} y1={y - 5} x2={x + SAMPLE} y2={y - 5} stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeDasharray={dash} />;
}

/* ----------------------------------------------------------------- figure */

/* What holds still while the slider moves is worked out once per figure and
   width, not again at every step. */
const solved = new WeakMap<CurveFrame[], Map<string, unknown>>();

function once<T>(figure: CurveFrame[], key: string, work: () => T): T {
  let answers = solved.get(figure);
  if (!answers) solved.set(figure, (answers = new Map()));
  if (!answers.has(key)) answers.set(key, work());
  return answers.get(key) as T;
}

/**
 * A line plot of precomputed frames, with a slider when there is more than one.
 * It draws the points it is given and computes no physics. Lessons render
 * `<ParametricCurve>`, which rounds the samples before they reach this file.
 */
export function ParametricCurveView({
  frames,
  sliderLabel = "",
  referenceLines = [],
  xTicks,
  ariaLabel,
  xAxisLabel,
  yAxisLabel,
  caption,
  initialFrame = 0,
}: {
  frames: CurveFrame[];
  /** Required when there is more than one frame. */
  sliderLabel?: string;
  /** Where the slider starts, for a figure whose first frame shows little. */
  initialFrame?: number;
  referenceLines?: Level[];
  /** Where the x axis is numbered, when the default leaves out a value the reader needs. */
  xTicks?: number[];
  ariaLabel: string;
  /** Name of the horizontal quantity, with its unit. */
  xAxisLabel: string;
  /** Name of the vertical quantity, with its unit. */
  yAxisLabel: string;
  caption?: ReactNode;
}) {
  const sliderId = useId();
  const [chosen, setIndex] = useState(initialFrame);
  const index = Math.min(chosen, frames.length - 1);
  const frame = frames[index];
  const slider = frames.length > 1;

  // One pair of axes for every frame, so the slider moves the curve alone.
  const all = frames.flatMap((f) => f.series);
  const measured = all.filter((s) => !isRule(s));
  const data = (measured.length > 0 ? measured : all).flatMap((s) => s.points);
  const xs = data.map((p) => p.x).filter(Number.isFinite);
  const ys = [...data.map((p) => p.y), ...referenceLines.map((l) => l.y)].filter(Number.isFinite);
  const xPower = powerOfTen(xs);
  const yPower = powerOfTen(ys);
  const scaled = frames.map((f) =>
    f.series.map((s) => ({
      ...s,
      label: minus(s.label),
      points: s.points.map((p) => ({ x: p.x / xPower.factor, y: p.y / yPower.factor })),
    })),
  );
  const levels = referenceLines.map((l) => ({ label: minus(l.label), y: l.y / yPower.factor }));
  const marked = measured.some((s) => s.mode === "points");
  const xAxis = {
    name: xAxisLabel + xPower.suffix,
    ...inputAxis(xs.map((x) => x / xPower.factor), marked, xAxisLabel.includes("(degrees)")),
    ...(xTicks && { ticks: xTicks.map((x) => x / xPower.factor) }),
  };
  const yAxis = {
    name: yAxisLabel + yPower.suffix,
    ...valueAxis(ys.map((y) => y / yPower.factor), levels.map((l) => l.y)),
  };
  const current = scaled[Math.min(index, scaled.length - 1)];

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? HEIGHT.narrow : HEIGHT.wide;
    const frameAt = (top: number, right?: number) =>
      plotFrame({ width, height, x: xAxis, y: yAxis, at: [0, top], right });
    const bare = frameAt(0);
    // Decided over frames from end to end, so the plot does not jump while the
    // slider moves. Five stand for all: some figures have sixty.
    const sample = scaled.filter((_, i) => i % Math.ceil(scaled.length / 5) === 0 || i === scaled.length - 1);
    const settled = JSON.stringify([width, xAxisLabel, yAxisLabel, xTicks, referenceLines]);
    const { under, bareFixed, first, unclear, room, past } = once(frames, settled, () => {
      const under = sample.map((series) => hiddenIn(bare, series));
      const bareFixed = placeFixed(bare, scaled, levels, width, false);
      const first = place(bare, sample[0], levels, bareFixed, width, false);
      const unclear = !(first.clear && sample.slice(1).every((series) => place(bare, series, levels, bareFixed, width, false).clear));
      // Curves that part toward the right end are named past it, where there is room.
      const room = unclear && width >= NARROW ? endRoom(bare, sample) : 0;
      return { under, bareFixed, first, unclear, room, past: room > 0 && room <= width * 0.3 };
    });
    // The first frame's names on the bare plot are already placed.
    const placed = current === scaled[0] ? first : null;
    const hidden = current.map((_, i) => under.every((frame) => frame[i]));
    // Otherwise the frames that need a key carry one, over room kept on all.
    const keyed = unclear && !past && !(placed ?? place(bare, current, levels, bareFixed, width, false)).clear;
    // A key lists the curves. Markers, walls and levels keep their names on
    // their lines.
    const listed = (series: CurveSeries[]) => series.filter((s) => !isRule(s));
    const unnamed = (series: CurveSeries[]) => series.map((s) => (isRule(s) ? s : { ...s, label: "" }));
    const key = keyed ? keyItems(listed(current), width) : null;
    const keyHeight =
      unclear && !past ? Math.max(...scaled.map((series) => keyItems(listed(series), width).height)) : 0;
    const plot = frameAt(keyHeight, past ? room : undefined);
    // With every name in the drawing, the plot is the bare one.
    const fixed = unclear
      ? once(frames, `${settled} ${keyed}`, () =>
          placeFixed(plot, keyed || past ? scaled.map(unnamed) : scaled, levels, width, keyed),
        )
      : bareFixed;
    const { labels } =
      placed && !unclear ? placed : place(plot, keyed || past ? unnamed(current) : current, levels, fixed, width, keyed);
    if (past) labels.push(...endNames(plot, current));
    const dash = dashes(current, hidden);
    // Measured points are discs, then rings. Marks on a hidden curve start with
    // rings, which show on a line.
    let measuredSeries = 0;
    let hiddenSeries = 0;
    const ringOf = current.map((s, i) =>
      hidden[i] ? hiddenSeries++ % 2 === 0 : s.mode === "points" && measuredSeries++ % 2 === 1,
    );
    const cover = coverOf(plot, current);

    return {
      height: height + keyHeight,
      content: (
        <>
          {/* The y axis name stays at the top, above the key. */}
          <Axes plot={{ ...plot, at: [0, 0] }} />
          {levels.map(
            (l, i) =>
              // A level on the x axis would only break the axis into dashes.
              Math.abs(plot.y(l.y) - plot.bottom) > 0.5 && (
                <line
                  key={i}
                  x1={px(plot.left)}
                  y1={px(plot.y(l.y))}
                  x2={px(plot.right)}
                  y2={px(plot.y(l.y))}
                  stroke={COLOR.ink}
                  strokeWidth={STROKE.line}
                  strokeDasharray={LEVEL_DASH}
                />
              ),
          )}
          {current.map((s, i) => {
            if (isRule(s)) {
              const x = plot.x(s.points[0].x);
              return s.role === "apparatus" ? (
                <ApparatusRect key={i} x={px(x - WALL / 2)} y={px(plot.top)} width={WALL} height={px(plot.bottom - plot.top)} />
              ) : (
                <line key={i} x1={px(x)} y1={px(plot.top)} x2={px(x)} y2={px(plot.bottom)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              );
            }
            if (s.mode === "points") {
              return <Dots key={i} plot={plot} points={s.points.map((p) => [p.x, p.y] as const)} ring={ringOf[i]} />;
            }
            if (hidden[i]) {
              const marks = spaced(cover[i], MARK_GAP, ringOf[i] ? MARK_GAP / 2 : MARK_GAP);
              return (
                <Dots key={i} plot={plot} points={marks.map(([x, y]) => [plot.x.invert(x), plot.y.invert(y)])} ring={ringOf[i]} />
              );
            }
            let pen = "M";
            let d = "";
            for (const p of s.points) {
              if (!Number.isFinite(p.y)) {
                pen = "M";
                continue;
              }
              d += `${pen}${px(plot.x(p.x))} ${px(plot.y(p.y))}`;
              pen = "L";
            }
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={COLOR.ink}
                strokeWidth={STROKE.curve}
                strokeLinejoin="round"
                strokeDasharray={dash[i]}
              />
            );
          })}
          {labels.map(({ leader, ...label }, i) => (
            <g key={i}>
              {leader && <Leader points={leader} />}
              <Name {...label} halo="ground" />
            </g>
          ))}
          {key?.items.map(({ x, y }, k) => {
            const s = listed(current)[k];
            const i = current.indexOf(s);
            return (
              <g key={i}>
                <Sample marks={s.mode === "points" || hidden[i]} x={x} y={y} dash={dash[i]} ring={ringOf[i]} />
                <Name text={s.label} x={x + SAMPLE + 8} y={y} anchor="start" />
              </g>
            );
          })}
        </>
      ),
    };
  };

  const value = minus(frame.paramLabel);
  const ends = [frames[0], frames[frames.length - 1]].map((f) => minus(f.paramLabel));

  return (
    <Figure panel={slider} caption={caption} className="not-prose">
      {/* The extra sheet keeps a 320 px phone from shrinking the drawing, then growing. */}
      <FigureCanvas label={ariaLabel} draw={draw} smallest={280} />
      {slider && (
        <div className="mt-4 max-w-md font-sans text-t2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <label htmlFor={sliderId}>{sliderLabel}</label>
            <span className="font-semibold">{value}</span>
          </div>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={frames.length - 1}
            step={1}
            value={index}
            onChange={(event) => setIndex(Number(event.target.value))}
            aria-valuetext={value}
            style={{ "--p": `${(index / (frames.length - 1)) * 100}%` } as CSSProperties}
          />
          {/* Long frame names would not fit under the two ends of the track. */}
          {ends.every((end) => end.length <= 14) && (
            <div aria-hidden className="flex justify-between gap-2 text-t1 leading-tight text-ink-2">
              <span>{ends[0]}</span>
              <span>{ends[1]}</span>
            </div>
          )}
        </div>
      )}
    </Figure>
  );
}
