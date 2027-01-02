"use client";

import { useState } from "react";
import { Handle, Readouts, Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, ArrowHead, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/** The length of each of the three amplitudes, as in the lesson's worked example. */
const SIZE = 0.4;
const STEP = 5;

const radians = (deg: number) => (deg * Math.PI) / 180;
const px = (value: number) => Math.round(value * 100) / 100;
const wrap = (deg: number) => ((deg % 360) + 360) % 360;

type Segment = { a: Point; b: Point };

/** How far a point is from the line of an arrow, or from its tail if it has no length. */
function distanceFrom(p: Point, { a, b }: Segment) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 1) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / length;
}

/** Whether two arrows lie on one line and cover part of the same stretch of it. */
function overlaps(s: Segment, t: Segment) {
  const length = Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]);
  if (length < 1) return false;
  const ux = (t.b[0] - t.a[0]) / length;
  const uy = (t.b[1] - t.a[1]) / length;
  const off = (p: Point) => Math.abs((p[0] - t.a[0]) * uy - (p[1] - t.a[1]) * ux);
  if (off(s.a) > 3 || off(s.b) > 3) return false;
  const along = (p: Point) => (p[0] - t.a[0]) * ux + (p[1] - t.a[1]) * uy;
  const from = Math.min(along(s.a), along(s.b));
  const to = Math.max(along(s.a), along(s.b));
  return Math.min(to, length) - Math.max(from, 0) > 1;
}

/** The unit normal of an arrow that points up the screen (left for a vertical one). */
function normal({ a, b }: Segment): Point {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let x = (b[1] - a[1]) / length;
  let y = -(b[0] - a[0]) / length;
  if (y > 1e-6 || (Math.abs(y) <= 1e-6 && x > 0)) {
    x = -x;
    y = -y;
  }
  return [x, y];
}

const shifted = (s: Segment, by: number): Segment => {
  const [x, y] = normal(s);
  return { a: [px(s.a[0] + x * by), px(s.a[1] + y * by)], b: [px(s.b[0] + x * by), px(s.b[1] + y * by)] };
};

/**
 * Three amplitudes of length 0.4 added head to tail in the complex plane. The
 * first stays on the real axis; the reader turns the other two, or sets them to
 * the two sign patterns that real amplitudes allow.
 */
export function ThreeArrowSum() {
  const [phases, setPhases] = useState<readonly [number, number]>([0, 0]);
  const angles = [0, phases[0], phases[1]];
  const re = angles.reduce((sum, t) => sum + SIZE * Math.cos(radians(t)), 0);
  const im = angles.reduce((sum, t) => sum + SIZE * Math.sin(radians(t)), 0);
  const size = Math.hypot(re, im);
  const spoken = `the sum has length ${size.toFixed(2)} and squared length ${(size * size).toFixed(2)}`;

  const turn = (i: 0 | 1, deg: number) => {
    const next: [number, number] = [phases[0], phases[1]];
    next[i] = wrap(Math.round(deg / STEP) * STEP);
    if (next[i] !== phases[i]) setPhases(next);
  };

  const preset =
    phases[0] === 0 && phases[1] === 0 ? "same" : phases[0] === 0 && phases[1] === 180 ? "flipped" : "";

  function draw({ width, narrow }: Frame) {
    const unit = narrow ? 124 : 170;
    const rim = 1.2 * unit;
    const cx = width / 2;
    const cy = rim + 30;
    const at = (x: number, y: number): Point => [px(cx + unit * x), px(cy - unit * y)];

    let x = 0;
    let y = 0;
    const chain = angles.map((t): Segment => {
      const a = at(x, y);
      x += SIZE * Math.cos(radians(t));
      y += SIZE * Math.sin(radians(t));
      return { a, b: at(x, y) };
    });
    // An arrow that would hide an earlier one is drawn just beside it.
    const drawn: Segment[] = [];
    chain.forEach((s) => {
      let out = s;
      for (let k = 1; k < 3 && drawn.some((t) => overlaps(out, t)); k += 1) out = shifted(s, 16 * k);
      drawn.push(out);
    });
    /* An arrow with a later one beside it is named on its other side. */
    const covered = chain.map((s, i) => chain.some((t, j) => j > i && drawn[j] !== t && overlaps(t, s)));
    const whole: Segment = { a: at(0, 0), b: at(re, im) };
    // The sum is drawn below the arrows when they are so nearly straight that it would lie on them.
    const flat = chain.every((s) => distanceFrom(s.b, whole) < 14);
    const below = covered.some(Boolean) ? -38 : -22;
    const sum = flat || drawn.some((t) => overlaps(whole, t)) ? shifted(whole, below) : whole;
    /* Names go outward: arrow names away from the middle of the loop, "sum" on
       its far side from the arrows. */
    const middle: Point = [
      chain.reduce((total, s) => total + s.b[0], chain[0].a[0]) / 4,
      chain.reduce((total, s) => total + s.b[1], chain[0].a[1]) / 4,
    ];
    const side = (s: Segment) => {
      const [nx, ny] = normal(s);
      return nx * ((s.a[0] + s.b[0]) / 2 - middle[0]) + ny * ((s.a[1] + s.b[1]) / 2 - middle[1]);
    };
    const names = drawn.map((s, i): Point => {
      const [nx, ny] = normal(s);
      return side(s) < -2 || covered[i] ? [-nx, -ny] : [nx, ny];
    });
    const [nx, ny] = normal(sum);
    const [sx, sy] = side(sum) > 2 ? [nx, ny] : [-nx, -ny];
    const long = size * unit > 4;
    const head = 11;
    const back: Point = long
      ? [px(sum.b[0] - ((sum.b[0] - sum.a[0]) * head) / (size * unit)), px(sum.b[1] - ((sum.b[1] - sum.a[1]) * head) / (size * unit))]
      : sum.b;
    /* Each ψ sits a third of the way along its arrow, or farther along it where
       that would print over an earlier name. */
    const spots: { x: number; y: number; anchor: "middle" }[] = [];
    drawn.forEach((s, i) => {
      const beside = (share: number) => ({
        x: px(s.a[0] + (s.b[0] - s.a[0]) * share + names[i][0] * 16),
        y: px(s.a[1] + (s.b[1] - s.a[1]) * share + names[i][1] * 16 + 5.5),
        anchor: "middle" as const,
      });
      const free = [0.34, 0.66, 1].map(beside).find((at) => spots.every((p) => Math.abs(p.x - at.x) > 22 || Math.abs(p.y - at.y) > 17));
      spots.push(free ?? beside(0.34));
    });
    /* "sum" sits beside the middle of its arrow. Where that would print over a ψ,
       it moves along the arrow, across it, or, for a short one, farther off. */
    const sumSpot = (share: number, across: number): Point => [
      px(sum.a[0] + (sum.b[0] - sum.a[0]) * share + across * sx * 22),
      px(sum.a[1] + (sum.b[1] - sum.a[1]) * share + across * sy * 18 + 5.5),
    ];
    const places = [1, -1, 2, -2].flatMap((across) => [0.5, 0.75, 1, 0.25, 1.5, -0.5].map((share) => sumSpot(share, across)));
    const offNames = ([x, y]: Point) => spots.every((p) => Math.abs(p.x - x) > 32 || Math.abs(p.y - y) > 20);
    const sumName = places.find(offNames) ?? places[0];

    return {
      height: 2 * rim + 46,
      content: (
        <>
          <g stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35}>
            <line x1={cx - rim - 5} y1={cy} x2={cx + rim + 5} y2={cy} />
            <line x1={cx} y1={cy - rim} x2={cx} y2={cy + rim} />
          </g>
          <circle cx={cx} cy={cy} r={rim} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Label x={cx} y={cy - rim - 10} anchor="middle" muted>
            length 1.2: all three aligned
          </Label>
          <Label x={cx + rim + 7} y={cy + 5.5} muted>
            Re
          </Label>
          <Label x={cx + 8} y={cy - rim + 22} muted halo="panel">
            Im
          </Label>
          {drawn.map((s, i) => (
            <Arrow key={i} from={s.a} to={s.b} />
          ))}
          {long && (
            <g>
              <line
                x1={sum.a[0]}
                y1={sum.a[1]}
                x2={back[0]}
                y2={back[1]}
                stroke={COLOR.ink}
                strokeWidth={STROKE.curve}
                strokeDasharray="10 5"
              />
              <ArrowHead from={sum.a} tip={sum.b} />
              <Label x={sumName[0]} y={sumName[1]} anchor="middle" halo="panel">
                sum
              </Label>
            </g>
          )}
          <circle cx={cx} cy={cy} r={3} fill={COLOR.ink} />
          {spots.map((spot, i) => {
            // The halo is a copy underneath: on the text itself, the halo of the
            // subscript is painted over the right side of ψ.
            return (
              <g key={i}>
                <Tex {...spot} halo="panel" color={COLOR.panel}>
                  {`ψ_${i + 1}`}
                </Tex>
                <Tex {...spot}>{`ψ_${i + 1}`}</Tex>
              </g>
            );
          })}
          {([0, 1] as const).map((i) => {
            const s = drawn[i + 1];
            const t = radians(phases[i]);
            const knob = narrow ? 0.66 : 0.7;
            // The knob rides on the arrow, short of its head.
            const tail: Point = s.a;
            return (
              <Handle
                key={i}
                axis="both"
                x={px(s.a[0] + (s.b[0] - s.a[0]) * knob)}
                y={px(s.a[1] + (s.b[1] - s.a[1]) * knob)}
                arrows={[]}
                label={`Phase of amplitude ${i + 2}`}
                valueText={`${phases[i]} degrees, ${spoken}`}
                onMove={([mx, my]) => {
                  if (Math.hypot(mx - tail[0], my - tail[1]) < 4) return;
                  turn(i, (Math.atan2(tail[1] - my, mx - tail[0]) * 180) / Math.PI);
                }}
                onNudge={(dx, dy) => turn(i, (t * 180) / Math.PI - (dx + dy) * STEP)}
              />
            );
          })}
        </>
      ),
    };
  }

  return (
    <Figure
      panel
      className="not-prose"
      caption="Three amplitudes of length 0.4 added head to tail in the complex plane, drawn to scale; the dashed arrow is their sum. Arrows that would cover each other are drawn side by side. Drag the knob on the second or third arrow to turn it, or use the arrow keys. A sign is only the choice between 0° and 180°, which is what the two buttons set. The first arrow stays on the real axis, because only relative phases matter."
    >
      <div className="@container">
        <div className="flex flex-col gap-5 font-sans @min-[760px]:flex-row @min-[760px]:items-center">
          <div className="min-w-0 flex-1">
            <FigureCanvas
              shrink
              role="group"
              widths={[350, 480]}
              wideFrom={460}
              label={`Three arrows of length 0.4 added head to tail. The second is turned ${phases[0]} degrees and the third ${phases[1]} degrees from the first; ${spoken}.`}
              draw={draw}
            />
          </div>
          <div className="flex flex-col gap-4 @min-[760px]:w-64">
            <Segmented
              label="Sign patterns"
              value={preset}
              options={[
                { value: "same", label: "Signs + + +" },
                { value: "flipped", label: "Signs + + −" },
              ]}
              onChange={(value) => setPhases(value === "same" ? [0, 0] : [0, 180])}
            />
            <Readouts
              items={[
                {
                  label: (
                    <>
                      Turn of <i className="font-serif">ψ</i>
                      <sub>2</sub>
                    </>
                  ),
                  value: `${phases[0]}°`,
                },
                {
                  label: (
                    <>
                      Turn of <i className="font-serif">ψ</i>
                      <sub>3</sub>
                    </>
                  ),
                  value: `${phases[1]}°`,
                },
                { label: "Length of the sum", value: size.toFixed(2) },
                { label: "Intensity, |sum|²", value: (size * size).toFixed(2) },
                { label: "Classical sum", value: (3 * SIZE * SIZE).toFixed(2) },
              ]}
            />
          </div>
        </div>
      </div>
    </Figure>
  );
}
