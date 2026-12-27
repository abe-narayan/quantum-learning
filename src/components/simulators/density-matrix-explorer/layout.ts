/**
 * Where things go in the drawing, in pixels: the circle and the matrix for a
 * given width, and a place for each state's label that covers nothing else.
 */
import type { Point as Pixel } from "@/components/figure/marks";

export type Box = readonly [left: number, top: number, right: number, bottom: number];

/** Radius of the disc of a state with all the weight. */
const DISC = 36;
export const discRadius = (weight: number) => DISC * Math.sqrt(weight);

export const LABEL_HEIGHT = 20;

/** Drawing width from which the matrix sits beside the circle. */
const BESIDE = 640;
/** The column the matrix takes there. */
const COLUMN = 260;

export function layoutFor(width: number, tall: number) {
  if (width >= BESIDE) {
    const circle = width - COLUMN;
    const R = Math.min(188, circle / 2 - 84, tall / 2 - DISC - 30);
    const matrix: Pixel = [circle + COLUMN / 2 - 4, tall / 2];
    return { width, height: tall, R, cx: circle / 2, cy: tall / 2, matrix };
  }
  const R = Math.min(150, width / 2 - 78);
  const cy = R + DISC + 30;
  const matrix: Pixel = [width / 2, cy + R + DISC + 100];
  return { width, height: matrix[1] + 100, R, cx: width / 2, cy, matrix };
}

export type Layout = ReturnType<typeof layoutFor>;

export const boxAt = ([x, y]: Pixel, width: number, height: number): Box => [
  x - width / 2,
  y - height / 2,
  x + width / 2,
  y + height / 2,
];

export const overlaps = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const covers = ([x, y]: Pixel, radius: number, [left, top, right, bottom]: Box) =>
  Math.hypot(x - clamp(x, left, right), y - clamp(y, top, bottom)) < radius;

/** Baselines of the four named states, just clear of the largest disc on them. */
export function ketsOf({ cx, cy, R }: Layout) {
  const out = R + DISC;
  return [
    { label: "0", x: cx, y: cy - out - 7, anchor: "middle", box: boxAt([cx, cy - out - 13], 26, 22) },
    { label: "1", x: cx, y: cy + out + 19, anchor: "middle", box: boxAt([cx, cy + out + 13], 26, 22) },
    { label: "+", x: cx + out + 4, y: cy + 6, anchor: "start", box: boxAt([cx + out + 19, cy], 30, 22) },
    { label: "−", x: cx - out - 4, y: cy + 6, anchor: "end", box: boxAt([cx - out - 19, cy], 30, 22) },
  ] as const;
}

export type Placed = {
  /** The state's point on the rim. */
  at: Pixel;
  /** How far its disc, or the knob on it, reaches. */
  reach: number;
  /** Width of its label. */
  width: number;
};

/**
 * A center for the label of each state, outside the circle: the spot nearest its
 * state that covers no disc, named state, earlier label or anything in `taken`.
 */
export function placeLabels(states: readonly Placed[], layout: Layout, taken: readonly Box[]): Pixel[] {
  const { width, height, cx, cy, R } = layout;
  const filled = [...taken, ...ketsOf(layout).map((ket) => ket.box)];

  return states.map((state) => {
    const spots: { at: Pixel; cost: number }[] = [];
    for (const far of [R + DISC + 14, R + DISC + 36]) {
      for (let degrees = 0; degrees < 360; degrees += 5) {
        const angle = (degrees * Math.PI) / 180;
        const x = clamp(cx + far * Math.sin(angle), state.width / 2, width - state.width / 2);
        const y = clamp(cy - far * Math.cos(angle), LABEL_HEIGHT / 2, height - LABEL_HEIGHT / 2);
        /* Beside a named state rather than stacked beyond it, and of two spots
           equally near, the one on the right. */
        const stacked = far > R + DISC + 14 ? 8 : 0;
        spots.push({ at: [x, y], cost: Math.hypot(x - state.at[0], y - state.at[1]) + stacked - x / 1e6 });
      }
    }
    spots.sort((a, b) => a.cost - b.cost);
    const free = spots.find(({ at }) => {
      const label = boxAt(at, state.width, LABEL_HEIGHT);
      return !filled.some((other) => overlaps(label, other)) && !states.some((s) => covers(s.at, s.reach, label));
    });
    const at = (free ?? spots[0]).at;
    filled.push(boxAt(at, state.width, LABEL_HEIGHT));
    return at;
  });
}
