"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

type Vec = readonly [number, number, number];
type Turn = "x" | "y";

/* A quarter turn, counterclockwise seen from the positive end of the axis. */
const turned = ([x, y, z]: Vec, axis: Turn): Vec => (axis === "x" ? [x, -z, y] : [z, y, -x]);

/* The viewer: x comes out towards the lower left, y runs right, z up. */
const AZIMUTH = (25 * Math.PI) / 180;
const ELEVATION = (25 * Math.PI) / 180;
const RIGHT: Vec = [-Math.sin(AZIMUTH), Math.cos(AZIMUTH), 0];
const UP: Vec = [-Math.sin(ELEVATION) * Math.cos(AZIMUTH), -Math.sin(ELEVATION) * Math.sin(AZIMUTH), Math.cos(ELEVATION)];
const TOWARD: Vec = [Math.cos(ELEVATION) * Math.cos(AZIMUTH), Math.cos(ELEVATION) * Math.sin(AZIMUTH), Math.sin(ELEVATION)];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* Half sizes of the closed book, lying flat with the cover up and the spine at -x. */
const HALF: Vec = [0.55, 0.8, 0.18];

type Face = { name: "cover" | "back" | "spine" | "page"; normal: Vec; corners: Vec[] };

function face(name: Face["name"], axis: 0 | 1 | 2, side: 1 | -1): Face {
  const [u, v] = [0, 1, 2].filter((i) => i !== axis);
  const corner = (a: number, b: number) => {
    const p = [0, 0, 0];
    p[axis] = side * HALF[axis];
    p[u] = a * HALF[u];
    p[v] = b * HALF[v];
    return p as unknown as Vec;
  };
  const normal = [0, 0, 0];
  normal[axis] = side;
  return { name, normal: normal as unknown as Vec, corners: [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)] };
}

const FACES = [
  face("cover", 2, 1),
  face("back", 2, -1),
  face("spine", 0, -1),
  face("page", 0, 1),
  face("page", 1, 1),
  face("page", 1, -1),
];

/* The title label on the cover, so that the top of the book can be told from its foot. */
const TITLE: Vec[] = [
  [-0.3, 0.2, 0.18],
  [0.3, 0.2, 0.18],
  [0.3, 0.6, 0.18],
  [-0.3, 0.6, 0.18],
];

function Book({ cx, cy, s, turns }: { cx: number; cy: number; s: number; turns: readonly Turn[] }) {
  const turn = (p: Vec) => turns.reduce(turned, p);
  const at = (p: Vec): Point => [Math.round((cx + s * dot(p, RIGHT)) * 100) / 100, Math.round((cy - s * dot(p, UP)) * 100) / 100];
  const path = (corners: Vec[]) => `M${corners.map((p) => at(turn(p))).join("L")}Z`;
  const last = turns.at(-1);
  return (
    <g>
      {(["x", "y", "z"] as const).map((name, i) => {
        const end = [0, 0, 0];
        end[i] = i === 2 ? 1.15 : 1.25;
        const [x, y] = at(end as unknown as Vec);
        const bold = name === last;
        return (
          <g key={name}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke={COLOR.ink} strokeWidth={bold ? STROKE.curve : STROKE.line} />
            <Tex x={x + (name === "x" ? -6 : name === "y" ? 4 : 0)} y={y + (name === "z" ? -5 : name === "x" ? 14 : 6)} anchor={name === "x" ? "end" : name === "z" ? "middle" : "start"}>
              {name}
            </Tex>
          </g>
        );
      })}
      {FACES.filter((f) => dot(turn(f.normal), TOWARD) > 1e-6).map((f, i) => (
        <g key={i} stroke={COLOR.ink} strokeWidth={STROKE.outline} strokeLinejoin="round">
          <path d={path(f.corners)} fill={COLOR.ground} />
          <path d={path(f.corners)} fill={f.name === "spine" ? COLOR.ink : f.name === "page" ? "none" : COLOR.fill2} fillOpacity={f.name === "spine" ? 0.55 : 1} />
          {f.name === "cover" && <path d={path(TITLE)} fill={COLOR.ground} />}
        </g>
      ))}
    </g>
  );
}

const ROWS: { name: string; order: readonly Turn[] }[] = [
  { name: "about x first, then about y", order: ["x", "y"] },
  { name: "about y first, then about x", order: ["y", "x"] },
];

const LABEL =
  "A closed book turned a quarter turn about two axes, in both orders. It starts lying flat with its cover up. Turned about x and then about y, it ends standing with its spine on top and the cover on the left, out of sight. Turned about y and then about x, it ends standing upright with the cover facing forward.";

/** Two quarter turns do not commute: the same two turns of a book in both orders. */
export function BookTurns() {
  function draw({ width, narrow }: Frame) {
    const cell = width / 3;
    const s = Math.min(62, cell * 0.35);
    const rowHeight = Math.round(2.5 * s) + 62;
    return {
      height: 2 * rowHeight,
      content: ROWS.map((row, r) => {
        const top = r * rowHeight;
        const cy = top + 36 + 1.3 * s;
        return (
          <g key={row.name}>
            <Label x={0} y={top + 18}>
              {row.name}
            </Label>
            {[0, 1, 2].map((step) => {
              const cx = cell * (step + 0.5);
              return (
                <g key={step}>
                  <Book cx={cx} cy={cy} s={s} turns={row.order.slice(0, step)} />
                  <Label x={cx} y={top + rowHeight - 8} anchor="middle" muted>
                    {step === 0 ? "start" : `${narrow ? "" : step === 1 ? "turned " : "then "}about ${row.order[step - 1]}`}
                  </Label>
                </g>
              );
            })}
          </g>
        );
      }),
    };
  }

  return (
    <Figure
      className="not-prose"
      caption="A closed book given two quarter turns, each counterclockwise seen from the end of its axis. The spine is dark and the cover has a label. The same two turns in the other order leave the book in a different position."
    >
      <FigureCanvas shrink label={LABEL} draw={draw} />
    </Figure>
  );
}
