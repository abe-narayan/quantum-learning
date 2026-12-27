/**
 * Plots. A plot is a frame of two named axes plus marks drawn in data
 * coordinates. Everything here returns SVG and uses no hooks, so it works
 * inside the `draw` function of a FigureCanvas or in a server figure.
 *
 *   const plot = plotFrame({ width, height: 240,
 *     x: { name: "time, natural units", domain: [0, 10] },
 *     y: { name: "probability", domain: [0, 1] } });
 *   return <><Axes plot={plot} /><Curve plot={plot} data={(t) => Math.sin(t) ** 2} /></>;
 *
 * Paint order: reference levels and apparatus, then Area, Axes, Curve and Dots,
 * then words that any of those could run through (AreaLabel, your own labels).
 *
 * Inside a FigureCanvas, `height` and the layout may depend on `frame.narrow`
 * or on the width reaching the wide drawing (828 by default), never on the
 * width otherwise. The server draws one sheet per band, and a height that
 * differs inside a band makes the page jump on load.
 */
import type { ReactNode } from "react";
import { ApparatusRect, Ket, Label, labelWidth, StateDot, Tex, type Point } from "./marks";
import { formatTick, linearScale, niceTicks } from "./scale";
import { COLOR, HALO, LEVEL_DASH, STROKE, TEXT, TICK_LENGTH } from "./spec";

/** A numbered axis. `name` says what is measured, with its unit or "natural units". */
export type Axis = {
  /** Plain text, with Unicode for Greek and subscripts: "E₁", not "E_1". */
  name: string;
  domain: readonly [number, number];
  /** Defaults to three to five round values. */
  ticks?: readonly number[];
  /** Math.PI for ticks in multiples of π. */
  unit?: number;
  /** How a tick is written, where formatTick is not it. */
  format?: (tick: number) => string;
  /**
   * x axis only: pixels between the y axis and the first data x, where the x
   * axis line starts. For walls at the ends of the domain.
   */
  gutter?: number;
};

/** Ticks of a probability that runs from 0 to 1, written 0%, 50%, 100%. */
export const percentTick = (tick: number) => `${formatTick(tick * 100)}%`;

/** The x axis of a bar chart: named slots, no numbers. */
export type SlotAxis = { name: string; domain?: undefined };

export type Plot = {
  x: ReturnType<typeof linearScale>;
  y: ReturnType<typeof linearScale>;
  /* Edges of the data area, in pixels. */
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** The y axis stands this far left of `left`. */
  gutter: number;
  /** Room under the slot names of a narrow bar chart for a second row of them. */
  spare: number;
  /** Top left corner of the whole box, where the y axis name sits, and its width. */
  at: Point;
  width: number;
  xAxis: Axis | SlotAxis;
  yAxis: Axis;
};

/** The `right` margin that Bars needs for its average line and that line's words. */
export const AVERAGE_ROOM = 66;

/** Second series: told apart from a level line (6 4) by its longer dash. */
const SERIES_DASH = "10 5";
const DOT = 4;
const NAME_ROOM = 34;
/* Below this data width, eight three-bit strings no longer fit in one row. */
const NARROW_SLOTS = 8 * (labelWidth("000") + 8);

const px = (value: number) => Math.round(value * 100) / 100;
const clamp = (value: number, [a, b]: readonly [number, number]) =>
  Math.min(Math.max(value, Math.min(a, b)), Math.max(a, b));

const ticksOf = (axis: Axis) => axis.ticks ?? niceTicks(axis.domain[0], axis.domain[1], axis.unit);

const tickText = (axis: Axis, tick: number) => (axis.format ?? formatTick)(tick);

/* Bar values that reach below zero need a second line under the frame. */
const slotLabelDrop = (y: Axis) => (y.domain[0] < 0 ? 44 : 24);

/**
 * Lays out a plot in a box of `width` by `height` whose top left corner is
 * `at`. The margins hold the tick labels and both axis names; `right` reserves
 * room for labels beside the data.
 */
export function plotFrame({
  width,
  height,
  x,
  y,
  at = [0, 0],
  right = 14,
}: {
  width: number;
  height: number;
  x: Axis | SlotAxis;
  y: Axis;
  at?: Point;
  right?: number;
}): Plot {
  const widest = Math.max(0, ...ticksOf(y).map((t) => labelWidth(tickText(y, t))));
  const gutter = (x.domain && x.gutter) || 0;
  const left = at[0] + Math.ceil(widest) + TICK_LENGTH + 6 + gutter;
  let margin = right;
  if (x.domain) {
    // A tick label is centred on its tick, so one near the right end needs room.
    const [from, to] = x.domain;
    for (const t of ticksOf(x)) {
      const half = Math.ceil(labelWidth(tickText(x, t)) / 2) + 2;
      const past = (1 - (t - from) / (to - from)) * (at[0] + width - margin - left);
      if (margin + past < half) margin = half;
    }
  }
  const rightEdge = at[0] + width - margin;
  const top = at[1] + NAME_ROOM;
  const spare = !x.domain && rightEdge - left < NARROW_SLOTS ? 18 : 0;
  const bottom = at[1] + height - (x.domain ? 52 : slotLabelDrop(y) + 30 + spare);
  return {
    x: linearScale(x.domain ?? [0, 1], [left, rightEdge]),
    y: linearScale(y.domain, [bottom, top]),
    left,
    right: rightEdge,
    top,
    bottom,
    gutter,
    spare,
    at,
    width,
    xAxis: x,
    yAxis: y,
  };
}

/* Greek is set in the math face, because the label face has no good Greek.
   Variables are italic; π is a constant and stays upright. Raised and lowered
   digits and signs go there too: the label face has only ¹ ² ³, so a "10⁻²⁵"
   would mix two faces. */
export function greek(text: string): ReactNode {
  return text.split(/([Α-Ωα-ω]|[⁰¹²³⁴-⁹⁺⁻₀-₉]+)/).map((part, i) => {
    if (i % 2 === 0) return part;
    const letter = /^[Α-Ωα-ω]$/.test(part);
    return (
      <tspan
        key={i}
        style={{ fontFamily: "var(--serif)", fontSize: letter ? TEXT.math : TEXT.label }}
        fontStyle={letter && part >= "α" && part !== "π" ? "italic" : undefined}
      >
        {part}
      </tspan>
    );
  });
}

const line = (x1: number, y1: number, x2: number, y2: number, dash?: string) => (
  <line x1={px(x1)} y1={px(y1)} x2={px(x2)} y2={px(y2)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={dash} />
);

/**
 * Axis lines, ticks, names and, for signed data, the zero line. `xName` and
 * `yName` switch a name off in a panel that repeats its neighbour's axes, and
 * `zero` the zero line where zero marks nothing, as for an angle.
 */
export function Axes({
  plot,
  xName = true,
  yName = true,
  zero = true,
}: {
  plot: Plot;
  xName?: boolean;
  yName?: boolean;
  zero?: boolean;
}) {
  const { left, right, top, bottom, x, y, xAxis, yAxis, at } = plot;
  const [low, high] = yAxis.domain;
  const spine = left - plot.gutter;
  const nameY = xAxis.domain ? bottom + 46 : bottom + slotLabelDrop(yAxis) + 24 + plot.spare;
  return (
    <g>
      {line(spine, top, spine, bottom)}
      {ticksOf(yAxis).map((t) => (
        <g key={t}>
          {line(spine - TICK_LENGTH, y(t), spine, y(t))}
          <Label x={spine - TICK_LENGTH - 4} y={px(y(t) + 5.5)} anchor="end" muted>
            {greek(tickText(yAxis, t))}
          </Label>
        </g>
      ))}
      {xAxis.domain && (
        <>
          {line(left, bottom, right, bottom)}
          {ticksOf(xAxis).map((t) => (
            <g key={t}>
              {line(x(t), bottom, x(t), bottom + TICK_LENGTH)}
              <Label x={px(x(t))} y={bottom + 24} anchor="middle" muted>
                {greek(tickText(xAxis, t))}
              </Label>
            </g>
          ))}
        </>
      )}
      {zero && (!xAxis.domain || (low < 0 && high > 0)) && line(left, y(clamp(0, yAxis.domain)), right, y(clamp(0, yAxis.domain)))}
      {yName && (
        <Label x={at[0]} y={at[1] + 16} muted>
          {greek(yAxis.name)}
        </Label>
      )}
      {xName && (
        <Label x={px((left + right) / 2)} y={nameY} anchor="middle" muted>
          {greek(xAxis.name)}
        </Label>
      )}
    </g>
  );
}

/** A function of x, or measured or computed points in data coordinates, sorted by x. */
export type Data = ((x: number) => number) | readonly Point[];

/** The value of sampled points at x, by straight interpolation. */
function interpolate(points: readonly Point[], x: number) {
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid][0] <= x) lo = mid;
    else hi = mid;
  }
  const [x0, y0] = points[lo];
  const [x1, y1] = points[hi];
  return x1 === x0 ? y0 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

/* Pixel points of the data between two x values (by default the whole x
   domain): one per pixel for a function. */
function trace(plot: Plot, data: Data, start?: number, end?: number): Point[] {
  const domain = plot.xAxis.domain ?? [0, 1];
  const from = start ?? domain[0];
  const to = end ?? domain[1];
  const at = (x: number, y: number): Point => [px(plot.x(x)), px(plot.y(y))];
  if (typeof data === "function") {
    const n = Math.max(2, Math.ceil(Math.abs(plot.x(to) - plot.x(from))));
    return Array.from({ length: n + 1 }, (_, i) => {
      const x = from + ((to - from) * i) / n;
      return at(x, data(x));
    });
  }
  if (data.length < 2) return [];
  const a = Math.max(from, data[0][0]);
  const b = Math.min(to, data[data.length - 1][0]);
  if (!(b > a)) return [];
  const inside = data.filter(([x]) => x > a && x < b);
  return [at(a, interpolate(data, a)), ...inside.map(([x, y]) => at(x, y)), at(b, interpolate(data, b))];
}

/* A path through the points, broken where the data has no finite value. */
function pathThrough(points: readonly Point[]) {
  let pen = "M";
  let d = "";
  for (const [x, y] of points) {
    if (!Number.isFinite(y)) {
      pen = "M";
      continue;
    }
    d += `${pen}${x} ${y}`;
    pen = "L";
  }
  return d;
}

/* Clips to the data area. A nested svg does it without an id. The two spare
   pixels keep a stroke that runs along an edge at its full width. */
function Clip({ plot, children }: { plot: Plot; children: ReactNode }) {
  const x = plot.left - 2;
  const y = plot.top - 2;
  const width = plot.right - plot.left + 4;
  const height = plot.bottom - plot.top + 4;
  return (
    <svg x={x} y={y} width={width} height={height} viewBox={`${x} ${y} ${width} ${height}`} overflow="hidden">
      {children}
    </svg>
  );
}

/**
 * A curve, 2.25 ink, clipped to the frame. Give a second series `dashed`, and
 * name each at the curve: `label.at` is the data point the words sit on.
 */
export function Curve({
  plot,
  data,
  from,
  to,
  dashed = false,
  label,
}: {
  plot: Plot;
  data: Data;
  /** Ends in data x. Default to the x domain. */
  from?: number;
  to?: number;
  dashed?: boolean;
  label?: { text: string; at: Point; anchor?: "start" | "middle" | "end" };
}) {
  return (
    <g>
      <Clip plot={plot}>
        <path
          d={pathThrough(trace(plot, data, from, to))}
          fill="none"
          stroke={COLOR.ink}
          strokeWidth={STROKE.curve}
          strokeLinejoin="round"
          strokeDasharray={dashed ? SERIES_DASH : undefined}
        />
      </Clip>
      {label && (
        <Label x={px(plot.x(label.at[0]))} y={px(plot.y(label.at[1]))} anchor={label.anchor ?? "middle"} halo="ground">
          {greek(label.text)}
        </Label>
      )}
    </g>
  );
}

type Part = { plot: Plot; data: Data; from?: number; to?: number };
type Share = {
  /** The percentage of this part, for example "5.4%". */
  share: string;
  /** Words after it: "got through". */
  note?: string;
};

/* The outline of the part, without gaps, and the pixel row of zero. */
function outline({ plot, data, from, to }: Part) {
  const points = trace(plot, data, from, to).filter(([, y]) => Number.isFinite(y));
  return { points, base: px(plot.y(clamp(0, plot.yAxis.domain))) };
}

/* What an area fill looks like on its ground, as an opaque paint. 14.5 and 34
   are halfway between the light and dark alphas of --fig-fill (13, 16) and
   --fig-fill-2 (32, 36). */
const solidFill = (strong: boolean) => `color-mix(in srgb, var(--fig-ink) ${strong ? 34 : 14.5}%, ${COLOR.ground})`;

/**
 * The share of a part, written inside its area where that is tall enough, else
 * above its highest point. Draw it last, so that no line runs through it, with
 * the same `strong` as its Area.
 */
export function AreaLabel({ share, note, strong = false, ...part }: Part & Share & { strong?: boolean }) {
  const { plot } = part;
  const { points, base } = outline(part);
  if (points.length < 2) return null;
  const half = (labelWidth(note ? `${share} ${note}` : share) * 1.04) / 2;
  let peak = points[0];
  let mass = 0;
  let moment = 0;
  for (const p of points) {
    if (p[1] < peak[1]) peak = p;
    const height = Math.max(0, base - p[1]);
    mass += height;
    moment += height * p[0];
  }
  const centre = mass ? moment / mass : peak[0];
  const under = points.filter(([x]) => Math.abs(x - centre) <= half + 4);
  const fits =
    points[0][0] <= centre - half &&
    points[points.length - 1][0] >= centre + half &&
    under.every(([, y]) => base - y >= 40);
  const words = (
    <Label
      x={px(clamp(fits ? centre : peak[0], [plot.left + half + 4, plot.right - half]))}
      y={px(fits ? base - 14 : peak[1] - 10)}
      anchor="middle"
      halo={fits ? undefined : "ground"}
    >
      <tspan fontWeight={600}>{greek(share)}</tspan>
      {note && <> {greek(note)}</>}
    </Label>
  );
  if (!fits) return words;
  // Inside the fill the halo takes the fill's own colour, or it shows as a rim.
  // It is a copy underneath, as in marks.tsx.
  return (
    <>
      <g aria-hidden stroke={solidFill(strong)} strokeWidth={HALO} strokeLinejoin="round" paintOrder="stroke">
        {words}
      </g>
      {words}
    </>
  );
}

/**
 * The area between the data and zero, for probability. `strong` marks the part
 * being discussed. With `share` it writes its AreaLabel itself, which is right
 * only when nothing drawn later crosses the words; else draw AreaLabel last.
 */
export function Area({
  strong = false,
  share,
  note,
  ...part
}: Part & Partial<Share> & { strong?: boolean }) {
  const { points, base } = outline(part);
  if (points.length < 2) return null;
  const d = `${pathThrough(points)}L${points[points.length - 1][0]} ${base}H${points[0][0]}Z`;
  return (
    <g>
      <Clip plot={part.plot}>
        <path d={d} fill={strong ? COLOR.fill2 : COLOR.fill} />
      </Clip>
      {share && <AreaLabel {...part} strong={strong} share={share} note={note} />}
    </g>
  );
}

/**
 * A piecewise constant function such as a potential: `values[i]` holds from
 * `edges[i]` to `edges[i + 1]`, with vertical walls between. An infinite value
 * is a wall that leaves the frame. `apparatus` instead draws every part that is
 * not zero as a block from zero to its value (a barrier up, a well down), in the
 * instrument color with its outline. A block at an end of the x domain stays
 * open on that side.
 */
export function StepPath({
  plot,
  edges,
  values,
  apparatus = false,
}: {
  plot: Plot;
  edges: readonly number[];
  values: readonly number[];
  apparatus?: boolean;
}) {
  const x = (i: number) => px(plot.x(edges[i]));
  const y = (value: number) => px(plot.y(clamp(value, plot.yAxis.domain)));
  if (apparatus) {
    const base = y(0);
    const [from, to] = plot.xAxis.domain ?? [0, 1];
    return (
      <g>
        {values.map((v, i) => {
          if (v === 0) return null;
          const far = y(v);
          const block = { x: x(i), y: Math.min(far, base), width: px(x(i + 1) - x(i)), height: px(Math.abs(base - far)) };
          const openLeft = edges[i] <= from;
          const openRight = edges[i + 1] >= to;
          if (!openLeft && !openRight) return <ApparatusRect key={i} {...block} />;
          // A block that runs off the plot has no side there: closed, a step reads as a barrier.
          return (
            <g key={i}>
              <rect {...block} fill={COLOR.apparatus} />
              <path
                d={`M${x(i)} ${openLeft ? far : base}V${far}H${x(i + 1)}V${openRight ? far : base}`}
                fill="none"
                stroke={COLOR.edge}
                strokeWidth={STROKE.outline}
              />
            </g>
          );
        })}
      </g>
    );
  }
  let d = `M${x(0)} ${y(values[0])}`;
  values.forEach((v, i) => {
    d += Number.isFinite(v) ? `H${x(i + 1)}` : `M${x(i + 1)} ${y(v)}`;
    if (i + 1 < values.length) d += `V${y(values[i + 1])}`;
  });
  return <path d={d} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />;
}

/** A value beside a mark: a true minus sign, and never "−0.000". */
export function formatValue(value: number, digits: number) {
  const size = Math.abs(value).toFixed(digits);
  return value < 0 && Number(size) !== 0 ? `−${size}` : size;
}

/* Words centred at x with their baseline at y, on bar i. */
type Box = { i: number; x: number; y: number; w: number; text: string };

/* Words on the same line need 8 between them. */
const clash = (a: Box, b: Box) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 8 && Math.abs(a.y - b.y) < 16;

/* In order of priority: each word that clears the ones kept before it. */
const clear = (boxes: readonly Box[]) =>
  boxes.reduce<Box[]>((kept, box) => (kept.some((other) => clash(other, box)) ? kept : [...kept, box]), []);

type BarsProps = {
  plot: Plot;
  /** The bar being discussed: its bit string is bold. */
  marked?: number;
  /** The words for a value. Default: 2 decimals for an outcome, 3 for a register. */
  format?: (value: number) => string;
  /** The mean amplitude, a dashed line across the bars. plotFrame needs `right: AVERAGE_ROOM`. */
  average?: number;
} & (
  | {
      kind: "outcome";
      values: readonly [number, number];
      /** Half disc and ket under the bars. Default true. */
      keys?: boolean;
    }
  | { kind: "register"; values: readonly number[]; labels: readonly string[] }
);

/**
 * Bars from the zero line, with the value printed on each, on a slot x axis.
 * "outcome" is one qubit: the two bars are blue and red by outcome, and on a
 * signed axis a positive value shows "+". "register" is basis states of several
 * qubits: ink, with their bit strings below. Values and bit strings too wide for
 * their slots are staggered onto two lines. If that is not enough for the values,
 * one that most bars share is said once ("others 0.156") beside the odd ones,
 * else only the marked bar (or the tallest) is printed. Bit strings that two
 * lines cannot hold (16 bars on a phone) keep the first, last and marked.
 */
export function Bars(props: BarsProps) {
  const { plot, values, kind, marked, format, average } = props;
  const labels = props.kind === "register" ? props.labels : undefined;
  const keys = props.kind === "outcome" && (props.keys ?? true);
  if (plot.xAxis.domain) throw new Error("Bars needs a slot x axis: { name } with no domain.");
  if (labels && labels.length !== values.length) {
    throw new Error(`Bars: ${labels.length} labels for ${values.length} values.`);
  }
  if (average !== undefined && plot.at[0] + plot.width - plot.right < AVERAGE_ROOM) {
    throw new Error("Bars: an average line needs right: AVERAGE_ROOM in plotFrame.");
  }

  const outcome = kind === "outcome";
  const room = (plot.right - plot.left) / values.length;
  const pitch = outcome ? Math.min(150, room) : room;
  const width = Math.max(2, Math.min(outcome ? 56 : 24, pitch - 9));
  const signed = outcome && plot.yAxis.domain[0] < 0;
  const texts = values.map(
    format ??
      ((v: number) => {
        const size = formatValue(v, outcome ? 2 : 3);
        return signed && v > 0 && Number(size) !== 0 ? `+${size}` : size;
      }),
  );
  const centre = (i: number) => plot.left + pitch * (i + 0.5);
  const zero = plot.y(clamp(0, plot.yAxis.domain));
  const ends = values.map((v) => plot.y(clamp(v, plot.yAxis.domain)));
  const labelY = plot.bottom + slotLabelDrop(plot.yAxis);

  // A wide word on an end bar stays clear of the y axis and inside the frame.
  const box = (i: number, text: string, y: number, x = centre(i)): Box => {
    const w = labelWidth(text);
    return { i, w, text, y: px(y), x: px(Math.min(Math.max(x, plot.left + w / 2 + 4), plot.right - w / 2)) };
  };

  const value = (i: number, stagger = 0) =>
    box(i, texts[i], values[i] < 0 ? ends[i] + 19 + stagger : ends[i] - 8 - stagger);
  // Ink words on a neighbour's ink bar cannot be read.
  const onBar = (b: Box) =>
    ends.some(
      (end, k) =>
        k !== b.i &&
        Math.abs(b.x - centre(k)) < (b.w + width) / 2 &&
        b.y + 2 > Math.min(end, zero) &&
        b.y - 12 < Math.max(end, zero),
    );

  /* The value most bars hold, in words, and every other bar's own. Undefined
     where they cannot all be placed. */
  const summed = (common: string) => {
    const kept: Box[] = [];
    const place = (spots: Box[]) => {
      const free = spots.find((b) => !onBar(b) && !kept.some((other) => clash(other, b)));
      if (free) kept.push(free);
      return free !== undefined;
    };
    // On its own bar, else lifted over the taller neighbor that is in the way.
    const lifted = (i: number) => {
      const near = ends.slice(Math.max(0, i - 1), i + 2);
      return box(i, texts[i], values[i] < 0 ? Math.max(...near) + 19 : Math.min(...near) - 8);
    };
    const odd = [...texts.keys()].filter((i) => texts[i] !== common);
    odd.sort((a, b) => Number(b === marked) - Number(a === marked));
    const own = odd.every((i) => place([value(i), value(i, 18), lifted(i)]));
    const same = [...texts.keys()].filter((i) => texts[i] === common);
    const middle = same.reduce((sum, i) => sum + centre(i), 0) / same.length;
    const words = `${odd.length ? "others" : "all"} ${common}`;
    const said = place(
      [20, 40, 0].flatMap((lift) => [middle, ...same.map(centre)].map((x) => box(same[0], words, value(same[0], lift).y, x))),
    );
    return own && said ? kept : undefined;
  };

  // Every value on one line each side of zero, else staggered onto two.
  const fits = (set: Box[]) => clear(set).length === set.length && !set.some(onBar);
  let shown = [0, 18].map((drop) => values.map((_, i) => value(i, i % 2 ? drop : 0))).find(fits);
  if (!shown) {
    const lead = marked ?? values.reduce((best: number, v, i) => (Math.abs(v) > Math.abs(values[best]) ? i : best), 0);
    const common = texts.find((t) => texts.filter((u) => u === t).length > texts.length / 2);
    shown = (common !== undefined && summed(common)) || [value(lead)];
  }

  let names: Box[] = [];
  if (labels) {
    const widest = Math.max(...labels.map(labelWidth));
    const rows = widest <= pitch - 8 ? 1 : plot.spare && widest <= 2 * pitch - 8 ? 2 : 0;
    names = rows
      ? // Unclamped: a shifted end name would run into the next one of its row.
        labels.map((text, i) => ({ i, text, w: labelWidth(text), x: px(centre(i)), y: px(labelY + (i % rows) * 18) }))
      : clear([...new Set([marked ?? 0, 0, labels.length - 1])].map((i) => box(i, labels[i], labelY)));
  }

  return (
    <g>
      {values.map((_, i) => (
        <rect
          key={i}
          x={px(centre(i) - width / 2)}
          y={px(Math.min(ends[i], zero))}
          width={px(width)}
          height={px(Math.abs(ends[i] - zero))}
          fill={outcome ? (i === 0 ? COLOR.zero : COLOR.one) : COLOR.ink}
        />
      ))}
      {average !== undefined && (
        <g>
          {line(plot.left, plot.y(average), plot.right, plot.y(average), LEVEL_DASH)}
          {/* Inside a bar the same dashes, in phase, turn to the ground colour. */}
          {values.map((v, i) =>
            v * average > 0 && Math.abs(v) > Math.abs(average) ? (
              <line
                key={i}
                x1={px(centre(i) - width / 2)}
                x2={px(centre(i) + width / 2)}
                y1={px(plot.y(average))}
                y2={px(plot.y(average))}
                stroke={COLOR.ground}
                strokeWidth={STROKE.line}
                strokeDasharray={LEVEL_DASH}
                strokeDashoffset={px(centre(i) - width / 2 - plot.left)}
              />
            ) : null,
          )}
          <Label x={px(plot.right + 6)} y={px(plot.y(average) - 3)} muted>
            average
          </Label>
          <Label x={px(plot.right + 6)} y={px(plot.y(average) + 15)} muted>
            {formatValue(average, 3)}
          </Label>
        </g>
      )}
      {shown.map((b) => (
        <Label key={b.i} x={b.x} y={b.y} anchor="middle" halo="ground">
          {b.text}
        </Label>
      ))}
      {keys &&
        values.map((_, i) => (
          <g key={i}>
            <StateDot cx={px(centre(i) - 14)} cy={labelY - 6} r={9} outcome={i === 0 ? 0 : 1} />
            <Ket label={String(i)} x={px(centre(i))} y={labelY} />
          </g>
        ))}
      {names.map((b) => (
        <Label key={b.i} x={b.x} y={b.y} anchor="middle" muted={b.i !== marked}>
          <tspan fontWeight={b.i === marked ? 600 : undefined}>{b.text}</tspan>
        </Label>
      ))}
    </g>
  );
}

export type Level = {
  energy: number;
  /** Math, as for Tex: "n = 2", "E_1". */
  label?: string;
};

/* "n = 1" and "n = 2" at one energy become "n = 1, 2". */
function joinNames(a: string, b: string) {
  const head = a.slice(0, a.indexOf("=") + 1);
  return `${a}, ${head && b.startsWith(head) ? b.slice(head.length).trim() : b}`;
}

/**
 * Energies as level lines from `from` to `to` in data x. Each is named just past
 * its right end, or above that end where the box has no room (give plotFrame a
 * `right` to keep names outside). Equal energies share a line and a name. A name
 * within 20 px of the one below it is left out.
 */
export function EnergyLevels({
  plot,
  levels,
  from,
  to,
}: {
  plot: Plot;
  levels: readonly Level[];
  from: number;
  to: number;
}) {
  const [low, high] = plot.yAxis.domain;
  const same = 1e-9 * Math.abs(high - low);
  const merged: Level[] = [];
  for (const level of [...levels].sort((a, b) => a.energy - b.energy)) {
    const last = merged[merged.length - 1];
    if (!last || level.energy - last.energy > same) merged.push({ ...level });
    else if (level.label) last.label = last.label ? joinNames(last.label, level.label) : level.label;
  }

  const end = plot.x(to);
  let named = Infinity;
  const names: { x: number; y: number; past: boolean; text: string }[] = [];
  for (const { energy, label } of merged) {
    const y = plot.y(energy);
    if (!label || Math.abs(named - y) < 20) continue;
    named = y;
    const width = (labelWidth(label.replace(/[_^{}]/g, "")) * TEXT.math) / TEXT.label;
    const past = end + 10 + width <= plot.at[0] + plot.width;
    names.push({ x: px(past ? end + 10 : end - 4), y: px(past ? y + 6 : y - 6), past, text: label });
  }

  return (
    <g>
      {merged.map(({ energy }, i) => (
        <g key={i}>{line(plot.x(from), plot.y(energy), end, plot.y(energy), LEVEL_DASH)}</g>
      ))}
      {names.map(({ x, y, past, text }, i) => (
        <Tex key={i} x={x} y={y} anchor={past ? "start" : "end"} halo="ground">
          {text}
        </Tex>
      ))}
    </g>
  );
}

/** Measured or sampled points. Discs for one series, rings for a second. */
export function Dots({ plot, points, ring = false }: { plot: Plot; points: readonly Point[]; ring?: boolean }) {
  return (
    <g fill={ring ? COLOR.ground : COLOR.ink} stroke={COLOR.ink} strokeWidth={STROKE.outline}>
      {points.map(([x, y], i) => (
        <circle key={i} cx={px(plot.x(x))} cy={px(plot.y(y))} r={DOT} />
      ))}
    </g>
  );
}

/**
 * The lines where a sampled surface crosses `level`, by marching squares.
 * `grid[j][i]` is the value at column i, row j, and the returned points are in
 * those index units. A closed line repeats its first point at the end.
 */
export function contourLines(grid: readonly (readonly number[])[], value: number): Point[][] {
  // Raised by a hair, so a surface that sits exactly on a round level over a
  // whole line or edge does not turn rounding noise into a zigzag.
  const level = value + 1e-9 * Math.max(1, Math.abs(value));
  const rows = grid.length;
  const columns = grid[0].length;
  // One id per grid edge, so segments join exactly: even along x, odd along y.
  const points = new Map<number, Point>();
  const links = new Map<number, number[]>();

  const crossing = (i: number, j: number, alongY: boolean) => {
    const id = 2 * (j * columns + i) + (alongY ? 1 : 0);
    if (!points.has(id)) {
      const a = grid[j][i];
      const b = alongY ? grid[j + 1][i] : grid[j][i + 1];
      const t = (level - a) / (b - a);
      points.set(id, alongY ? [i, j + t] : [i + t, j]);
    }
    return id;
  };
  const join = (a: number, b: number) => {
    links.set(a, [...(links.get(a) ?? []), b]);
    links.set(b, [...(links.get(b) ?? []), a]);
  };

  for (let j = 0; j + 1 < rows; j += 1) {
    for (let i = 0; i + 1 < columns; i += 1) {
      // Corners counterclockwise from (i, j), and the edge leaving each.
      const corners = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
      const above = corners.map((v) => v >= level);
      const cut = [0, 1, 2, 3].filter((k) => above[k] !== above[(k + 1) % 4]);
      if (cut.length === 0) continue;
      const edge = (k: number) =>
        k === 0 ? crossing(i, j, false) : k === 1 ? crossing(i + 1, j, true) : k === 2 ? crossing(i, j + 1, false) : crossing(i, j, true);
      if (cut.length === 2) {
        join(edge(cut[0]), edge(cut[1]));
        continue;
      }
      // A saddle: the value in the middle says which corners are connected.
      const middle = (corners[0] + corners[1] + corners[2] + corners[3]) / 4 >= level;
      if (middle === above[0]) {
        join(edge(0), edge(1));
        join(edge(2), edge(3));
      } else {
        join(edge(3), edge(0));
        join(edge(1), edge(2));
      }
    }
  }

  const lines: Point[][] = [];
  const used = new Set<number>();
  const walk = (start: number) => {
    const path = [start];
    used.add(start);
    let at = start;
    for (;;) {
      const next = links.get(at)!.find((id) => !used.has(id));
      if (next === undefined) break;
      used.add(next);
      path.push(next);
      at = next;
    }
    if (path.length > 2 && links.get(at)!.includes(start)) path.push(start);
    lines.push(path.map((id) => points.get(id)!));
  };
  // Open lines from their ends first, then what is left is closed.
  for (const [id, to] of links) if (to.length === 1 && !used.has(id)) walk(id);
  for (const id of links.keys()) if (!used.has(id)) walk(id);
  return lines;
}

/* Grid spacing of a contour plot, in pixels. */
const CELL = 4;

/**
 * A landscape over two variables: ink contour lines with their values on them,
 * no color fill. Draw `Axes` as well, and mark the point of interest with
 * `Dots`. No value is set on the pixel boxes of `keepClear`, where the caller
 * draws its own marks and words.
 */
export function Contours({
  plot,
  value,
  levels,
  format = formatTick,
  keepClear = [],
}: {
  plot: Plot;
  value: (x: number, y: number) => number;
  levels: readonly number[];
  format?: (level: number) => string;
  keepClear?: readonly { x: number; y: number; width: number; height: number }[];
}) {
  const width = plot.right - plot.left;
  const height = plot.bottom - plot.top;
  const nx = Math.ceil(width / CELL);
  const ny = Math.ceil(height / CELL);
  const [x0, x1] = plot.xAxis.domain ?? [0, 1];
  const [y0, y1] = plot.yAxis.domain;
  const grid = Array.from({ length: ny + 1 }, (_, j) =>
    Array.from({ length: nx + 1 }, (_, i) => value(x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny)),
  );

  const placed: Point[] = [];
  const drawn = levels.map((level) => {
    const lines = contourLines(grid, level).map((l) =>
      l.map(([i, j]): Point => [px(plot.left + (i * width) / nx), px(plot.bottom - (j * height) / ny)]),
    );
    const names: Point[] = [];
    const half = (labelWidth(format(level)) + 6) / 2;
    const taken = (x: number, y: number) =>
      keepClear.some((b) => x + half > b.x && x - half < b.x + b.width && y + 9 > b.y && y - 9 < b.y + b.height);
    for (const l of lines) {
      // Each long enough line is named once, as far from other names as it can be.
      let best: Point | undefined;
      let room = 48;
      for (const p of l) {
        const [x, y] = p;
        if (x < plot.left + 24 || x > plot.right - 24 || y < plot.top + 14 || y > plot.bottom - 14) continue;
        if (taken(x, y)) continue;
        const nearest = Math.min(120, ...placed.map(([a, b]) => Math.hypot(a - x, b - y)));
        if (nearest > room) {
          room = nearest;
          best = p;
        }
      }
      if (best && l.length * CELL > 60) {
        placed.push(best);
        names.push(best);
      }
    }
    return { level, lines, names };
  });

  return (
    <g>
      {drawn.map(({ level, lines }) => (
        <path key={level} d={lines.map(pathThrough).join("")} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      ))}
      {/* Names last, on a gap in their line. A halo alone leaves the line showing
          around a decimal point, where it reads as a colon. */}
      {drawn.map(({ level, names }) =>
        names.map(([x, y]) => {
          const text = format(level);
          const gap = labelWidth(text) + 6;
          return (
            <g key={`${level}:${x}:${y}`}>
              <rect x={px(x - gap / 2)} y={px(y - 9)} width={px(gap)} height={18} fill={COLOR.ground} />
              <Label x={x} y={px(y + 5.5)} anchor="middle">
                {text}
              </Label>
            </g>
          );
        }),
      )}
    </g>
  );
}
