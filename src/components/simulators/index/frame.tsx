/** Drawing parts shared by the pictures on /simulators. Server only. */
import type { ReactNode } from "react";
import { Label, StateDot } from "@/components/figure/marks";
import { COLOR, EXTENSION_OPACITY, STROKE, TEXT, TICK_LENGTH } from "@/components/figure/spec";
import type { BlochVector } from "@/lib/quantum/bloch";

export type Point = [number, number];

/** One decimal is a tenth of a pixel, and it keeps the page small. */
export const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Relative segments, which are about half the size of absolute ones. The steps
 * are taken between rounded points, so rounding errors do not add up.
 */
export function pathThrough(points: readonly (readonly [number, number])[]) {
  const tenths = points.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);
  const steps = tenths.slice(1).flatMap(([x, y], i) => [(x - tenths[i][0]) / 10, (y - tenths[i][1]) / 10]);
  return `M${tenths[0][0] / 10} ${tenths[0][1] / 10}l${steps.join(" ")}`;
}

/** Every picture is 308 by 236 at true size. */
export function Picture({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg width={308} height={236} viewBox="0 0 308 236" role="img" aria-label={label} className="mx-auto block">
      {children}
    </svg>
  );
}

export function Line({
  from,
  to,
  width = STROKE.line,
  faint = false,
  dashed = false,
}: {
  from: Point;
  to: Point;
  width?: number;
  faint?: boolean;
  dashed?: boolean;
}) {
  return (
    <line
      x1={round(from[0])}
      y1={round(from[1])}
      x2={round(to[0])}
      y2={round(to[1])}
      stroke={COLOR.ink}
      strokeWidth={width}
      strokeDasharray={dashed ? "6 4" : undefined}
      opacity={faint ? EXTENSION_OPACITY : undefined}
    />
  );
}

export function Curve({ d, width = STROKE.curve, fill = "none" }: { d: string; width?: number; fill?: string }) {
  return <path d={d} fill={fill} stroke={COLOR.ink} strokeWidth={width} strokeLinejoin="round" />;
}

/** A gate's letter is upright, unlike a variable. */
export function GateName({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fill={COLOR.ink} style={{ fontFamily: "var(--serif)", fontSize: TEXT.math }}>
      {children}
    </text>
  );
}

export function Dot({ at, r = 3 }: { at: Point; r?: number }) {
  return <circle cx={round(at[0])} cy={round(at[1])} r={r} fill={COLOR.ink} />;
}

/** The outcome symbol on a ground disc, so lines do not show through its empty half. */
export function Outcome({ at, outcome, r = 8 }: { at: Point; outcome: 0 | 1; r?: number }) {
  const cx = round(at[0]);
  const cy = round(at[1]);
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={COLOR.panel} />
      <StateDot cx={cx} cy={cy} r={r} outcome={outcome} />
    </>
  );
}

export function XTick({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <>
      <Line from={[x, y]} to={[x, y + TICK_LENGTH]} />
      <Label x={round(x)} y={y + 22} anchor="middle" muted>
        {label}
      </Label>
    </>
  );
}

export function YTick({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <>
      <Line from={[x - TICK_LENGTH, y]} to={[x, y]} />
      <Label x={x - 10} y={round(y + 5.5)} anchor="end" muted>
        {label}
      </Label>
    </>
  );
}

/** Orthographic view of a sphere from azimuth −60°, elevation 17°. */
export function sphereView(cx: number, cy: number, radius: number) {
  const a = -Math.PI / 3;
  const e = (17 * Math.PI) / 180;
  const project = ({ x, y, z }: BlochVector): Point => {
    const toward = x * Math.cos(a) + y * Math.sin(a);
    return [
      cx + radius * (-x * Math.sin(a) + y * Math.cos(a)),
      cy - radius * (z * Math.cos(e) - toward * Math.sin(e)),
    ];
  };
  return { cx, cy, radius, project };
}

/** Outline, equator (back half faint) and the polar axis. */
export function Sphere({ view }: { view: ReturnType<typeof sphereView> }) {
  const { cx, cy, radius, project } = view;
  // The equator's front half starts where its tangent points along the line of sight.
  const half = (from: number) =>
    pathThrough(
      Array.from({ length: 49 }, (_, i) => {
        const t = from + (Math.PI * i) / 48;
        return project({ x: Math.cos(t), y: Math.sin(t), z: 0 });
      })
    );
  const front = -Math.PI / 3 - Math.PI / 2;
  return (
    <>
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <Curve d={half(front)} width={STROKE.line} />
      <g opacity={0.4}>
        <Curve d={half(front + Math.PI)} width={STROKE.line} />
      </g>
      <Line from={project({ x: 0, y: 0, z: 1 })} to={project({ x: 0, y: 0, z: -1 })} faint />
    </>
  );
}
