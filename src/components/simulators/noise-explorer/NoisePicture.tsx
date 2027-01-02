"use client";

/**
 * The Bloch ball with the path the state has taken, and purity against the
 * number of steps. Both stop at the current step, so nothing ahead is shown.
 */
import { useState } from "react";
import { sphere, type Box } from "@/components/figure/Bloch";
import {
  AXES,
  dot,
  fromAngles,
  keyStep,
  project,
  rotate,
  snapToNamed,
  toAngles,
  unproject,
  type Vec3,
} from "@/components/figure/blochGeometry";
import { Handle } from "@/components/figure/Dial";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth, type Point } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { PICTURE_WIDTHS, usePictureHeight } from "../shared/SimulatorFrame";
import { MAX_STEPS, purityOf, purityText } from "./model";

/** The start state, in degrees: θ from |0⟩ and φ around z. */
export type Start = { theta: number; phi: number };

export const radians = (degrees: number) => (degrees * Math.PI) / 180;
const degrees = (value: number) => Math.round((value * 180) / Math.PI);

/* From this width the plot stands beside the ball. */
const SIDE = 660;
/* On a short screen it does so from a narrower box, with a ball that fits 260. */
const SIDE_WHEN_SHORT = 520;
const SHORT_RADIUS = 80;
/* Under the ball, the plot's axis name shares its first rows with the space
   beside |1⟩. Small enough that a phone shows Play under the picture. From 600
   (a server drawing width, so nothing jumps) the frame holds room for more. */
const STACKED_PLOT = 170;
const COLUMN_PLOT = 200;
const STACKED_OVERLAP = 26;
const STACKED_RADIUS = 122;

const overlaps = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const around = ([x, y]: Point, half: number): Box => [x - half, y - half, x + half, y + half];

/** Points along a drawn line, close enough that no word fits between two. */
function sample([x0, y0]: Point, [x1, y1]: Point): Point[] {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
  return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
}

const AXIS_ENDS: [Vec3, Vec3][] = [
  [[-1, 0, 0], [1.34, 0, 0]],
  [[0, -1, 0], [0, 1.3, 0]],
  [[0, 0, -1], [0, 0, 1.26]],
];

/**
 * A centre for a word near `at`, leaning away from the middle of the ball,
 * clear of `taken` and at least `reach` from the middle. Null if there is none.
 */
function beside(
  text: string,
  at: Point,
  middle: Point,
  taken: readonly Box[],
  sheet: { width: number; height: number },
  reach = 0,
): Point | null {
  const w = labelWidth(text) / 2 + 3;
  const out = Math.atan2(at[1] - middle[1], at[0] - middle[0] || 1);
  const spots = [30, 36, 42, 50, 58].flatMap((r) =>
    [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8].map((turn): Point => {
      const a = out + radians(22.5 * turn);
      return [at[0] + (r + w - 12) * Math.cos(a), at[1] + r * Math.sin(a)];
    }),
  );
  return (
    spots.find(([x, y]) => {
      const box: Box = [x - w, y - 10, x + w, y + 10];
      return (
        box[0] > 0 &&
        box[2] < sheet.width &&
        box[1] > 0 &&
        box[3] < sheet.height &&
        Math.hypot(x - middle[0], y - middle[1]) >= reach &&
        !taken.some((other) => overlaps(box, other))
      );
    }) ?? null
  );
}

export function NoisePicture({
  name,
  path,
  step,
  start,
  fixedPoint,
  onStart,
}: {
  /** The channel, as it is written on its button. */
  name: string;
  path: readonly Vec3[];
  step: number;
  start: Start;
  /** Where the arrow is heading, given once it has all but arrived. */
  fixedPoint: Vec3 | null;
  onStart: (next: Start) => void;
}) {
  const pictureHeight = usePictureHeight();
  // Which hemisphere a drag started on.
  const [hemisphere, setHemisphere] = useState<1 | -1>(1);
  const now = path[step];
  const from = path[0];
  const purity = path.map(purityOf);

  /** Takes a direction. At a pole φ has no value, so the last one is kept. */
  const startAt = (state: Vec3) => {
    const angles = toAngles(state);
    const pole = Math.hypot(state[0], state[1]) < 1e-6;
    onStart({ theta: degrees(angles.theta), phi: pole ? start.phi : degrees(angles.phi) });
  };

  const draw = ({ width }: Frame) => {
    // From this width the picture is 260 high only on a short screen.
    const short = width >= SIDE_WHEN_SHORT && pictureHeight(width) === 260;
    const side = short || width >= SIDE;
    // Below 760 a narrower ball column leaves the plot its width.
    const ballWidth = side ? (short ? 310 : width >= 760 ? 460 : 340) : width;
    const ball = sphere(
      { width: ballWidth },
      { state: now, chances: true, maxRadius: short ? SHORT_RADIUS : side ? undefined : STACKED_RADIUS, onPick: startAt },
      step === 0,
    );
    const stacked = width < 600 ? STACKED_PLOT : COLUMN_PLOT;
    const height = side ? Math.max(ball.height, pictureHeight(width)) : ball.height - STACKED_OVERLAP + stacked;
    const ballTop = side ? Math.round((height - ball.height) / 2) : 0;
    const plotHeight = side ? ball.height - 32 : stacked;
    const plot = plotFrame({
      width: side ? width - ballWidth - 8 : width - 24,
      height: plotHeight,
      at: side ? [ballWidth, Math.round((height - plotHeight) / 2)] : [12, ball.height - STACKED_OVERLAP],
      x: { name: "steps", domain: [0, MAX_STEPS], ticks: [0, 10, 20, 30, 40] },
      y: { name: "purity", domain: [0.5, 1], ticks: [0.5, 0.75, 1] },
    });

    const screen = (v: Vec3): Point => {
      const p = project(v, ball.cam);
      return [ball.cx + ball.R * p.x, ball.cy + ball.R * p.y];
    };
    const middle: Point = [ball.cx, ball.cy];
    const trail = path.slice(0, step + 1).map(screen);
    const knob = screen(from);
    const end = fixedPoint && screen(fixedPoint);
    // The rim and the equator, so that the words stay off them too.
    const lines = Array.from({ length: 72 }, (_, i) => {
      const t = radians(5 * i);
      return [
        screen([Math.cos(t), Math.sin(t), 0]),
        [ball.cx + ball.R * Math.cos(t), ball.cy + ball.R * Math.sin(t)] as const,
      ];
    }).flat();
    const taken: Box[] = [
      ...ball.labels.map((l) => l.box),
      ...[...trail, ...lines, ...sample(middle, screen(now))].map((p) => around(p, 3)),
      around(knob, 20),
      ...(end ? [around(end, 14)] : []),
    ];
    const axes = AXIS_ENDS.flatMap(([a, b]) => sample(screen(a), screen(b))).map((p) => around(p, 3));
    const sheet = { width: ballWidth, height: ball.height };
    // Never nearer the middle than the handle, where it would seem to name the origin.
    const reach = Math.hypot(knob[0] - middle[0], knob[1] - middle[1]);
    const startWord = step > 0 ? beside("start", knob, middle, [...taken, ...axes], sheet, reach) : null;
    if (startWord) taken.push(around(startWord, 16));
    // The ring means nothing without its name, so the thin axes give way if they must.
    const nameEnd = (clearOf: Box[]) => end && beside("fixed point", end, middle, clearOf, sheet);
    const endWord = nameEnd([...taken, ...axes]) ?? nameEnd(taken);

    // The arrowheads lie along the latitude circle and the meridian.
    const along = (to: Vec3): Point => {
      const [x, y] = screen(to);
      const l = Math.hypot(x - knob[0], y - knob[1]);
      return l < 1e-9 ? [1, 0] : [(x - knob[0]) / l, (y - knob[1]) / l];
    };
    const theta = radians(start.theta);
    const phi = radians(start.phi);
    const pole = start.theta === 0 || start.theta === 180;
    const directions: Point[] = pole
      ? [along(fromAngles(start.theta === 0 ? 0.02 : Math.PI - 0.02, phi))]
      : [
          along(rotate(from, AXES.z, 0.02)),
          along(rotate(from, AXES.z, -0.02)),
          along(fromAngles(theta + 0.02, phi)),
          along(fromAngles(theta - 0.02, phi)),
        ];

    return {
      height,
      content: (
        <>
          <g transform={`translate(0 ${ballTop})`}>
            {ball.drawing}
            <g data-path="state">
              {trail.length > 1 && (
                <polyline
                  points={trail.join(" ")}
                  fill="none"
                  stroke={COLOR.ink}
                  strokeWidth={STROKE.curve}
                  strokeLinejoin="round"
                />
              )}
              {trail.slice(1, -1).map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={3} fill={COLOR.ink} />
              ))}
            </g>
            {end && (
              <circle cx={end[0]} cy={end[1]} r={13} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
            )}
            {endWord && (
              <Label x={endWord[0]} y={endWord[1] + 5} anchor="middle" halo="ground">
                fixed point
              </Label>
            )}
            {startWord && (
              <Label x={startWord[0]} y={startWord[1] + 5} anchor="middle" halo="ground">
                start
              </Label>
            )}
            <Handle
              x={knob[0]}
              y={knob[1]}
              around={pole}
              directions={directions}
              label="Start state"
              min={0}
              max={180}
              now={start.theta}
              text={`${start.theta} degrees from 0, ${start.phi} degrees around z`}
              onGrab={() => setHemisphere(dot(from, ball.cam.toward) < 0 ? -1 : 1)}
              onDrag={([x, y]) => {
                const picked = unproject(
                  (x - ball.cx) / ball.R,
                  (y - ball.cy) / ball.R,
                  hemisphere,
                  ball.cam,
                );
                startAt(snapToNamed(picked));
              }}
              onKey={(key, shift) => {
                const moved = keyStep(from, key, shift, phi);
                if (!moved) return false;
                onStart({ theta: degrees(toAngles(moved.state).theta), phi: degrees(moved.phi) % 360 });
                return true;
              }}
            />
            {/* After the handle, so that it is the first stop for Tab. */}
            {ball.keys}
          </g>
          <Axes plot={plot} />
          <g data-curve="purity">
            <Curve plot={plot} data={purity.slice(0, step + 1).map((value, i): Point => [i, value])} />
          </g>
          <Dots plot={plot} points={[[step, purity[step]]]} />
        </>
      ),
    };
  };

  return (
    <FigureCanvas
      role="group"
      widths={PICTURE_WIDTHS}
      label={`${name}: the state's path in the Bloch ball over ${step} step${step === 1 ? "" : "s"}, and its purity, now ${purityText(purity[step])}.`}
      draw={draw}
    />
  );
}
