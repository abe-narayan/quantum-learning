"use client";

import { useMemo, useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex, type Point } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * One family of paths for a free particle (m = 1) from x = 0 to x = 1 in one
 * unit of time: x(t) = t + a sin(pi t). Its action is 1/2 + pi^2 a^2 / 4, so
 * relative to the classical path (a = 0) each hand is turned by
 * pi^2 a^2 / (4 hbar). Adding the hands in order of a traces a Cornu spiral.
 */
const A_MAX = 1;
const SEGMENTS = 800;
const HBAR_MIN = 0.03;
const HBAR_MAX = 1;
const PATHS = Array.from({ length: 11 }, (_, i) => -A_MAX + (i * A_MAX) / 5);
const TIMES = Array.from({ length: 49 }, (_, i) => i / 48);
const HEIGHT = 300;

const path = (a: number, t: number) => t + a * Math.sin(Math.PI * t);
const line = (points: readonly Point[]) =>
  points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");

/** The running sum of the hands, as points of the complex plane. */
function chain(hbar: number) {
  const step = (2 * A_MAX) / SEGMENTS;
  const points: Point[] = [[0, 0]];
  let re = 0;
  let im = 0;
  for (let k = 0; k < SEGMENTS; k += 1) {
    const a = -A_MAX + (k + 0.5) * step;
    const angle = (Math.PI * Math.PI * a * a) / (4 * hbar);
    re += Math.cos(angle) * step;
    im += Math.sin(angle) * step;
    points.push([re, im]);
  }
  return points;
}

/** The paths whose hand is within half a turn of the classical one: |a| up to this. */
const halfTurn = (hbar: number) => Math.min(A_MAX, 2 * Math.sqrt(hbar / Math.PI));

function drawPaths(hbar: number, { width }: Frame) {
  const plot = plotFrame({
    width,
    height: HEIGHT,
    x: { name: "time t", domain: [0, 1], ticks: [0, 0.5, 1] },
    y: { name: "position x", domain: [-0.8, 1.8], ticks: [0, 1] },
  });
  const trace = (a: number) => TIMES.map((t): Point => [plot.x(t), plot.y(path(a, t))]);
  const edge = halfTurn(hbar);
  return {
    height: HEIGHT,
    content: (
      <>
        <path d={`${line([...trace(edge), ...trace(-edge).reverse()])}Z`} fill={COLOR.fill2} />
        <Axes plot={plot} zero={false} />
        {PATHS.map((a) => (
          <path
            key={a}
            d={line(trace(a))}
            fill="none"
            stroke={a === 0 ? COLOR.ink : COLOR.ink2}
            strokeWidth={a === 0 ? STROKE.curve : STROKE.line}
          />
        ))}
        <circle cx={plot.x(0)} cy={plot.y(0)} r={4} />
        <circle cx={plot.x(1)} cy={plot.y(1)} r={4} />
        <Tex x={plot.x(0.5)} y={plot.y(path(1, 0.5)) - 8} anchor="middle">
          a = 1
        </Tex>
        <Tex x={plot.x(0.5)} y={plot.y(path(-1, 0.5)) + 20} anchor="middle">
          a = −1
        </Tex>
      </>
    ),
  };
}

function drawSum(hbar: number, { width }: Frame) {
  const points = chain(hbar);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [low, high] = [Math.min(...ys), Math.max(...ys)];
  // One scale for both directions, with room around for the end labels.
  const scale = Math.min((width - 76) / (right - left), (HEIGHT - 76) / (high - low));
  const at = ([re, im]: Point): Point => [
    width / 2 + (re - (left + right) / 2) * scale,
    HEIGHT / 2 - (im - (low + high) / 2) * scale,
  ];
  const screen = points.map(at);
  const edge = halfTurn(hbar);
  const inside = screen.slice(
    Math.round(((A_MAX - edge) / (2 * A_MAX)) * SEGMENTS),
    Math.round(((A_MAX + edge) / (2 * A_MAX)) * SEGMENTS) + 1,
  );
  const start = screen[0];
  const end = screen[SEGMENTS];
  const middle = screen[SEGMENTS / 2];
  // The end labels stand clear of the line: below the first half, above the second.
  const under = Math.max(...screen.slice(0, SEGMENTS / 2).map((p) => p[1])) + 22;
  const over = Math.min(...screen.slice(SEGMENTS / 2).map((p) => p[1])) - 12;
  return {
    height: HEIGHT,
    content: (
      <>
        <path d={line(inside)} fill="none" stroke={COLOR.fill2} strokeWidth={16} strokeLinejoin="round" />
        <path d={line(screen)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <Arrow from={start} to={end} />
        <circle cx={middle[0]} cy={middle[1]} r={4} />
        <circle cx={start[0]} cy={start[1]} r={3} />
        <Tex x={start[0]} y={under} anchor="middle">
          a = −1
        </Tex>
        <Tex x={end[0]} y={over} anchor="middle">
          a = 1
        </Tex>
        <Tex x={middle[0] + 10} y={middle[1] + 20} halo="ground">
          a = 0
        </Tex>
        <Label x={0} y={16} muted>
          the hands, tip to tail
        </Label>
      </>
    ),
  };
}

export function PathPhasorSum() {
  const [hbar, setHbar] = useState(0.15);
  const edge = halfTurn(hbar);
  const counted =
    edge < A_MAX
      ? `paths with |a| up to ${edge.toFixed(2)}`
      : "every path in the family";
  const drawings = useMemo(
    () => ({
      paths: (frame: Frame) => drawPaths(hbar, frame),
      sum: (frame: Frame) => drawSum(hbar, frame),
    }),
    [hbar],
  );

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The paths are <i>x</i>(<i>t</i>) = <i>t</i> + <i>a</i> sin π<i>t</i>, with <i>a</i> from −1 to 1. Each gets
          one hand, all the same length, added tip to tail in order of <i>a</i>, and the arrow is their sum. Shading
          marks the paths whose hands are within half a turn of the classical one, in both drawings. One family with one
          number to vary stands in for all paths, in real time, and the drawing of the hands is rescaled to fit at each
          setting.
        </>
      }
    >
      <div className="@container">
        <div className="grid gap-x-8 gap-y-4 @min-[40rem]:grid-cols-2">
          <FigureCanvas
            label={`Sample paths from x = 0 to x = 1. Shaded around the straight path are those within half a turn of it: ${counted}.`}
            widths={[280, 420]}
            draw={drawings.paths}
          />
          <FigureCanvas
            label={`The hands added tip to tail at h-bar ${hbar.toFixed(2)}. The line is straightest at a = 0. The stretch within half a turn, made by ${counted}, carries the sum${edge < A_MAX ? ", and beyond it each end curls up" : ""}.`}
            widths={[280, 420]}
            draw={drawings.sum}
          />
        </div>
      </div>
      <p className="mt-2 text-center">
        Within half a turn of the classical path: <span className="font-semibold tabular-nums">{counted}</span>
      </p>
      <Slider
        label={
          <>
            <i className="font-serif">ħ</i>, natural units
          </>
        }
        value={hbar}
        min={HBAR_MIN}
        max={HBAR_MAX}
        step={0.01}
        onChange={setHbar}
        className="mx-auto mt-3 max-w-96"
      />
    </Figure>
  );
}
