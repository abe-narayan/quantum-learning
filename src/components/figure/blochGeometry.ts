/**
 * The geometry of the Bloch sphere: the camera, turns about an axis, and the
 * way back from a point on screen to a state. No React, so server code and
 * tests can use it.
 *
 * A state is its Bloch vector (x, y, z), of length 1 when pure and shorter when
 * mixed. |0⟩ is +z, |+⟩ is +x and |+i⟩ is +y. Angles are radians.
 */
export type Vec3 = readonly [x: number, y: number, z: number];

/** A turn about an axis, right-hand rule, starting from `from`. */
export type Turn = {
  from: Vec3;
  axis: Vec3;
  angle: number;
  /** A gate name, used in "axis of H". */
  name?: string;
};

const H = Math.SQRT1_2;

export const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] } as const satisfies Record<string, Vec3>;

/** Each gate as the turn it makes on the sphere (its overall phase does not move the arrow). */
export const GATE_TURNS = {
  X: { axis: AXES.x, angle: Math.PI, name: "X" },
  Y: { axis: AXES.y, angle: Math.PI, name: "Y" },
  Z: { axis: AXES.z, angle: Math.PI, name: "Z" },
  H: { axis: [H, 0, H], angle: Math.PI, name: "H" },
  S: { axis: AXES.z, angle: Math.PI / 2, name: "S" },
  T: { axis: AXES.z, angle: Math.PI / 4, name: "T" },
} as const satisfies Record<string, Omit<Turn, "from">>;

export const NAMED_STATES = [
  { name: "0", at: [0, 0, 1] },
  { name: "1", at: [0, 0, -1] },
  { name: "+", at: [1, 0, 0] },
  { name: "−", at: [-1, 0, 0] },
  { name: "+i", at: [0, 1, 0] },
  { name: "−i", at: [0, -1, 0] },
] as const satisfies readonly { name: string; at: Vec3 }[];

export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);

/** `v` turned by `angle` about `axis` (Rodrigues' formula). */
export function rotate(v: Vec3, axis: Vec3, angle: number): Vec3 {
  const n = scale(axis, 1 / length(axis));
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const k = dot(n, v) * (1 - c);
  return [
    v[0] * c + (n[1] * v[2] - n[2] * v[1]) * s + n[0] * k,
    v[1] * c + (n[2] * v[0] - n[0] * v[2]) * s + n[1] * k,
    v[2] * c + (n[0] * v[1] - n[1] * v[0]) * s + n[2] * k,
  ];
}

/**
 * The state after `turn`, and `turns` with this one added: the two props of
 * `Bloch`, so that the last arc always ends on the arrow.
 */
export function applyTurn(state: Vec3, turn: Omit<Turn, "from">, turns: readonly Turn[] = []) {
  return { state: rotate(state, turn.axis, turn.angle), turns: [...turns, { ...turn, from: state }] };
}

/** θ from |0⟩ and φ from +x toward +y. φ is 0 where it has no meaning. */
export function toAngles([x, y, z]: Vec3) {
  const r = Math.hypot(x, y, z);
  const theta = r < 1e-9 ? 0 : Math.acos(Math.min(1, Math.max(-1, z / r)));
  const phi = Math.hypot(x, y) < 1e-9 ? 0 : (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI);
  return { theta, phi };
}

export function fromAngles(theta: number, phi: number, r = 1): Vec3 {
  return [r * Math.sin(theta) * Math.cos(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(theta)];
}

/** Orthographic camera: screen right, screen up and the direction to the viewer. */
export type Camera = { right: Vec3; up: Vec3; toward: Vec3 };

export function camera(azimuthDeg = 30, elevationDeg = 18): Camera {
  const a = (azimuthDeg * Math.PI) / 180;
  const e = (elevationDeg * Math.PI) / 180;
  const [ca, sa, ce, se] = [Math.cos(a), Math.sin(a), Math.cos(e), Math.sin(e)];
  return { right: [-sa, ca, 0], up: [-se * ca, -se * sa, ce], toward: [ce * ca, ce * sa, se] };
}

/** In sphere radii: `x` to the right, `y` down the screen, `depth` toward the viewer. */
export function project(v: Vec3, cam: Camera) {
  return { x: dot(v, cam.right), y: -dot(v, cam.up), depth: dot(v, cam.toward) };
}

/**
 * The point of the unit sphere under a screen point (same units as `project`),
 * on the near hemisphere (`side` 1) or the far one (-1). Past the rim the
 * point carries on round to the other side, so a drag can reach every state.
 */
export function unproject(x: number, y: number, side: 1 | -1, cam: Camera): Vec3 {
  let rho = Math.hypot(x, y);
  let s: number = side;
  if (rho > 1) {
    const back = Math.max(0, 2 - rho);
    x *= back / rho;
    y *= back / rho;
    rho = back;
    s = -s;
  }
  const d = s * Math.sqrt(Math.max(0, 1 - rho * rho));
  const axis = (i: 0 | 1 | 2) => x * cam.right[i] - y * cam.up[i] + d * cam.toward[i];
  const v: Vec3 = [axis(0), axis(1), axis(2)];
  return scale(v, 1 / length(v));
}

/** A direction within `degrees` of a named state becomes that state. */
export function snapToNamed(v: Vec3, degrees = 5): Vec3 {
  const limit = Math.cos((degrees * Math.PI) / 180) * length(v);
  return NAMED_STATES.find((s) => dot(v, s.at) > limit)?.at ?? v;
}

/**
 * One arrow-key press on the handle: up and down move θ, left and right move φ,
 * 5 degrees at a time (1 with Shift). `lastPhi` stands in for φ at a pole.
 * Returns null for any other key.
 */
export function keyStep(state: Vec3, key: string, shift: boolean, lastPhi: number) {
  const step = ((shift ? 1 : 5) * Math.PI) / 180;
  const move: Record<string, [theta: number, phi: number]> = {
    ArrowUp: [-step, 0],
    ArrowDown: [step, 0],
    ArrowLeft: [0, -step],
    ArrowRight: [0, step],
    Home: [-Math.PI, 0],
    End: [Math.PI, 0],
  };
  if (!Object.hasOwn(move, key)) return null;
  const now = toAngles(state);
  const atPole = Math.hypot(state[0], state[1]) < 1e-9;
  const theta = Math.min(Math.PI, Math.max(0, now.theta + move[key][0]));
  const phi = ((atPole ? lastPhi : now.phi) + move[key][1] + 2 * Math.PI) % (2 * Math.PI);
  return { state: fromAngles(theta, phi, length(state)), phi };
}
