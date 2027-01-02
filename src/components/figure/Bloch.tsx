"use client";

import { useState, type ReactNode } from "react";
import {
  AXES,
  camera,
  dot,
  fromAngles,
  keyStep,
  length,
  NAMED_STATES,
  project,
  rotate,
  scale,
  snapToNamed,
  toAngles,
  unproject,
  type Turn,
  type Vec3,
} from "./blochGeometry";
import { Handle } from "./Dial";
import { FigureCanvas, type Frame } from "./FigureCanvas";
import { ArrowHead, arrowHeadPoints, Label, labelWidth, StateDot, Tex, type Point } from "./marks";
import { COLOR, EXTENSION_OPACITY, STROKE, type Ground } from "./spec";

const px = (value: number) => Math.round(value * 100) / 100;
const degrees = (radians: number) => Math.round((radians * 180) / Math.PI);

export function percent(p: number) {
  if (p < 1e-9) return "0%";
  if (p > 1 - 1e-9) return "100%";
  if (p < 0.005 + 1e-9) return "under 1%";
  if (p > 0.995 - 1e-9) return "over 99%";
  // A half goes to the even number, so that 62.5% and 37.5% still add to 100%.
  const down = Math.floor(100 * p);
  const half = Math.abs(100 * p - down - 0.5) < 1e-9;
  return `${half ? down + (down % 2) : Math.round(100 * p)}%`;
}

const onAxisZ = (state: Vec3) => Math.hypot(state[0], state[1]) < 1e-6;

/** "θ 60°, φ 45°, chance of 0 75%" in words, for screen readers. */
function describeState(state: Vec3) {
  const r = length(state);
  const chance = `Chance of reading 0: ${percent((1 + state[2]) / 2)}.`;
  if (r < 0.005) return `There is no arrow: the state is completely mixed. ${chance}`;
  const { theta, phi } = toAngles(state);
  const mixed = r < 0.995 ? ` It is ${r.toFixed(2)} long, inside the sphere: a mixed state.` : "";
  const where = onAxisZ(state)
    ? `points to |${state[2] > 0 ? 0 : 1}⟩`
    : `is ${degrees(theta)} degrees from |0⟩ and ${degrees(phi) % 360} degrees around z`;
  return `The state arrow ${where}.${mixed} ${chance}`;
}

function describeTurn({ axis, angle, name }: Turn) {
  const along = (["x", "y", "z"] as const).find((k) => Math.abs(dot(axis, AXES[k])) > 0.999 * length(axis));
  const about = along ? `the ${along} axis` : name ? `the axis of ${name}` : "a tilted axis";
  // About a negative axis the turn is the other way round the named one.
  const turned = degrees(angle) * (along ? Math.sign(dot(axis, AXES[along])) : 1);
  return `The arc shows a turn of ${turned < 0 ? `minus ${-turned}` : turned} degrees about ${about}.`;
}

export type Box = [x0: number, y0: number, x1: number, y1: number];
const box = (x: number, y: number, w: number, h: number): Box => [x - w / 2, y - h / 2, x + w / 2, y + h / 2];

/* What covering something costs a label. Lines cost their weight for every
   3px of them under it; CROSSES is what the arrow costs. */
const CROSSES = 100;
const ON_BOX = 1000;
const OFF_SHEET = 10000;

/** Keeps labels off what is drawn: of the spots offered, the cheapest wins. */
function placer(width: number, height: number) {
  const ink: [x: number, y: number, weight: number][] = [];
  const boxes: Box[] = [];

  const mark = (a: Point, b: Point, weight: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
    for (let i = 0; i <= n; i++) ink.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, weight]);
  };
  const reserve = (b: Box) => boxes.push(b);
  /** `spots` are label centres, best first. */
  const place = (w: number, h: number, spots: readonly Point[]) => {
    let best = spots[0];
    let low = Infinity;
    // Only the ink some spot could cover, in its own order: the rest costs nothing.
    const xs = spots.map(([x]) => x);
    const ys = spots.map(([, y]) => y);
    const [left, top, right, bottom] = [
      Math.min(...xs) - w / 2 - 2,
      Math.min(...ys) - h / 2 - 2,
      Math.max(...xs) + w / 2 + 2,
      Math.max(...ys) + h / 2 + 2,
    ];
    const near = ink.filter(([u, v]) => u > left && u < right && v > top && v < bottom);
    for (let i = 0; i < spots.length; i++) {
      const [x, y] = spots[i];
      const [x0, y0, x1, y1] = box(x, y, w, h);
      let cost = i * 0.001;
      if (x0 < 2 || x1 > width - 2 || y0 < 2 || y1 > height - 2) cost += OFF_SHEET;
      // 8px between two labels.
      for (const b of boxes) if (x0 < b[2] + 8 && x1 > b[0] - 8 && y0 < b[3] + 2 && y1 > b[1] - 2) cost += ON_BOX;
      for (let j = 0; j < near.length && cost < low; j++) {
        const [u, v, weight] = near[j];
        if (u > x0 - 2 && u < x1 + 2 && v > y0 - 2 && v < y1 + 2) cost += weight;
      }
      if (cost < low) {
        low = cost;
        best = spots[i];
        // Nothing under it: no later spot can do better.
        if (cost < i * 0.001 + 1e-9) break;
      }
    }
    return { x: px(best[0]), y: px(best[1]), cost: low };
  };
  return { mark, reserve, place };
}

/** Points on circles around a spot, below it first. */
const around = (x: number, y: number, radii: readonly number[]): Point[] =>
  radii.flatMap((r) =>
    [90, 60, 120, 30, 150, 0, 180, -30, -150, -60, -120, -90].map(
      (d): Point => [x + r * Math.cos((d * Math.PI) / 180), y + r * Math.sin((d * Math.PI) / 180)],
    ),
  );

export type SphereOptions = {
  state: Vec3;
  /** Arcs of turns already made, oldest first. The last three are drawn. */
  turns?: readonly Turn[];
  /** The circle of constant θ that the arrow tip rides. */
  latitude?: boolean;
  /** The dropped line to the equator, and the θ and φ arcs. */
  angles?: boolean;
  /** The chance of each outcome beside its pole. */
  chances?: boolean;
  /** Dots and kets for |+⟩, |−⟩, |+i⟩ and |−i⟩. */
  names?: boolean;
  /** A ket at the arrow tip, such as "|ψ⟩". */
  tipLabel?: string;
  view?: { azimuth: number; elevation: number };
  /** Largest sphere radius in px. */
  maxRadius?: number;
  /** What the figure sits on, for the halos under labels. Follows `.panel` by itself. */
  ground?: Ground;
  /** Where the arrow was before a jump, drawn faint and named "before". */
  before?: Vec3;
  /** Makes the six named states buttons. */
  onPick?: (state: Vec3) => void;
};

/* Two geometries, so that the height depends only on which side of WIDE the
   container is and the server drawing does not jump when it hydrates. */
export const WIDE = 460;
const PHONE = 350;
const WIDE_RADIUS = 180;
const PHONE_RADIUS = 131;

/** Where the sphere goes in a drawing of this width. */
export function layout(width: number, maxRadius = WIDE_RADIUS, turnable = false) {
  const narrow = Math.min(PHONE_RADIUS, Math.floor(Math.min(width / 2 - 44, (width / 2 - 26) / 1.13)));
  // A caller that allows more than 180 gets what the width leaves beside the labels.
  const R = Math.max(40, Math.min(maxRadius, width >= WIDE ? Math.floor((width - 74) / 2.13) : narrow));
  /* A still sphere is seen from 18 degrees up. One that can be turned keeps the
     room of a level view at every tilt, so that it stays where it is: the
     height SphereView draws, 2.26R + 84. */
  const up = turnable ? 1 : Math.cos((18 * Math.PI) / 180);
  const cy = Math.round(1.26 * up * R + 38);
  return { cx: Math.round(width / 2), cy, R, height: Math.round(cy + up * R + 46) };
}

/**
 * The whole figure except the handle, which needs the component's state.
 * `labels` is where the text went, so that tests can check it.
 */
export function sphere(
  { width }: Pick<Frame, "width">,
  { state, turns = [], latitude, angles, chances, names = true, tipLabel, view, maxRadius, ground = "ground", before, onPick }: SphereOptions,
  draggable: boolean,
) {
  /* A named state the reader can press. The pointer target is drawn with the
     figure, under the handle. The button that takes focus is in `keys`, which
     comes after the handle, so that the arrow is the first stop. */
  const targets: { v: Vec3; name: string; x: number; y: number; w: number }[] = [];
  const hit = (v: Vec3, name: string, x: number, y: number, w: number) => {
    if (!onPick) return null;
    const rect = { x: px(x - w / 2), y: px(y - 22), width: px(w), height: 44 };
    targets.push({ v, name, x: rect.x, y: rect.y, w: rect.width });
    return <rect {...rect} fill="transparent" className="cursor-pointer" data-pick="" onClick={() => onPick(v)} />;
  };
  const cam = camera(view?.azimuth, view?.elevation);
  const { cx, cy, R, height } = layout(width, maxRadius, view !== undefined);
  const at = (v: Vec3) => {
    const p = project(v, cam);
    return { x: px(cx + R * p.x), y: px(cy + R * p.y), depth: p.depth };
  };
  const xy = (v: Vec3): Point => [at(v).x, at(v).y];
  const O: Point = [cx, cy];
  const { mark, reserve, place } = placer(width, height);

  /* A curve in space, split into its near part and its lighter far part. */
  const curve = (key: string, points: Vec3[], stroke: number, front: number, back: number, weight: number) => {
    let near = "";
    let far = "";
    for (let i = 1; i < points.length; i++) {
      const a = at(points[i - 1]);
      const b = at(points[i]);
      const d = `M${a.x} ${a.y}L${b.x} ${b.y}`;
      if (a.depth + b.depth >= 0) near += d;
      else far += d;
      mark([a.x, a.y], [b.x, b.y], weight);
    }
    const path = (d: string, opacity: number) =>
      d && <path d={d} fill="none" stroke={COLOR.ink} strokeWidth={stroke} strokeLinecap="round" opacity={opacity} />;
    return (
      <g key={key}>
        {path(far, back)}
        {path(near, front)}
      </g>
    );
  };
  const circle = (a: Vec3, b: Vec3, r = 1, lift = 0): Vec3[] =>
    Array.from({ length: 97 }, (_, i) => {
      const t = (2 * Math.PI * i) / 96;
      const c = r * Math.cos(t);
      const s = r * Math.sin(t);
      return [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s + lift];
    });
  const line = (a: Vec3, b: Vec3, opacity: number, weight: number) => {
    const p = at(a);
    const q = at(b);
    mark([p.x, p.y], [q.x, q.y], weight);
    return <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={opacity} />;
  };

  const r = length(state);
  const hasArrow = r >= 0.005;
  const { theta, phi } = toAngles(state);
  const rxy = Math.hypot(state[0], state[1]);
  const flat: Vec3 = [state[0], state[1], 0];
  const tip = at(state);
  const north = at(AXES.z);
  const south = at([0, 0, -1]);
  const dotR = R > PHONE_RADIUS ? 8 : 7;

  /* The lines first, so that the labels know where they are. */
  const rim = Array.from({ length: 97 }, (_, i): Point => {
    const t = (2 * Math.PI * i) / 96;
    return [cx + R * Math.cos(t), cy + R * Math.sin(t)];
  });
  for (let i = 1; i < rim.length; i++) mark(rim[i - 1], rim[i], 2);
  const circles = (
    <>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      {curve("xz", circle(AXES.x, AXES.z), STROKE.line, 0.45, 0.15, 0.3)}
      {curve("yz", circle(AXES.y, AXES.z), STROKE.line, 0.45, 0.15, 0.3)}
      {curve("equator", circle(AXES.x, AXES.y), STROKE.line, 1, 0.3, 1)}
      {latitude && hasArrow && Math.abs(state[2]) > 0.02 && rxy > 0.02
        ? curve("latitude", circle(AXES.x, AXES.y, rxy, state[2]), STROKE.line, 1, 0.3, 1)
        : null}
    </>
  );
  /* Seen from far above or below, x and y swing out past the outline, so their
     ends are drawn shorter and stay on the sheet. */
  const swing = 1.13 / Math.abs(cam.toward[2]);
  const xLong = Math.min(1.34, swing);
  const yLong = Math.min(1.3, swing);
  const axes = (
    <>
      {line([-1, 0, 0], [0, 0, 0], 0.25, 0.5)}
      {line([0, -1, 0], [0, 0, 0], 0.25, 0.5)}
      {line([0, 0, -1], [0, 0, 0], 0.4, 0.5)}
      {line([0, 0, 0], [xLong, 0, 0], 0.6, 2)}
      {line([0, 0, 0], [0, yLong, 0], 0.6, 2)}
      {line([0, 0, 0], [0, 0, 1.26], 0.6, 2)}
    </>
  );

  /* The turn in play: its axis, thin so that it cannot pass for the state, then
     the last three arcs, fading. */
  const shown = turns.slice(-3);
  const last = shown[shown.length - 1];
  const turnAxis = last && scale(last.axis, 1 / length(last.axis));
  const gateAxis = turnAxis && line(scale(turnAxis, -1.16), scale(turnAxis, 1.16), 0.75, 3);

  const trail = shown.map((turn, i) => {
    const age = shown.length - 1 - i;
    const points = Array.from({ length: 49 }, (_, k) => rotate(turn.from, turn.axis, (turn.angle * k) / 48));
    const screen = points.map(at);
    const moved = screen.some((p) => Math.hypot(p.x - screen[0].x, p.y - screen[0].y) > 1);
    if (!moved) return null;
    let head: ReactNode = null;
    if (age === 0) {
      // The head stops short of the handle at the end of the arc.
      const gap = draggable ? 30 : 9;
      const far = (a: number, b: number) => Math.hypot(screen[a].x - screen[b].x, screen[a].y - screen[b].y);
      let k = 48;
      while (k > 1 && far(k, 48) < gap) k--;
      let j = k - 1;
      while (j > 0 && far(j, k) < 6) j--;
      if (k > 3) head = <ArrowHead from={[screen[j].x, screen[j].y]} tip={[screen[k].x, screen[k].y]} />;
    }
    return (
      <g key={i}>
        {curve("arc", points, STROKE.curve, [1, 0.45, 0.22][age], [0.4, 0.2, 0.12][age], [6, 3, 1][age])}
        {head}
      </g>
    );
  });

  /* A far-side arrow has a lighter shaft, and its drop lines go lighter too. */
  const depthOpacity = tip.depth < -0.02 ? 0.7 : 1;

  /* θ and φ, the way a textbook builds them. */
  let drop: ReactNode = null;
  let wedge: ReactNode = null;
  const arcs: ReactNode[] = [];
  let phiSpots: Point[] = [];
  /* Tried only where every close spot would sit on the arrow or on a word. */
  let phiSpare: Point[] = [];
  let thetaSpots: Point[] = [];
  if (angles && hasArrow) {
    const equator = (a: number, radius: number): Vec3 => fromAngles(Math.PI / 2, a, radius);
    if (rxy > 0.12 && Math.abs(state[2]) > 0.02) {
      drop = (
        <>
          {line([0, 0, 0], flat, EXTENSION_OPACITY * depthOpacity, 8)}
          {line(flat, state, EXTENSION_OPACITY * depthOpacity, 8)}
        </>
      );
    }
    if (rxy > 0.12 && phi > 0.09 && phi < 2 * Math.PI - 0.09) {
      const arc = Array.from({ length: 41 }, (_, k) => equator((phi * k) / 40, 0.36));
      wedge = <path d={`M${O}L${arc.map(xy).join("L")}Z`} fill={COLOR.fill2} />;
      arcs.push(
        <g key="phi">
          {curve("arc", arc, STROKE.line, 1, 0.8, 6)}
          {phi > 0.6 && <ArrowHead from={xy(arc[36])} tip={xy(arc[40])} />}
        </g>,
      );
      // Just outside the arc, or the letter names nothing. The equator is seen
      // flat, so a small sphere also needs spots a set distance above and below.
      const along = [0.5, 0.35, 0.65, 0.2, 0.8];
      phiSpots = [0.45, 0.5, 0.55].flatMap((radius) => along.map((f) => xy(equator(phi * f, radius))));
      const beside = (dy: number) =>
        along.map((f): Point => [at(arc[Math.round(40 * f)]).x, at(arc[Math.round(40 * f)]).y + dy]);
      phiSpots.push(...beside(13), ...beside(-13));
      phiSpare = [
        ...[0.62, 0.74, 0.22].flatMap((radius) => along.map((f) => xy(equator(phi * f, radius)))),
        ...[22, -22, 32, -32].flatMap(beside),
      ];
    }
    if (theta > 0.2 && theta < Math.PI - 0.02) {
      const side: Vec3 = rxy > 1e-9 ? scale(flat, 1 / rxy) : AXES.x;
      const on = (a: number, radius: number): Vec3 => [
        radius * Math.sin(a) * side[0],
        radius * Math.sin(a) * side[1],
        radius * Math.cos(a),
      ];
      arcs.push(<g key="theta">{curve("arc", Array.from({ length: 41 }, (_, k) => on((theta * k) / 40, 0.27)), STROKE.line, 1, 0.8, 6)}</g>);
      // Seen edge on the arc is a stub along the axis, and a letter there names nothing.
      if (Math.abs(tip.x - cx) >= 0.2 * R * r) {
        thetaSpots = [0.36, 0.4, 0.45].flatMap((radius) => [0.5, 0.35, 0.65].map((f) => xy(on(theta * f, radius))));
        // A short arrow: between it and the z axis the handle leaves no room, so beside the handle.
        const beside = tip.x + (tip.x >= cx ? -28 : 28);
        thetaSpots.push(...[0.41, 0.5].map((radius): Point => [beside, xy(on(theta / 2, radius))[1]]));
      }
    }
  }

  /* The four states on the equator. A dot on the far side is hollow. */
  const equatorNames = (names ? NAMED_STATES.slice(2) : []).map((named) => ({ ...named, spot: at(named.at) }));

  /* The arrow. A read-only one stops at the edge of a pole's disc. */
  let arrow: ReactNode = null;
  if (hasArrow) {
    let end: Point = [tip.x, tip.y];
    const long = Math.hypot(tip.x - cx, tip.y - cy);
    const onPole = [north, south].some((p) => Math.hypot(tip.x - p.x, tip.y - p.y) < dotR);
    if (!draggable && onPole && long > dotR) {
      const k = (long - dotR) / long;
      end = [px(cx + (tip.x - cx) * k), px(cy + (tip.y - cy) * k)];
    }
    // With a handle the disc is the tip.
    const head = draggable ? null : arrowHeadPoints(O, end);
    const shaftEnd = head ? head.base : end;
    arrow = (
      <>
        <line x1={cx} y1={cy} x2={shaftEnd[0]} y2={shaftEnd[1]} stroke={COLOR.ink} strokeWidth={STROKE.curve} opacity={depthOpacity} />
        {head && <ArrowHead from={O} tip={end} />}
      </>
    );
  }

  /* Text goes where it covers least. What cannot move is reserved first. */
  const labels: { text: string; box: Box }[] = [];
  const keep = (text: string, b: Box) => {
    reserve(b);
    labels.push({ text, box: b });
  };
  const put = (text: string, w: number, h: number, spots: readonly Point[]) => {
    const spot = place(w, h, spots);
    keep(text, box(spot.x, spot.y, w, h));
    return spot;
  };

  /* How far the tip reaches to each side: the handle's 44px target, or at a
     pole its ring with one arrowhead left and right, or a plain head. */
  const atPole = onAxisZ(state);
  const reachX = !draggable ? 8 : atPole ? 27 : 22;
  const reachY = !draggable ? 8 : atPole ? 13 : 22;
  if (hasArrow) {
    mark(O, [tip.x, tip.y], CROSSES);
    // Labels keep 8px from a box sideways, which the handle does not need.
    reserve(draggable ? box(tip.x, tip.y, 2 * reachX - 16, 44) : box(tip.x, tip.y, 16, 16));
  }
  reserve(box(north.x, north.y, 2 * dotR, 2 * dotR));
  reserve(box(south.x, south.y, 2 * dotR, 2 * dotR));
  for (const { spot } of equatorNames) reserve(box(spot.x, spot.y, 10, 10));
  const ghost = before ? at(before) : null;
  if (ghost) {
    mark(O, [ghost.x, ghost.y], 8);
    reserve(box(ghost.x, ghost.y, 18, 18));
  }

  const zEnd = at([0, 0, 1.26]);
  const poles = (
    [
      { label: "0", spot: north, y: px(zEnd.y - 13), color: COLOR.zero, p: (1 + state[2]) / 2 },
      { label: "1", spot: south, y: px(south.y + 41), color: COLOR.one, p: (1 - state[2]) / 2 },
    ] as const
  ).map((pole) => {
    const left = chances ? cx - 34 : cx - 13;
    const right = chances ? cx + 6 + labelWidth(percent(pole.p)) : cx + 13;
    // A ket that the handle would sit on steps to its side.
    const under =
      draggable &&
      hasArrow &&
      tip.y + reachY > pole.y - 16 &&
      tip.y - reachY < pole.y + 4 &&
      tip.x + reachX > left &&
      tip.x - reachX < right;
    const dx = under ? px(tip.x >= cx ? tip.x - reachX - 4 - right : tip.x + reachX + 4 - left) : 0;
    keep(`|${pole.label}⟩`, [left + dx, pole.y - 16, right + dx, pole.y + 4]);
    return { ...pole, dx };
  });

  /* θ and φ are left out rather than put on the arrow or on another label. */
  const angleLabels = (
    [
      ["φ", 12, phiSpots, phiSpare],
      ["θ", 10, thetaSpots, []],
    ] as const
  ).map(([text, w, spots, spare]) => {
    if (!spots.length) return null;
    let spot = place(w, 16, spots);
    if (spot.cost >= CROSSES && spare.length) spot = place(w, 16, spare);
    if (spot.cost >= CROSSES) return null;
    keep(text, box(spot.x, spot.y, w, 16));
    return { text, ...spot };
  });

  const kets = equatorNames.map(({ name, spot }) => {
    const w = name.length > 1 ? 32 : 26;
    // Below the equator for the two near ones, outside the rim for |−i⟩.
    const best: Record<string, Point> = {
      "+": [spot.x + 22, spot.y + 19],
      "−": [spot.x + 22, spot.y - 16],
      "+i": [spot.x - 20, spot.y + 24],
      "−i": [cx - R - 9 - w / 2, spot.y],
    };
    const text = `|${name}⟩`;
    let spots = [best[name], ...around(spot.x, spot.y, [20, 26, 36, 48])];
    /* |+⟩ and |−⟩ lie among the θ and φ arcs, where a clean spot far out names
       the wrong thing. They stay close unless that covers a label or the arrow. */
    const near = [best[name], ...around(spot.x, spot.y, [20, 26, 30])];
    if (name.length === 1 && place(w, 20, near).cost < CROSSES) spots = near;
    return { text, far: spot.depth < -0.05, ...put(text, w, 20, spots) };
  });

  /* Axis letters, beside the far end of each axis, or wherever near it is free. */
  const xEnd = at([xLong, 0, 0]);
  const yEnd = at([0, yLong, 0]);
  const letters = (
    [
      ["x", [[xEnd.x - 10, xEnd.y + 10], [xEnd.x + 10, xEnd.y + 10], [xEnd.x - 14, xEnd.y - 6], xy([xLong + 0.18, 0, 0]), ...around(xEnd.x, xEnd.y, [16, 26, 38, 52])]],
      ["y", [[yEnd.x + 11, yEnd.y + 2], [yEnd.x - 11, yEnd.y + 2], [yEnd.x, yEnd.y - 16], xy([0, yLong + 0.18, 0]), ...around(yEnd.x, yEnd.y, [18, 28, 40, 52])]],
      [
        "z",
        [
          [cx - 14, zEnd.y + 12],
          [cx + 14, zEnd.y + 12],
          // Higher up, for a phone with the handle on |0⟩.
          [cx - 14, zEnd.y + 1],
          [cx + 14, zEnd.y + 1],
          // A small sphere with the handle on |0⟩: left of its ring, above the rim.
          [cx - 36, zEnd.y + 12],
          [cx - 22, north.y],
          [cx + 22, north.y],
          [cx - 18, north.y + 20],
          [cx + 18, north.y + 20],
          ...around(cx, north.y, [30, 42, 56]),
        ],
      ],
    ] satisfies [string, Point[]][]
  ).map(([text, spots]) => {
    // A letter by its axis over a faint line beats a clean one that names nothing.
    const near = spots.slice(0, 7);
    return { text, ...put(text, 10, 14, place(10, 14, near).cost < 10 ? near : spots) };
  });

  /* The arrow as it was: faint, ending in an open ring. Often it lies along an
     axis, so it is drawn heavier than one. */
  let past: ReactNode = null;
  if (ghost) {
    const l = Math.hypot(ghost.x - cx, ghost.y - cy) || 1;
    const ux = (ghost.x - cx) / l;
    const uy = (ghost.y - cy) / l;
    const beside = (f: number, d: number): Point => [cx + ux * l * f - uy * d, cy + uy * l * f + ux * d];
    // Its name stays 30px from every ket, or it reads as part of that one.
    const names = labels.filter(({ text }) => text.startsWith("|"));
    const spots = [
      ...around(ghost.x, ghost.y, [22, 30]),
      ...[0.75, 0.55, 0.35].flatMap((f) => [beside(f, 22), beside(f, -22)]),
      ...around(ghost.x, ghost.y, [44, 58]),
    ];
    const clear = spots.filter(([x, y]) =>
      names.every(({ box: [x0, y0, x1, y1] }) => Math.hypot(Math.max(0, x0 - x - 25, x - 25 - x1), Math.max(0, y0 - y - 9, y - 9 - y1)) >= 30),
    );
    const spot = put("before", 50, 18, clear.length ? clear : spots);
    past = (
      <>
        <g fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} opacity={0.45}>
          {l > 8 && <line x1={cx} y1={cy} x2={px(ghost.x - ux * 8)} y2={px(ghost.y - uy * 8)} />}
          <circle cx={ghost.x} cy={ghost.y} r={8} />
        </g>
        <Label x={spot.x} y={spot.y + 5} anchor="middle" muted halo={ground}>
          before
        </Label>
      </>
    );
  }

  let tipKet: { x: number; y: number } | null = null;
  if (tipLabel && hasArrow) {
    const out = Math.atan2(tip.y - cy, tip.x - cx);
    const reach = draggable ? 40 : 22;
    const ring = (more: readonly number[]) =>
      more.flatMap((m) =>
        [0, 30, -30, 60, -60, 90, -90, 130, -130, 180].map((d): Point => {
          const a = out + (d * Math.PI) / 180;
          return [tip.x + (reach + m) * Math.cos(a), tip.y + (reach + m) * Math.sin(a)];
        }),
      );
    // By the tip even over a faint line: farther off, it names nothing.
    const near = ring([0, 6, 12]);
    tipKet = put(tipLabel, 28, 20, place(28, 20, near).cost < CROSSES ? near : ring([20, 28, 38]));
  }

  let axisLabel: { text: string; x: number; y: number } | null = null;
  if (turnAxis) {
    const text = last.name ? `axis of ${last.name}` : "turn axis";
    const ends = [at(scale(turnAxis, 1.16)), at(scale(turnAxis, -1.16))];
    // "turn axis" set adrift in the sphere reads as the name of the arrow, so it
    // stays by an end, or is left out where that would put it on another label.
    // A gate's name says what it belongs to from farther off.
    const reach = last.name ? [16, 30, 44, 60] : [16, 30];
    const spots = ends.flatMap((end): Point[] => [[end.x, end.y - 14], ...around(end.x, end.y, reach)]);
    const w = labelWidth(text) + 4;
    const spot = place(w, 18, spots);
    if (last.name || spot.cost < ON_BOX) {
      keep(text, box(spot.x, spot.y, w, 18));
      axisLabel = { text, ...spot };
    }
  }

  const drawing = (
    <>
      {circles}
      {axes}
      {gateAxis}
      {wedge}
      {trail}
      {past}
      {drop}
      {arcs}
      {equatorNames.map(({ name, spot }) => (
        <circle
          key={name}
          cx={spot.x}
          cy={spot.y}
          r={4}
          fill={spot.depth < -0.05 ? COLOR[ground] : COLOR.ink}
          stroke={spot.depth < -0.05 ? COLOR.ink2 : COLOR.ink}
          strokeWidth={STROKE.outline}
        />
      ))}
      {arrow}
      <circle cx={cx} cy={cy} r={3} fill={COLOR.ink} />
      {letters.map(({ text, x, y }) => (
        <Tex key={text} x={x} y={y + 6} anchor="middle" halo={ground}>
          {text}
        </Tex>
      ))}
      {kets.map(({ text, x, y, far }, i) => (
        <g key={text}>
          <Tex x={x} y={y + 6} anchor="middle" color={far ? COLOR.ink2 : COLOR.ink} halo={ground}>
            {text}
          </Tex>
          {hit(equatorNames[i].at, equatorNames[i].name, x, y, 44)}
        </g>
      ))}
      {angleLabels.map(
        (label) =>
          label && (
            <Tex key={label.text} x={label.x} y={label.y + 6} anchor="middle" halo={ground}>
              {label.text}
            </Tex>
          ),
      )}
      {axisLabel && (
        <Label x={axisLabel.x} y={axisLabel.y + 5} anchor="middle" muted halo={ground}>
          {axisLabel.text}
        </Label>
      )}
      {poles.map((pole) => (
        <g key={pole.label}>
          <StateDot cx={pole.spot.x} cy={pole.spot.y} r={dotR} outcome={pole.label === "0" ? 0 : 1} />
          <Tex
            x={(chances ? cx - 6 : cx) + pole.dx}
            y={pole.y}
            anchor={chances ? "end" : "middle"}
            color={pole.color}
            halo={ground}
          >
            {`|${pole.label}⟩`}
          </Tex>
          {chances && (
            <text x={cx + 4 + pole.dx} y={pole.y} fill={pole.color} fontWeight={600} style={{ fontVariantNumeric: "tabular-nums" }}>
              {percent(pole.p)}
            </text>
          )}
          {/* Clear of the pole's disc, so a drag that ends there is not a press. */}
          {hit(pole.label === "0" ? [0, 0, 1] : [0, 0, -1], pole.label, cx + pole.dx, pole.y - 4, chances ? 96 : 44)}
        </g>
      ))}
      {tipKet && (
        <Tex x={tipKet.x} y={tipKet.y + 6} anchor="middle" halo={ground}>
          {tipLabel!}
        </Tex>
      )}
    </>
  );

  const keys =
    onPick &&
    targets.map(({ v, name, x, y, w }) => (
      <g
        key={name}
        role="button"
        tabIndex={0}
        aria-label={`Prepare |${name}⟩`}
        // Presses of the pointer go to the targets in the drawing, under the handle.
        pointerEvents="none"
        className="group outline-none"
        onClick={() => onPick(v)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          onPick(v);
        }}
      >
        <rect
          x={x}
          y={y}
          width={w}
          height={44}
          fill="none"
          stroke={COLOR.ink}
          strokeWidth={2}
          className="[stroke-opacity:0] group-focus-visible:[stroke-opacity:1]"
        />
      </g>
    ));
  const content = (
    <>
      {drawing}
      {keys}
    </>
  );

  return { height, content, drawing, keys, labels, cam, cx, cy, R, tip, rxy, r };
}

/**
 * The Bloch sphere: orthographic, poles |0⟩ and |1⟩, the state as an arrow.
 * It shows the `state` it is given and, with `onChange`, lets the reader drag
 * the tip or move it with the arrow keys. Put it in a `<Figure>`, with `panel`
 * when it can be moved.
 */
export function Bloch({
  onChange,
  poleHeading,
  onPoleHeading,
  label,
  className,
  ...options
}: SphereOptions & {
  onChange?: (state: Vec3) => void;
  /** φ to use at a pole, for a caller that keeps one of its own, and where
      left and right report a new one. */
  poleHeading?: number;
  onPoleHeading?: (phi: number) => void;
  /** Accessible name, when the default sentence is not enough. */
  label?: string;
  className?: string;
}) {
  const { state, turns } = options;
  const atPole = onAxisZ(state);
  /* φ has no value at a pole, so the last one is kept: it says which way the
     arrow will tilt from there. */
  const heading = toAngles(state).phi;
  const [lastPhi, setLastPhi] = useState(heading);
  if (!atPole && heading !== lastPhi) setLastPhi(heading);
  const toward = poleHeading ?? lastPhi;
  // Which hemisphere a drag started on.
  const [side, setSide] = useState<1 | -1>(1);

  const last = turns?.[turns.length - 1];
  const name = label ?? `Bloch sphere. ${describeState(state)}${last ? ` ${describeTurn(last)}` : ""}`;
  // A sphere over 180 needs a drawing wider than WIDE to hold it.
  const widest = Math.ceil(2.13 * (options.maxRadius ?? WIDE_RADIUS) + 76);

  const draw = (frame: Frame) => {
    const s = sphere(frame, options, onChange !== undefined);
    const { theta, phi } = toAngles(state);

    // The arrowheads lie along the latitude circle and the meridian.
    const along = (to: Vec3): Point => {
      const a = project(state, s.cam);
      const b = project(to, s.cam);
      const l = Math.hypot(b.x - a.x, b.y - a.y);
      return l < 1e-9 ? [1, 0] : [(b.x - a.x) / l, (b.y - a.y) / l];
    };
    // At a pole, one arrowhead each side: left and right say which way down will tilt.
    const directions: Point[] = atPole
      ? [
          [-1, 0],
          [1, 0],
        ]
      : [
          along(rotate(state, AXES.z, 0.02)),
          along(rotate(state, AXES.z, -0.02)),
          along(fromAngles(theta + 0.02, phi, s.r)),
          along(fromAngles(theta - 0.02, phi, s.r)),
        ];
    const where = atPole
      ? `at |${theta < Math.PI / 2 ? 0 : 1}⟩, will tilt toward ${degrees(toward) % 360} degrees around z`
      : `${degrees(phi) % 360} degrees around z`;

    return {
      height: s.height,
      content: (
        <>
          {s.drawing}
          {onChange && s.r >= 0.05 && (
            <Handle
              key="handle"
              x={s.tip.x}
              y={s.tip.y}
              around={atPole}
              directions={directions}
              label="State arrow"
              min={0}
              max={180}
              now={degrees(theta)}
              text={`${degrees(theta)} degrees from 0, ${where}, chance of 0 ${percent((1 + state[2]) / 2)}`}
              onGrab={() => setSide(dot(state, s.cam.toward) < 0 ? -1 : 1)}
              onDrag={([x, y]) => {
                // A mixed state keeps its length; only its direction is dragged.
                const radius = s.R * s.r;
                const picked = unproject((x - s.cx) / radius, (y - s.cy) / radius, side, s.cam);
                onChange(scale(snapToNamed(picked), s.r));
              }}
              onKey={(key, shift) => {
                const moved = keyStep(state, key, shift, toward);
                if (!moved) return false;
                setLastPhi(moved.phi);
                // At a pole, left and right only change where down will lead.
                if (moved.state.some((v, i) => Math.abs(v - state[i]) > 1e-9)) onChange(moved.state);
                else if (atPole) onPoleHeading?.(moved.phi);
                return true;
              }}
            />
          )}
          {s.keys}
        </>
      ),
    };
  };

  return (
    <FigureCanvas
      label={name}
      draw={draw}
      widths={widest > WIDE ? [PHONE, WIDE, widest] : [PHONE, WIDE]}
      wideFrom={widest > WIDE ? widest : WIDE}
      role={onChange || options.onPick ? "group" : "img"}
      className={`flex items-start justify-center${className ? ` ${className}` : ""}`}
    />
  );
}
