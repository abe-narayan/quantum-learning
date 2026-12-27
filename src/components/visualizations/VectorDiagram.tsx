"use client";

import { Handle } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { arrowHeadPoints, Label, labelWidth, Tex, type Point } from "@/components/figure/marks";
import { formatTick } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH, type Ground } from "@/components/figure/spec";
import { parseTex } from "@/components/figure/tex";

export type PlaneVector = {
  /** Math for the kit's `Tex`, in Unicode as lesson strings are: "|ψ⟩", "He₁". Empty for none. */
  label: string;
  x: number;
  y: number;
  /** Tail point; defaults to the origin. */
  from?: { x: number; y: number };
  /**
   * "main" (default) is the vector under discussion, "part" one piece of a sum
   * or a second set of directions, "reference" what is held fixed, and "drop" a
   * perpendicular construction line with no head.
   */
  role?: "main" | "part" | "reference" | "drop";
  /** Print its length under the drawing. */
  length?: boolean;
  /** Mark the angle from the positive horizontal axis to this vector, with this name. */
  arc?: string;
};

export type Axes = {
  x: string;
  y: string;
  /**
   * The quantity these are components of: with "S", the axis "z/ħ" reads S_z/ħ.
   * Unicode has no lowered z, and a lesson string cannot carry a "_".
   */
  of?: string;
};

export type PlaneOptions = {
  axes: Axes;
  unitCircle?: boolean;
  /** Label pairs that meet at a right angle at the origin. */
  perpendicular?: readonly (readonly [string, string])[];
  /**
   * Name of the cross product of the first two vectors, which must have a
   * positive z part: it is drawn coming out of the page, over their shaded
   * parallelogram, with its size underneath.
   */
  outOfPage?: string;
};

export type Turn = {
  /** Label of the vector that carries the handle. */
  of: string;
  /** Names the drawing, where two have the same handle. */
  panel?: string;
  index: number;
  count: number;
  /** The current position in words. */
  text: string;
  /** The reader dragged towards this angle, counterclockwise from the right. */
  onAngle: (angle: number) => void;
  onIndex: (index: number) => void;
};

const ORIGIN = { x: 0, y: 0 };
const px = (value: number) => Math.round(value * 100) / 100;

export const directionOf = (v: PlaneVector) => Math.atan2(v.y - (v.from ?? ORIGIN).y, v.x - (v.from ?? ORIGIN).x);

/** The frame in which the vector `label` points closest to `angle`. */
export function nearestFrame(frames: readonly { vectors: PlaneVector[] }[], label: string, angle: number) {
  let best = 0;
  let least = Infinity;
  frames.forEach((frame, i) => {
    const v = frame.vectors.find((w) => w.label === label);
    if (!v) return;
    const off = Math.abs(Math.atan2(Math.sin(directionOf(v) - angle), Math.cos(directionOf(v) - angle)));
    if (off < least) {
      least = off;
      best = i;
    }
  });
  return best;
}

/** The knob that turns a vector about (cx, cy), stepping through the frames. */
export function TurnHandle({ x, y, cx, cy, turn, around }: { x: number; y: number; cx: number; cy: number; turn: Turn; around?: boolean }) {
  const angle = Math.atan2(cy - y, x - cx);
  const along: Point = [Math.sin(angle), Math.cos(angle)];
  return (
    <Handle
      x={x}
      y={y}
      around={around}
      directions={[along, [-along[0], -along[1]]]}
      label={`Direction of ${turn.of}${turn.panel ? `, ${turn.panel}` : ""}`}
      min={0}
      max={turn.count - 1}
      now={turn.index}
      text={turn.text}
      onDrag={([mx, my]) => turn.onAngle(Math.atan2(cy - my, mx - cx))}
      onKey={(key) => {
        const next = {
          ArrowUp: turn.index + 1,
          ArrowRight: turn.index + 1,
          ArrowDown: turn.index - 1,
          ArrowLeft: turn.index - 1,
          Home: 0,
          End: turn.count - 1,
        }[key];
        if (next === undefined) return false;
        turn.onIndex(Math.min(turn.count - 1, Math.max(0, next)));
        return true;
      }}
    />
  );
}

export type Bounds = { minX: number; maxX: number; minY: number; maxY: number };

/** The data box holding the origin and every tail and tip. */
export function boundsOf(vectors: readonly PlaneVector[], unitCircle = false): Bounds {
  const points = vectors.flatMap((v) => [v.from ?? ORIGIN, v]);
  const reach = unitCircle ? 1 : 0;
  return {
    minX: Math.min(-reach, ...points.map((p) => p.x)),
    maxX: Math.max(reach, ...points.map((p) => p.x)),
    minY: Math.min(-reach, ...points.map((p) => p.y)),
    maxY: Math.max(reach, ...points.map((p) => p.y)),
  };
}

/* Width of a label in STIX 18, close enough to keep two apart. */
function texWidth(source: string) {
  let ems = 0;
  for (const run of parseTex(source)) {
    for (const c of run.text) {
      ems += (/[ |⟨⟩()′.,]/.test(c) ? 0.3 : /[=+−‖]/.test(c) ? 0.6 : /[mwMWψφ]/.test(c) ? 0.68 : 0.5) * run.scale;
    }
  }
  return ems * 18;
}

type Box = { x: number; y: number; w: number; h: number };
type Segment = readonly [Point, Point, number];
/* A drawn arrow, as far as naming it goes. */
type Stroke = { tail: Point; tip: Point };
type Scene = {
  size: { width: number; height: number };
  /** Taken: other labels, ticks, arrowheads, the handle. */
  boxes: Box[];
  /** Lines a label should not sit on, with what it costs to. */
  lines: Segment[];
  circle?: { x: number; y: number; r: number };
};

const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

const centred = (x: number, y: number, w: number, h: number): Box => ({ x: x - w / 2, y: y - h / 2, w, h });

function crosses([[x1, y1], [x2, y2]]: Segment, box: Box) {
  let lo = 0;
  let hi = 1;
  for (const [p, q] of [
    [x1 - x2, x1 - box.x],
    [x2 - x1, box.x + box.w - x1],
    [y1 - y2, y1 - box.y],
    [y2 - y1, box.y + box.h - y1],
  ]) {
    if (p === 0) {
      if (q < 0) return false;
    } else if (p < 0) lo = Math.max(lo, q / p);
    else hi = Math.min(hi, q / p);
  }
  return lo < hi;
}

const toBox = ([x, y]: Point, box: Box) =>
  Math.hypot(Math.max(box.x - x, 0, x - box.x - box.w), Math.max(box.y - y, 0, y - box.y - box.h));

/* How far a box is from an arrow; 0 where they touch. */
function gapTo(box: Box, { tail, tip }: Stroke) {
  if (crosses([tail, tip, 0], box)) return 0;
  const dx = tip[0] - tail[0];
  const dy = tip[1] - tail[1];
  const long = dx * dx + dy * dy || 1;
  const corners = [0, 1, 2, 3].map((i) => {
    const x = box.x + (i % 2) * box.w;
    const y = box.y + (i > 1 ? box.h : 0);
    const t = Math.min(1, Math.max(0, ((x - tail[0]) * dx + (y - tail[1]) * dy) / long));
    return Math.hypot(x - tail[0] - t * dx, y - tail[1] - t * dy);
  });
  return Math.min(...corners, toBox(tail, box), toBox(tip, box));
}

/* Whether `other` runs along `own`, the same way, so that no spot beside one is away from the other. */
function alongside(own: Stroke, other: Stroke) {
  const dx = own.tip[0] - own.tail[0];
  const dy = own.tip[1] - own.tail[1];
  const long = Math.hypot(dx, dy);
  const off = ([x, y]: Point) => Math.abs((x - own.tail[0]) * dy - (y - own.tail[1]) * dx) / long;
  const same = (other.tip[0] - other.tail[0]) * dx + (other.tip[1] - other.tail[1]) * dy > 0;
  return same && off(other.tail) < 3 && off(other.tip) < 3;
}

/* What it costs to put a box here, whatever it names. */
function clutter(box: Box, { size, boxes, lines, circle }: Scene, ring = 45) {
  // Kept inside the drawing; moving it there counts against the spot.
  const x = Math.min(Math.max(box.x, 2), size.width - box.w - 2);
  const y = Math.min(Math.max(box.y, 2), size.height - box.h - 2);
  let cost = (Math.abs(x - box.x) + Math.abs(y - box.y)) * 4;
  box.x = x;
  box.y = y;
  for (const other of boxes) {
    const shared = overlap(box, other);
    if (shared > 0) cost += 60 + shared;
  }
  for (const line of lines) if (crosses(line, box)) cost += line[2];
  if (circle) {
    const far = Math.hypot(
      Math.max(circle.x - box.x, box.x + box.w - circle.x),
      Math.max(circle.y - box.y, box.y + box.h - circle.y),
    );
    if (toBox([circle.x, circle.y], box) < circle.r + 2 && far > circle.r - 2) cost += ring;
  }
  return cost;
}

function cheapest(spots: readonly (readonly [Box, number])[], cost: (box: Box) => number) {
  let best = spots[0][0];
  let least = Infinity;
  for (const [box, preference] of spots) {
    const total = preference + cost(box);
    if (total < least) {
      least = total;
      best = box;
    }
  }
  return best;
}

const TURNS = [0, 35, -35, 65, -65, 95, -95, 135, -135, 180].map((d) => (d * Math.PI) / 180);

/*
 * A spot for the label of an arrow, of width `w`: past its tip or beside its
 * shaft, clear of the other labels and lines, and nearer to its own arrow than
 * to any of `rivals`, or it would name the wrong one. `aside` prefers the shaft,
 * for an arrow whose tip is taken.
 */
function place(own: Stroke, rivals: readonly Stroke[], w: number, aside: boolean, scene: Scene, names: readonly Box[] = []) {
  const h = 20;
  const { tail, tip } = own;
  const heading = Math.atan2(tip[1] - tail[1], tip[0] - tail[0]);
  const spots: [Box, number][] = [];
  for (const gap of [7, 18, 32]) {
    TURNS.forEach((turn, i) => {
      const x = tip[0] + Math.cos(heading + turn) * (gap + w / 2);
      const y = tip[1] + Math.sin(heading + turn) * (gap + h / 2);
      spots.push([centred(x, y, w, h), (aside ? 24 : 0) + i * 1.5 + gap * 0.4]);
    });
  }
  for (const gap of [5, 12, 22]) {
    for (const t of [0.5, 0.65, 0.35, 0.8, 0.2]) {
      for (const side of [-1, 1]) {
        const nx = -Math.sin(heading) * side;
        const ny = Math.cos(heading) * side;
        // The near edge of the box, not its centre, is `gap` from the shaft.
        const out = gap + (Math.abs(nx) * w + Math.abs(ny) * h) / 2;
        const x = tail[0] + (tip[0] - tail[0]) * t + nx * out;
        const y = tail[1] + (tip[1] - tail[1]) * t + ny * out;
        spots.push([centred(x, y, w, h), (aside ? 0 : 10) + Math.abs(t - 0.5) * 12 + gap * 0.4]);
      }
    }
  }

  return cheapest(spots, (box) => {
    let cost = clutter(box, scene);
    // Two names need 8 between them, or they read as one.
    const roomy = { x: box.x - 8, y: box.y - 6, w: box.w + 16, h: box.h + 12 };
    for (const name of names) if (overlap(roomy, name) > 0) cost += 30;
    const mine = gapTo(box, own);
    cost += mine * 3;
    const centre: Point = [box.x + w / 2, box.y + h / 2];
    const from = (p: Point) => Math.hypot(centre[0] - p[0], centre[1] - p[1]);
    for (const rival of rivals) {
      if (alongside(own, rival)) {
        // On one line only the heads tell them apart.
        if (from(rival.tip) + 1 < from(own.tip)) cost += 80;
      } else {
        const theirs = gapTo(box, rival);
        if (theirs < mine + 3) cost += 150 + (mine + 3 - theirs) * 6;
      }
    }
    return cost;
  });
}

/* A spot for the name of an angle: inside it where there is room, else just past it. */
function placeArc(origin: Point, angle: number, r: number, w: number, scene: Scene) {
  const h = 20;
  const spots: [Box, number][] = [];
  const inside = [0.5, 0.6, 0.4, 0.7, 0.3, 0.8, 0.2].map((share) => [share * angle, 0]);
  const past = [0.15, 0.3, 0.5].map((beyond) => [angle + beyond, 70]);
  for (const gap of [5, 18, 34, 52]) {
    for (const [towards, penalty] of [...inside, ...past]) {
      const ux = Math.cos(towards);
      const uy = -Math.sin(towards);
      const out = r + gap + (Math.abs(ux) * w + Math.abs(uy) * h) / 2;
      const box = centred(origin[0] + ux * out, origin[1] + uy * out, w, h);
      spots.push([box, penalty + Math.abs(towards - angle / 2) * 20 + gap * 0.6]);
    }
  }
  // A dashed circle through an angle's name costs less than the name outside its angle.
  return cheapest(spots, (box) => clutter(box, scene, 10));
}

/* The square in the corner at `at`, if the arms towards a and b are at right angles. */
function cornerSquare(at: Point, a: Point, b: Point): { d: string; box: Box } | null {
  const la = Math.hypot(a[0] - at[0], a[1] - at[1]);
  const lb = Math.hypot(b[0] - at[0], b[1] - at[1]);
  if (la < 14 || lb < 14) return null;
  const u = [(a[0] - at[0]) / la, (a[1] - at[1]) / la];
  const v = [(b[0] - at[0]) / lb, (b[1] - at[1]) / lb];
  if (Math.abs(u[0] * v[0] + u[1] * v[1]) > 0.02) return null;
  const s = 10;
  return {
    d: `M${px(at[0] + u[0] * s)} ${px(at[1] + u[1] * s)}l${px(v[0] * s)} ${px(v[1] * s)}l${px(-u[0] * s)} ${px(-u[1] * s)}`,
    box: { x: at[0] + ((u[0] + v[0]) * s) / 2 - 7, y: at[1] + ((u[1] + v[1]) * s) / 2 - 7, w: 14, h: 14 },
  };
}

const ketColor = (label: string) => (label === "|0⟩" ? COLOR.zero : label === "|1⟩" ? COLOR.one : undefined);

const RANK = { drop: 0, reference: 1, part: 2, main: 3 };

/** One set of axes with its vectors, drawn at true size. */
export function PlaneCanvas({
  vectors,
  ariaLabel,
  axes,
  unitCircle,
  perpendicular = [],
  outOfPage,
  bounds: fixed,
  widths = [350, 480],
  ground = "page",
  turn,
}: PlaneOptions & {
  vectors: PlaneVector[];
  ariaLabel: string;
  bounds?: Bounds;
  widths?: readonly [number, number];
  ground?: Ground;
  turn?: Turn;
}) {
  const [a, b] = vectors;
  const [xAxis, yAxis] = [axes.x, axes.y].map((name) => (axes.of ? `${axes.of}_${name}` : name));
  const sum = outOfPage ? { label: "", x: a.x + b.x, y: a.y + b.y } : null;
  const bounds = fixed ?? boundsOf(sum ? [...vectors, sum] : vectors, unitCircle);
  const area = sum ? formatTick(Number((a.x * b.y - a.y * b.x).toFixed(3))) : "";
  const lengths = vectors
    .filter((v) => v.length)
    .map((v) => {
      const tail = v.from ?? ORIGIN;
      const name = v.label.split(" = ")[0].replace(/^\|([^|⟨⟩]+)⟩$/, "$1");
      return { name, value: Math.hypot(v.x - tail.x, v.y - tail.y).toFixed(2) };
    });
  // The drawing is one image to a screen reader, so its name carries the lengths.
  const spoken = turn
    ? ariaLabel
    : [ariaLabel.replace(/\.$/, ""), ...lengths.map(({ name, value }) => `Length of ${name}: ${value}`)].join(". ");

  const draw = ({ width }: Frame) => {
    const spanX = Math.max(bounds.maxX - bounds.minX, 1);
    const spanY = Math.max(bounds.maxY - bounds.minY, 1);
    const left = 46;
    // Room for the knob beside the axis name, and above the vertical axis.
    const right = turn ? Math.max(46, texWidth(xAxis) + 24) : 46;
    const padY = turn ? 40 : 34;
    const scale = Math.min((width - left - right) / spanX, ((width < 400 ? 340 : 400) - 2 * padY) / spanY);
    const height = Math.round(spanY * scale + 2 * padY);
    const ox = px(left + (width - left - right) / 2 - ((bounds.minX + bounds.maxX) / 2) * scale);
    const oy = px(padY + bounds.maxY * scale);
    const at = (p: { x: number; y: number }): Point => [px(ox + p.x * scale), px(oy - p.y * scale)];
    const origin = at(ORIGIN);

    const scene: Scene = {
      size: { width, height },
      boxes: [],
      lines: [
        // The horizontal axis strikes a name through; the vertical one cuts one letter.
        [[0, oy], [width, oy], 40],
        [[ox, 0], [ox, height], 14],
      ],
      circle: unitCircle ? { x: ox, y: oy, r: scale } : undefined,
    };
    const { boxes, lines } = scene;

    const shafts = vectors
      .map((v) => {
        const role = v.role ?? "main";
        const tail = at(v.from ?? ORIGIN);
        const tip = at(v);
        const head = role === "drop" ? null : arrowHeadPoints(tail, tip);
        const long = Math.hypot(tip[0] - tail[0], tip[1] - tail[1]);
        return { v, role, tail, tip, long, head: long > 3 ? head : null, color: ketColor(v.label) };
      })
      .sort((a, b) => RANK[a.role] - RANK[b.role]);
    const heads = shafts.flatMap((s) =>
      s.head ? [centred((s.tip[0] + s.head.base[0]) / 2, (s.tip[1] + s.head.base[1]) / 2, 12, 12)] : [],
    );
    boxes.push(...heads);
    for (const s of shafts) lines.push([s.tail, s.tip, s.role === "drop" ? 60 : 200]);

    /* The knob with its two heads, as TurnHandle draws them. */
    const turned = turn && shafts.find((s) => s.v.label === turn.of);
    const knob: Box[] = [];
    if (turned) {
      const [x, y] = turned.tip;
      const angle = Math.atan2(turned.tail[1] - y, x - turned.tail[0]);
      knob.push(centred(x, y, 32, 32));
      for (const side of [-21, 21]) knob.push(centred(x + side * Math.sin(angle), y + side * Math.cos(angle), 14, 14));
      boxes.push(...knob);
    }
    const hidden = (box: Box) => knob.some((k) => overlap(k, box) > 0);
    const taken = (box: Box) => hidden(box) || shafts.some((s) => s.role !== "drop" && crosses([s.tail, s.tip, 0], box));
    const struck = (box: Box) => hidden(box) || heads.some((h) => overlap(h, box) > 0);
    /* A label that is not placed by search keeps the others this far off. */
    const hold = (box: Box) => boxes.push({ x: box.x - 4, y: box.y - 2, w: box.w + 8, h: box.h + 4 });

    const reach = Math.max(spanX, spanY);
    const step = reach <= 1.6 ? 0.5 : reach <= 5 ? 1 : reach <= 12 ? 2 : 5;
    const ticks = (min: number, max: number) => {
      const out: number[] = [];
      for (let k = Math.ceil(min / step - 1e-9); k <= max / step + 1e-9; k += 1) if (k !== 0) out.push(k * step);
      return out;
    };
    /* The unit circle crosses the axes at ±1, so those numbers step out of it. */
    const onCircle = (t: number) => unitCircle && Math.abs(t) === 1;
    const xTicks = ticks(bounds.minX, bounds.maxX).map((t) => {
      const x = px(ox + t * scale + (onCircle(t) ? 4 * t : 0));
      const anchor = onCircle(t) ? (t > 0 ? ("start" as const) : ("end" as const)) : ("middle" as const);
      const w = labelWidth(formatTick(t));
      const start = x - (anchor === "start" ? 0 : anchor === "end" ? w : w / 2);
      // Under the knob or an arrowhead the number steps down, or goes; its tick mark stays.
      const dy = [22, 36].find((d) => !struck({ x: start, y: oy + d - 13, w, h: 15 }));
      if (dy) hold({ x: start, y: oy + dy - 13, w, h: 15 });
      return { t, at: px(ox + t * scale), x, anchor, dy };
    });
    const yTicks = ticks(bounds.minY, bounds.maxY).map((t) => {
      const y = px(oy - t * scale + (onCircle(t) ? (t > 0 ? -5 : 18) : 5.5));
      const w = labelWidth(formatTick(t));
      const box = { x: ox - 10 - w, y: y - 13, w, h: 15 };
      const show = !struck(box);
      if (show) hold(box);
      return { t, at: px(oy - t * scale), y, show };
    });

    // An axis name changes sides when an arrow or the knob is where it sits.
    const xWidth = texWidth(xAxis);
    const above = { x: width - 2 - xWidth, y: oy - 28, w: xWidth, h: 20 };
    const below = { ...above, y: oy + 8 };
    const xName = taken(above) && !taken(below) ? below : above;
    const yWidth = texWidth(yAxis);
    const rightOf = { x: ox + 10, y: 2, w: yWidth, h: 20 };
    const leftOf = { ...rightOf, x: ox - 10 - yWidth };
    const yName = taken(rightOf) && !taken(leftOf) ? leftOf : rightOf;
    hold(xName);
    hold(yName);

    if (sum) {
      boxes.push(centred(ox, oy, 18, 18));
      lines.push([at(a), at(sum), 30], [at(b), at(sum), 30]);
    }

    const corners = [
      ...shafts.map((s) => {
        // A foot on the line from the origin, or a tail on the vector it leaves.
        if (s.role === "drop") return cornerSquare(s.tip, s.tail, origin);
        return s.v.from && (s.v.from.x || s.v.from.y) ? cornerSquare(s.tail, s.tip, origin) : null;
      }),
      ...perpendicular.map(([first, second]) => {
        const u = shafts.find((s) => s.v.label === first);
        const v = shafts.find((s) => s.v.label === second);
        return u && v ? cornerSquare(origin, u.tip, v.tip) : null;
      }),
    ].filter((c) => c !== null);
    for (const corner of corners) boxes.push(corner.box);

    let outer = 0;
    let before = 0;
    const arcs = shafts
      .filter((s) => s.v.arc)
      .map((s) => {
        const angle = (directionOf(s.v) + 2 * Math.PI) % (2 * Math.PI);
        // A narrow angle goes further out, where its name fits between the arms;
        // a second arc goes outside the first if it is the wider angle.
        const r = !outer ? (angle < 0.45 ? 72 : 30) : angle > before ? outer + 18 : Math.max(24, outer - 24);
        if (angle < 0.03 || angle > 2 * Math.PI - 0.03 || s.long < r + 6) return null;
        outer = r;
        before = angle;
        const steps = Math.ceil(angle * 4);
        const on = (i: number): Point => [
          px(ox + r * Math.cos((angle * i) / steps)),
          px(oy - r * Math.sin((angle * i) / steps)),
        ];
        for (let i = 0; i < steps; i++) lines.push([on(i), on(i + 1), 30]);
        return {
          d: `M${ox + r} ${oy}A${r} ${r} 0 ${angle > Math.PI ? 1 : 0} 0 ${on(steps)}`,
          text: s.v.arc!,
          angle,
          r,
        };
      })
      .filter((arc) => arc !== null)
      // Named after every arc is drawn, so that no name lies on another's arc.
      .map((arc) => {
        const box = placeArc(origin, arc.angle, arc.r, texWidth(arc.text) + 8, scene);
        hold(box);
        return { ...arc, x: px(box.x + box.w / 2), y: px(box.y + 16) };
      });

    // An arrow too short to have a head has nothing to name. The handled one is
    // placed first, and each label then again with all the others in place.
    const named = shafts
      .filter((s) => s.v.label && s.long > 6)
      .reverse()
      .sort((a, b) => Number(b === turned) - Number(a === turned));
    const rivals = shafts.filter((s) => s.role !== "drop" && s.long > 6);
    const spots = new Map<(typeof named)[number], Box>();
    const settle = (s: (typeof named)[number]) => {
      const old = spots.get(s);
      if (old) boxes.splice(boxes.indexOf(old), 1);
      // Beside its shaft when a knob or the next arrow has its tip, when it
      // starts away from the origin, or when it is short.
      const aside =
        s === turned ||
        s.long < 60 ||
        Boolean(s.v.from && (s.v.from.x || s.v.from.y)) ||
        rivals.some((o) => o !== s && o.tail[0] === s.tip[0] && o.tail[1] === s.tip[1]);
      // Unicode has no raised ⊥, and lesson strings cannot carry a "^".
      const w = texWidth(s.v.label.replace("⊥", "^⊥")) + 8;
      const others = [...spots].filter(([o]) => o !== s).map(([, taken]) => taken);
      const box = place(s, rivals.filter((o) => o !== s), w, aside, scene, others);
      spots.set(s, box);
      boxes.push(box);
    };
    named.forEach(settle);
    named.forEach(settle);
    const labels = named.map((s) => {
      const box = spots.get(s)!;
      return { text: s.v.label.replace("⊥", "^⊥"), color: s.color, x: px(box.x + box.w / 2), y: px(box.y + 16) };
    });
    if (sum) {
      const w = texWidth(outOfPage!);
      const box = place({ tail: at({ x: sum.x / 4, y: sum.y / 4 }), tip: origin }, [], w, false, scene);
      labels.push({ text: outOfPage!, color: undefined, x: px(box.x + w / 2), y: px(box.y + 16) });
    }

    /* The lines under the drawing: lengths and the cross product. */
    const notes = lengths.map(({ name, value }) => `‖${name}‖ = ${value}`);
    if (sum) notes.push(`|${outOfPage}| = ${area},`);
    let noteX = 0;
    let noteY = height + 20;
    const placed = notes.map((text) => {
      const w = texWidth(text);
      if (noteX && noteX + w > width) {
        noteX = 0;
        noteY += 28;
      }
      const spot = { text, x: px(noteX), y: noteY };
      noteX += w + 30;
      return spot;
    });
    const total = sum ? noteY + 34 : notes.length ? noteY + 8 : height;

    return {
      height: total,
      content: (
        <>
          {sum && (
            <>
              <path d={`M${origin}L${at(a)}L${at(sum)}L${at(b)}Z`} fill={COLOR.fill} />
              <path
                d={`M${at(a)}L${at(sum)}L${at(b)}`}
                fill="none"
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
                strokeDasharray={LEVEL_DASH}
              />
            </>
          )}

          <g stroke={COLOR.ink} strokeWidth={STROKE.line}>
            <line x1={4} y1={oy} x2={width - 4} y2={oy} />
            <line x1={ox} y1={4} x2={ox} y2={height - 4} />
            {xTicks.map(({ t, at: x }) => (
              <line key={t} x1={x} y1={oy} x2={x} y2={oy + TICK_LENGTH} />
            ))}
            {yTicks.map(({ t, at: y }) => (
              <line key={t} x1={ox} y1={y} x2={ox - TICK_LENGTH} y2={y} />
            ))}
          </g>
          {unitCircle && (
            <circle
              cx={ox}
              cy={oy}
              r={px(scale)}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
              strokeDasharray={LEVEL_DASH}
            />
          )}
          {xTicks.map(
            ({ t, x, anchor, dy }) =>
              dy && (
                <Label key={t} x={x} y={oy + dy} anchor={anchor} muted halo={ground}>
                  {formatTick(t)}
                </Label>
              ),
          )}
          {yTicks.map(
            ({ t, y, show }) =>
              show && (
                <Label key={t} x={ox - 10} y={y} anchor="end" muted halo={ground}>
                  {formatTick(t)}
                </Label>
              ),
          )}
          <Tex x={xName.x + xWidth} y={xName.y + 18} anchor="end" halo={ground} color={ketColor(xAxis)}>
            {xAxis}
          </Tex>
          <Tex x={yName.x} y={18} halo={ground} color={ketColor(yAxis)}>
            {yAxis}
          </Tex>

          {arcs.map((arc) => (
            <g key={arc.text}>
              <path d={arc.d} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Tex x={arc.x} y={arc.y} anchor="middle" halo={ground}>
                {arc.text}
              </Tex>
            </g>
          ))}

          {shafts.map((s, i) => {
            // A level or reference line: what is held fixed, and the drop to an axis.
            const dashed = s.role === "drop" || (s.role === "reference" && !s.color);
            const [x2, y2] = s.head?.base ?? s.tip;
            return (
              <line
                key={i}
                x1={s.tail[0]}
                y1={s.tail[1]}
                x2={x2}
                y2={y2}
                stroke={s.color ?? COLOR.ink}
                strokeWidth={s.role === "drop" ? STROKE.line : s.role === "main" || s.color ? STROKE.curve : STROKE.outline}
                strokeDasharray={dashed ? LEVEL_DASH : undefined}
              />
            );
          })}
          {/* Every head after every line, rimmed, so a tip that lies along
              another vector still reads as a tip. */}
          {shafts.map(
            (s, i) =>
              s.head && (
                <polygon
                  key={i}
                  points={`${s.head.tip} ${s.head.left} ${s.head.right}`}
                  fill={s.color ?? COLOR.ink}
                  stroke={COLOR[ground]}
                  strokeWidth={2.5}
                  paintOrder="stroke"
                />
              ),
          )}

          {corners.map((corner) => (
            <path key={corner.d} d={corner.d} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          ))}

          {sum ? (
            <>
              <circle cx={ox} cy={oy} r={8} fill={COLOR[ground]} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
              <circle cx={ox} cy={oy} r={2.5} fill={COLOR.ink} />
            </>
          ) : (
            <circle cx={ox} cy={oy} r={3} fill={COLOR.ink} />
          )}

          {labels.map((l, i) => (
            <Tex key={i} x={l.x} y={l.y} anchor="middle" color={l.color} halo={ground}>
              {l.text}
            </Tex>
          ))}
          {placed.map((n) => (
            <Tex key={n.text} x={n.x} y={n.y}>
              {n.text}
            </Tex>
          ))}
          {sum && (
            <>
              <Label x={px(placed[placed.length - 1].x + texWidth(placed[placed.length - 1].text) + 2)} y={noteY}>
                the shaded area
              </Label>
              <Tex x={0} y={noteY + 26}>
                {outOfPage!}
              </Tex>
              <Label x={px(texWidth(outOfPage!) + 6)} y={noteY + 26}>
                points out of the page
              </Label>
            </>
          )}
          {turn && turned && <TurnHandle x={turned.tip[0]} y={turned.tip[1]} cx={turned.tail[0]} cy={turned.tail[1]} turn={turn} around />}
        </>
      ),
    };
  };

  return <FigureCanvas label={spoken} draw={draw} widths={widths} role={turn ? "group" : "img"} />;
}

/**
 * Real vectors in a plane: one set of named axes, right-angle marks and, where
 * asked, lengths. The numbers come from the lesson's own computation; this
 * component only draws them.
 */
export function VectorDiagram({
  title,
  ...plane
}: PlaneOptions & {
  vectors: PlaneVector[];
  ariaLabel: string;
  /** Names one of several diagrams set side by side. */
  title?: string;
}) {
  return (
    <Figure className="not-prose">
      {title && <p className="mb-2 font-sans font-semibold">{title}</p>}
      <PlaneCanvas {...plane} />
    </Figure>
  );
}
