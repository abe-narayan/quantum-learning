/**
 * One small drawing for each course in the list, of something that course
 * works through. Curves and bar heights come from the formulas. The row's
 * course name is the text equivalent, so the drawings are hidden from screen
 * readers.
 */
import type { ReactNode } from "react";
import { ApparatusRect, Arrow, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, EXTENSION_OPACITY, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const WIDTH = 112;
const HEIGHT = 72;

const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };
const curve = { fill: "none", stroke: COLOR.ink, strokeWidth: STROKE.curve };
const level = { ...axis, strokeDasharray: LEVEL_DASH };
const outline = { stroke: COLOR.edge, strokeWidth: STROKE.outline };

const round = (value: number) => Math.round(value * 100) / 100;

const path = (points: readonly Point[]) => `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}`;

/** A complex number as an arrow in the plane, with its angle. */
function complexPlane() {
  const [ox, oy] = [36, 58];
  const angle = (50 * Math.PI) / 180;
  const tip: Point = [round(ox + 56 * Math.cos(angle)), round(oy - 56 * Math.sin(angle))];
  const arc = (r: number): Point => [round(ox + r * Math.cos(angle)), round(oy - r * Math.sin(angle))];
  return (
    <>
      <line x1={8} y1={oy} x2={104} y2={oy} {...axis} />
      <line x1={ox} y1={6} x2={ox} y2={70} {...axis} />
      <path d={`M${ox + 20} ${oy}A20 20 0 0 0 ${arc(20)}`} fill="none" {...axis} />
      <Arrow from={[ox, oy]} to={tip} />
      <Tex x={tip[0] + 8} y={tip[1] + 10}>{"z"}</Tex>
      <Tex x={ox + 23} y={oy - 7}>{"θ"}</Tex>
    </>
  );
}

/** Stern-Gerlach screens: the classical band and the two spots that arrive. */
function screens() {
  return (
    <>
      <ApparatusRect x={8} y={4} width={42} height={64} />
      <ApparatusRect x={62} y={4} width={42} height={64} />
      <rect x={22} y={11} width={14} height={50} rx={7} fill={COLOR.classical} {...outline} />
      <circle cx={83} cy={19} r={8} fill={COLOR.zero} {...outline} />
      <circle cx={83} cy={53} r={8} fill={COLOR.one} {...outline} />
    </>
  );
}

/** The real part of a Gaussian wave packet. */
function wavePacket() {
  const points: Point[] = [];
  for (let u = -52; u <= 52; u += 1) {
    points.push([56 + u, 36 - 30 * Math.exp(-((u / 20) ** 2) / 2) * Math.cos((2 * Math.PI * u) / 17)]);
  }
  return (
    <>
      <line x1={4} y1={36} x2={108} y2={36} {...axis} />
      <path d={path(points)} {...curve} />
    </>
  );
}

/** A state projected onto a two-dimensional eigenspace (a degenerate outcome). */
function projection() {
  const origin: Point = [36, 56];
  const state: Point = [80, 7];
  const projected: Point = [80, 46];
  return (
    <>
      <path d="M6 66H78L106 36H34Z" fill={COLOR.fill} {...axis} />
      <line x1={state[0]} y1={state[1]} x2={projected[0]} y2={projected[1]} {...axis} opacity={EXTENSION_OPACITY} />
      <Arrow from={origin} to={projected} />
      <Arrow from={origin} to={state} />
      <circle cx={origin[0]} cy={origin[1]} r={3} fill={COLOR.ink} />
    </>
  );
}

/** The qubit 0.6|0⟩ + 0.8i|1⟩ on the Bloch sphere, seen from a little above x. */
function blochSphere() {
  const [cx, cy, r] = [46, 36, 24];
  const tilt = Math.asin(6 / r);
  const theta = 2 * Math.acos(0.6);
  // At φ = 90° the arrow lies in the y-z plane: y to the right, z up.
  const tip: Point = [round(cx + r * Math.sin(theta)), round(cy - r * Math.cos(theta) * Math.cos(tilt))];
  const pole = r * Math.cos(tilt);
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="none" {...axis} />
      <path d={`M${cx - r} ${cy}a${r} 6 0 0 1 ${2 * r} 0`} fill="none" {...axis} opacity={EXTENSION_OPACITY} />
      <path d={`M${cx - r} ${cy}a${r} 6 0 0 0 ${2 * r} 0`} fill="none" {...axis} />
      <line x1={cx} y1={cy - pole} x2={cx} y2={cy + pole} {...axis} />
      <Arrow from={[cx, cy]} to={tip} />
      <circle cx={cx} cy={round(cy - pole)} r={3} fill={COLOR.zero} />
      <circle cx={cx} cy={round(cy + pole)} r={3} fill={COLOR.one} />
      <Tex x={cx + 10} y={13} color={COLOR.zero}>
        {"|0⟩"}
      </Tex>
      <Tex x={cx + 10} y={68} color={COLOR.one}>
        {"|1⟩"}
      </Tex>
    </>
  );
}

/** The circuit that makes a Bell pair: a Hadamard, then a CNOT. */
function bellCircuit() {
  return (
    <>
      <path d="M4 21H108M4 53H108" {...axis} />
      <rect x={22} y={8} width={26} height={26} fill={COLOR.page} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <Label x={35} y={26.5} anchor="middle">
        H
      </Label>
      <path d="M80 21V64" {...axis} strokeWidth={STROKE.outline} />
      <circle cx={80} cy={21} r={5} fill={COLOR.ink} />
      <circle cx={80} cy={53} r={11} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <path d="M69 53H91" {...axis} strokeWidth={STROKE.outline} />
    </>
  );
}

/** The CHSH value against the angle between settings, over the classical limit 2. */
function chsh() {
  const y = (s: number) => 62 - 18.5 * s;
  const points: Point[] = [];
  for (let i = 0; i <= 60; i += 1) {
    const angle = (i / 60) * (Math.PI / 2);
    points.push([24 + (i / 60) * 84, y(3 * Math.cos(angle) - Math.cos(3 * angle))]);
  }
  return (
    <>
      <path d="M24 4V62H108" fill="none" {...axis} />
      <line x1={24} y1={y(2)} x2={108} y2={y(2)} {...level} />
      <Label x={10} y={y(2) + 5.5}>
        2
      </Label>
      <path d={path(points)} {...curve} />
    </>
  );
}

/** Grover's search over 8 items: the amplitudes after one round, and the even
 *  start as a dashed level. */
function grover() {
  const theta = Math.asin(1 / Math.sqrt(8));
  const height = (amplitude: number) => round(60 * amplitude);
  const even = 66 - height(Math.sin(theta));
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const h = height(i === 5 ? Math.sin(3 * theta) : Math.cos(3 * theta) / Math.sqrt(7));
        return <rect key={i} x={5 + 13 * i} y={66 - h} width={9} height={h} fill={COLOR.ink} />;
      })}
      <line x1={2} y1={66} x2={110} y2={66} {...axis} />
      <line x1={2} y1={even} x2={110} y2={even} {...level} />
    </>
  );
}

export const COURSE_FIGURES: Record<string, () => ReactNode> = {
  "mathematical-foundations": complexPlane,
  "classical-to-quantum": screens,
  "wave-mechanics": wavePacket,
  "operators-observables-measurement": projection,
  "qubits-and-quantum-states": blochSphere,
  "quantum-gates-and-circuits": bellCircuit,
  "entanglement-and-measurement": chsh,
  "quantum-algorithms-i": grover,
};

export function CourseFigure({ course, className }: { course: string; className?: string }) {
  const draw = COURSE_FIGURES[course];
  return (
    <svg
      className={className}
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
      fill={COLOR.ink}
    >
      {draw?.()}
    </svg>
  );
}
