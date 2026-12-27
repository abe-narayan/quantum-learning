/**
 * The marks figures are made of. Everything here returns SVG, takes pixel
 * coordinates and uses no hooks, so it works in server and client figures.
 */
import type { ReactElement, ReactNode } from "react";
import {
  ARROWHEAD,
  BEAM,
  COLOR,
  EXTENSION_OPACITY,
  HALO,
  LEVEL_DASH,
  STROKE,
  TEXT,
  type Ground,
} from "./spec";
import { parseTex } from "./tex";

export type Point = readonly [x: number, y: number];
type Anchor = "start" | "middle" | "end";

/* Rounded so server and browser print the same attribute. */
const px = (value: number) => Math.round(value * 100) / 100;

const haloProps = (ground?: Ground) =>
  ground && {
    stroke: COLOR[ground],
    strokeWidth: HALO,
    strokeLinejoin: "round" as const,
    paintOrder: "stroke",
  };

/* The halo of each piece of a text paints over the last letter of the piece
   before it, so a text in pieces carries its halo on a copy underneath. */
function withHalo(
  halo: Ground | undefined,
  inPieces: boolean,
  fill: string,
  text: (fill: string, halo?: Ground) => ReactElement,
) {
  if (!halo || !inPieces) return text(fill, halo);
  return (
    <>
      <g aria-hidden>{text(COLOR[halo], halo)}</g>
      {text(fill)}
    </>
  );
}

/** The arrowhead triangle for a line arriving at `tip` from `from`. */
export function arrowHeadPoints(from: Point, tip: Point) {
  const length = Math.hypot(tip[0] - from[0], tip[1] - from[1]);
  if (length === 0) return null;
  const ux = (tip[0] - from[0]) / length;
  const uy = (tip[1] - from[1]) / length;
  const base: Point = [px(tip[0] - ux * ARROWHEAD.length), px(tip[1] - uy * ARROWHEAD.length)];
  const half = ARROWHEAD.width / 2;
  const left: Point = [px(base[0] + uy * half), px(base[1] - ux * half)];
  const right: Point = [px(base[0] - uy * half), px(base[1] + ux * half)];
  return { tip, base, left, right };
}

/** A head on its own, for the end of a curve. `from` gives its direction. */
export function ArrowHead({ from, tip, color = COLOR.ink }: { from: Point; tip: Point; color?: string }) {
  const head = arrowHeadPoints(from, tip);
  if (!head) return null;
  return <polygon points={`${head.tip} ${head.left} ${head.right}`} fill={color} />;
}

/** A straight arrow whose tip is exactly on `to` (and on `from` with `both`). */
export function Arrow({
  from,
  to,
  color = COLOR.ink,
  width = STROKE.curve,
  both = false,
}: {
  from: Point;
  to: Point;
  color?: string;
  width?: number;
  both?: boolean;
}) {
  const end = arrowHeadPoints(from, to);
  if (!end) return null;
  const start = both ? arrowHeadPoints(to, from) : null;
  // The line stops at the back of each head, so it never pokes past a tip.
  const room = Math.hypot(to[0] - from[0], to[1] - from[1]) > ARROWHEAD.length * (both ? 2 : 1);
  const [x1, y1] = start?.base ?? from;
  return (
    <g>
      {room && <line x1={x1} y1={y1} x2={end.base[0]} y2={end.base[1]} stroke={color} strokeWidth={width} />}
      <ArrowHead from={from} tip={to} color={color} />
      {both && <ArrowHead from={to} tip={from} color={color} />}
    </g>
  );
}

/** Approximate width of a 16px Barlow string, to leave a gap in a line. */
export function labelWidth(text: string) {
  let width = 0;
  for (const c of text) {
    width += /[ .,:;'|!ijlI]/.test(c) ? 4.2 : /[mwMW%]/.test(c) ? 12.5 : /[A-Z]/.test(c) ? 10 : 8.4;
  }
  return width;
}

/**
 * A measurement between two points of an object. `offset` moves the dimension
 * line away from them: positive is downward for a left-to-right measure and
 * leftward for a top-to-bottom one. `value` carries a space and a unit
 * ("3.5 cm"); it sits in a gap in a long enough horizontal line, else beside.
 */
export function Dimension({
  from,
  to,
  value,
  offset = 0,
}: {
  from: Point;
  to: Point;
  value: string;
  offset?: number;
}) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (length === 0) return null;
  const ux = (to[0] - from[0]) / length;
  const uy = (to[1] - from[1]) / length;
  const nx = -uy;
  const ny = ux;
  /* A point `along` the measure from `p`, `out` to its side. */
  const at = (p: Point, along: number, out: number): Point => [
    px(p[0] + ux * along + nx * out),
    px(p[1] + uy * along + ny * out),
  ];
  const a = at(from, 0, offset);
  const b = at(to, 0, offset);
  const side = Math.sign(offset);
  const gap = labelWidth(value) + 8;
  const horizontal = Math.abs(uy) < 0.01;
  const inGap = horizontal && length >= gap + 2 * (ARROWHEAD.length + 4);
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;

  // Beside the line, on the side away from the object (else right or above).
  let sx = side * nx;
  let sy = side * ny;
  if (!side) {
    const flip = (Math.abs(nx) > 0.01 ? nx < 0 : ny > 0) ? -1 : 1;
    sx = flip * nx;
    sy = flip * ny;
  }
  if (horizontal) sx = 0;
  const anchor: Anchor = sx > 0.3 ? "start" : sx < -0.3 ? "end" : "middle";

  let arrows: ReactNode;
  if (inGap) {
    arrows = (
      <>
        <Arrow from={at(a, (length - gap) / 2, 0)} to={a} width={STROKE.line} />
        <Arrow from={at(a, (length + gap) / 2, 0)} to={b} width={STROKE.line} />
      </>
    );
  } else if (length >= 2 * ARROWHEAD.length + 4) {
    arrows = <Arrow from={a} to={b} width={STROKE.line} both />;
  } else {
    // Too short for two heads inside: they point in from outside.
    arrows = (
      <>
        <Arrow from={at(a, -2 * ARROWHEAD.length, 0)} to={a} width={STROKE.line} />
        <Arrow from={at(b, 2 * ARROWHEAD.length, 0)} to={b} width={STROKE.line} />
      </>
    );
  }

  return (
    <g>
      {side !== 0 &&
        [from, to].map((p, i) => {
          const [x1, y1] = at(p, 0, side * 3);
          const [x2, y2] = at(p, 0, offset + side * 6);
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
          );
        })}
      {arrows}
      {inGap ? (
        <Label x={px(mx)} y={px(my + 5.5)} anchor="middle">
          {value}
        </Label>
      ) : (
        <Label x={px(mx + sx * 8)} y={px(my + sy * 13 + 5.5)} anchor={anchor} halo="ground">
          {value}
        </Label>
      )}
    </g>
  );
}

/** A thin line from a label to the thing it names. */
export function Leader({ points }: { points: readonly Point[] }) {
  return <polyline points={points.join(" ")} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />;
}

/** Words in Barlow at 16. `halo` names the ground, for a label crossing a line. */
export function Label({
  x,
  y,
  anchor = "start",
  muted = false,
  color,
  halo,
  children,
}: {
  x: number;
  y: number;
  anchor?: Anchor;
  muted?: boolean;
  color?: string;
  halo?: Ground;
  children: ReactNode;
}) {
  const inPieces = Array.isArray(children) ? children.length > 1 : typeof children === "object";
  return withHalo(halo, inPieces, color ?? (muted ? COLOR.ink2 : COLOR.ink), (fill, under) => (
    <text x={x} y={y} textAnchor={anchor} fill={fill} {...haloProps(under)}>
      {children}
    </text>
  ));
}

type TexProps = {
  x: number;
  y: number;
  anchor?: Anchor;
  color?: string;
  size?: number;
  halo?: Ground;
};

/** Math in STIX at 18, from input such as "|ψ⟩", "V_0" or "e^{iθ}". See tex.ts. */
export function Tex({
  x,
  y,
  anchor = "start",
  color = COLOR.ink,
  size = TEXT.math,
  halo,
  children,
}: TexProps & { children: string }) {
  const runs = parseTex(children);
  return withHalo(halo, runs.length > 1, color, (fill, under) => (
    <text x={x} y={y} textAnchor={anchor} fill={fill} style={{ fontFamily: "var(--serif)", fontSize: size }} {...haloProps(under)}>
      {runs.map((run, i) => {
        const before = runs[i - 1];
        // `dy` carries on to later glyphs, so each run moves from the last one.
        // `baseline-shift` would be simpler but Safari ignores it.
        const dy = px((run.shift - (before?.shift ?? 0)) * size);
        return (
          <tspan
            key={i}
            dy={dy || undefined}
            // A raised script needs air after a slanted letter.
            dx={dy < 0 && run.scale < 1 && before?.italic ? 1.5 : undefined}
            fontSize={run.scale === 1 ? undefined : px(size * run.scale)}
            fontStyle={run.italic ? "italic" : undefined}
          >
            {run.text}
          </tspan>
        );
      })}
    </text>
  ));
}

/** A ket. |0⟩ is blue and |1⟩ is red; every other state is ink. */
export function Ket({ label, color, ...props }: TexProps & { label: string }) {
  const own = label === "0" ? COLOR.zero : label === "1" ? COLOR.one : COLOR.ink;
  return <Tex {...props} color={color ?? own}>{`|${label}⟩`}</Tex>;
}

/** Outcome 0: top half blue. Outcome 1: bottom half red. */
export function StateDot({ cx, cy, r = 10, outcome }: { cx: number; cy: number; r?: number; outcome: 0 | 1 }) {
  return (
    <g>
      <path
        d={`M${cx - r} ${cy}a${r} ${r} 0 0 ${outcome === 0 ? 1 : 0} ${2 * r} 0Z`}
        fill={outcome === 0 ? COLOR.zero : COLOR.one}
      />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
    </g>
  );
}

/** A reference level such as an energy: dashed, named at its right end. */
export function LevelLine({
  x1,
  x2,
  y,
  label,
  ground = "ground",
}: {
  x1: number;
  x2: number;
  y: number;
  label?: string;
  ground?: Ground;
}) {
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
      {label && (
        <Label x={x2} y={y - 8} anchor="end" halo={ground}>
          {label}
        </Label>
      )}
    </g>
  );
}

/** A particle beam: thick, flat, no outline. `d` is any path. */
export function Beam({ d, color = COLOR.ink, narrow = false }: { d: string; color?: string; narrow?: boolean }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={narrow ? BEAM.narrow : BEAM.wide} />;
}

/** A magnet, barrier, screen or detector: flat yellow with its outline. */
export function ApparatusRect({
  x,
  y,
  width,
  height,
  label,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={COLOR.apparatus} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
      {label && (
        <Label x={x + width / 2} y={y + height / 2 + 5.5} anchor="middle" color={COLOR.edge}>
          {label}
        </Label>
      )}
    </g>
  );
}

/**
 * The measurement symbol, centred on (x, y): a square with a half dial. Filled
 * with its ground, or yellow when it is the gate being discussed.
 */
export function Meter({
  x,
  y,
  size = 40,
  ground = "panel",
  active = false,
}: {
  x: number;
  y: number;
  size?: number;
  ground?: Ground;
  active?: boolean;
}) {
  const u = size / 40;
  const ink = active ? COLOR.edge : COLOR.ink;
  return (
    <g stroke={ink} strokeWidth={STROKE.outline}>
      <rect x={x - size / 2} y={y - size / 2} width={size} height={size} fill={active ? COLOR.apparatus : COLOR[ground]} />
      <path d={`M${x - 12 * u} ${y + 8 * u}a${12 * u} ${12 * u} 0 0 1 ${24 * u} 0`} fill="none" />
      <line x1={x} y1={y + 8 * u} x2={x + 8 * u} y2={y - 11 * u} />
    </g>
  );
}
