"use client";

/**
 * One vector read in two bases. The vector stays put while a second basis turns,
 * and its perpendicular projections onto the turning axes are the new coordinates.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Handle } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Tex, type Point } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const V = { x: 1.4, y: 0.6 };
/* The data box holds every foot of a perpendicular for θ from 0 to 90 degrees. */
const BOX = { minX: -1.35, maxX: 1.85, minY: -0.8, maxY: 1.6 };
const px = (value: number) => Math.round(value * 100) / 100;
const two = (value: number) => formatValue(value, 2);
const limit = (degrees: number) => Math.min(90, Math.max(0, Math.round(degrees)));

const anchorFor = (dx: number) => (dx > 0.35 ? ("start" as const) : dx < -0.35 ? ("end" as const) : ("middle" as const));

export function RotatedBasis() {
  const [theta, setTheta] = useState(40);
  const t = (theta * Math.PI) / 180;
  const e1 = { x: Math.cos(t), y: Math.sin(t) };
  const e2 = { x: -Math.sin(t), y: Math.cos(t) };
  // Projections of v on the two rotated unit vectors.
  const a = V.x * e1.x + V.y * e1.y;
  const b = V.x * e2.x + V.y * e2.y;
  const said = `θ = ${theta} degrees, x′ = ${two(a)}, y′ = ${two(b)}`;

  const draw = ({ width }: Frame) => {
    const s = Math.min((width - 16) / (BOX.maxX - BOX.minX), 150);
    const height = Math.round((BOX.maxY - BOX.minY) * s) + 16;
    const ox = px(width / 2 - ((BOX.minX + BOX.maxX) / 2) * s);
    const oy = px(8 + BOX.maxY * s);
    const at = (x: number, y: number): Point => [px(ox + x * s), px(oy - y * s)];
    const origin: Point = [ox, oy];
    const v = at(V.x, V.y);
    const foot1 = at(a * e1.x, a * e1.y);
    const foot2 = at(b * e2.x, b * e2.y);
    const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };

    /* A full axis of the rotated basis, clipped to the data box. */
    const through = (d: { x: number; y: number }) => {
      const reach = (lo: number, hi: number, c: number) => (Math.abs(c) < 1e-9 ? Infinity : (c > 0 ? hi : lo) / c);
      const far = Math.min(reach(BOX.minX, BOX.maxX, d.x), reach(BOX.minY, BOX.maxY, d.y));
      const back = Math.min(reach(BOX.minX, BOX.maxX, -d.x), reach(BOX.minY, BOX.maxY, -d.y));
      return [at(-back * d.x, -back * d.y), at(far * d.x, far * d.y)];
    };

    /* The square that marks a right angle at a foot, inside the angle to v. */
    const corner = (foot: Point, length: number) => {
      const toO = Math.hypot(ox - foot[0], oy - foot[1]);
      const toV = Math.hypot(v[0] - foot[0], v[1] - foot[1]);
      if (toO < 12 || toV < 12 || length === 0) return null;
      const u = [((ox - foot[0]) / toO) * 9, ((oy - foot[1]) / toO) * 9];
      const w = [((v[0] - foot[0]) / toV) * 9, ((v[1] - foot[1]) / toV) * 9];
      return (
        <path
          d={`M${px(foot[0] + u[0])} ${px(foot[1] + u[1])}l${px(w[0])} ${px(w[1])}l${px(-u[0])} ${px(-u[1])}`}
          fill="none"
          {...axis}
        />
      );
    };

    /* A name set `out` pixels from a data point, along a data direction. */
    const name = (text: string, x: number, y: number, dx: number, dy: number, out: number) => {
      const [sx, sy] = at(x, y);
      return (
        <Tex x={px(sx + dx * out)} y={px(sy - dy * out + 6)} anchor={anchorFor(dx)} halo="ground">
          {text}
        </Tex>
      );
    };

    // x′ is named on the side of its axis away from v.
    const side = b > 0 ? -1 : 1;
    /* Near 0 and 90 degrees the turned axes lie along the standard ones, so the
       names of the two legs move in towards the origin, away from e_1. */
    const along = theta < 15 || theta > 75 ? 0.35 : 0.5;
    const tip2 = at(e2.x, e2.y);
    const [one, two_] = [through(e1), through(e2)];

    return {
      height,
      content: (
        <>
          <g opacity={0.45}>
            <line x1={4} y1={oy} x2={width - 4} y2={oy} {...axis} />
            <line x1={ox} y1={4} x2={ox} y2={height - 4} {...axis} />
          </g>
          <line x1={ox} y1={oy} x2={foot1[0]} y2={foot1[1]} stroke={COLOR.fill2} strokeWidth={9} />
          <line x1={ox} y1={oy} x2={foot2[0]} y2={foot2[1]} stroke={COLOR.fill2} strokeWidth={9} />
          <line x1={one[0][0]} y1={one[0][1]} x2={one[1][0]} y2={one[1][1]} {...axis} />
          <line x1={two_[0][0]} y1={two_[0][1]} x2={two_[1][0]} y2={two_[1][1]} {...axis} />

          <path d={`M${v}L${foot1}M${v}L${foot2}`} fill="none" {...axis} strokeDasharray={LEVEL_DASH} />
          {corner(foot1, a)}
          {corner(foot2, b)}

          {[at(1, 0), at(0, 1)].map((end, i) => (
            <g key={i}>
              <line
                x1={ox}
                y1={oy}
                x2={i === 0 ? end[0] - 11 : end[0]}
                y2={i === 0 ? end[1] : end[1] + 11}
                stroke={COLOR.ink}
                strokeWidth={STROKE.outline}
                strokeDasharray={LEVEL_DASH}
              />
              <Arrow from={[i === 0 ? end[0] - 11 : end[0], i === 0 ? end[1] : end[1] + 11]} to={end} width={STROKE.outline} />
            </g>
          ))}
          <Arrow from={origin} to={at(e1.x, e1.y)} />
          <Arrow from={origin} to={at(e2.x, e2.y)} />
          <Arrow from={origin} to={v} />
          <circle cx={ox} cy={oy} r={3} fill={COLOR.ink} />

          {name("e_1", 0.82, 0, 0, -1, 14)}
          {/* Near 90 degrees the drag ring sits at the tip of e_2, so its name drops. */}
          {name("e_2", 0, theta > 78 ? 0.6 : 0.9, -1, 0, 9)}
          {/* Past the handle, whose arrowheads take the room beside the tip. */}
          {name("e_1′", e1.x * (1 + 30 / s), e1.y * (1 + 30 / s), side * e2.x, side * e2.y, 14)}
          {/* Beyond its tip, except where the tip's own axis would run through it. */}
          {theta < 8 ? (
            <Tex x={px(tip2[0] + 8)} y={px(tip2[1] - 6)} halo="ground">
              e_2′
            </Tex>
          ) : theta > 82 ? (
            <Tex x={px(tip2[0] - 4)} y={px(tip2[1] - 10)} anchor="end" halo="ground">
              e_2′
            </Tex>
          ) : (
            name("e_2′", e2.x, e2.y, e2.x, e2.y, 18)
          )}
          {name("x′", a * along * e1.x, a * along * e1.y, side * e2.x, side * e2.y, 17)}
          {Math.abs(b) > 0.12 && name("y′", b * along * e2.x, b * along * e2.y, -e1.x, -e1.y, 15)}
          {name("v", V.x, V.y, 0.8, 0.6, 9)}

          <Handle
            x={at(e1.x, e1.y)[0]}
            y={at(e1.x, e1.y)[1]}
            around
            directions={[
              [-Math.sin(t), -Math.cos(t)],
              [Math.sin(t), Math.cos(t)],
            ]}
            label="Direction of the first rotated basis vector"
            min={0}
            max={90}
            now={theta}
            text={said}
            onDrag={([mx, my]) => setTheta(limit((Math.atan2(oy - my, mx - ox) * 180) / Math.PI))}
            onKey={(key, shift) => {
              const step = shift ? 10 : 1;
              const by = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step }[key];
              if (by !== undefined) setTheta(limit(theta + by));
              else if (key === "Home") setTheta(0);
              else if (key === "End") setTheta(90);
              else return false;
              return true;
            }}
          />
        </>
      ),
    };
  };

  return (
    <Figure panel className="not-prose max-w-xl">
      <FigureCanvas
        role="group"
        widths={[350, 504]}
        draw={draw}
        label={`A fixed vector v with coordinates 1.40 and 0.60 in the standard basis. A second basis is turned by ${theta} degrees, and dashed perpendiculars from v to its two axes mark the new coordinates: x′ = ${two(a)} and y′ = ${two(b)}.`}
      />
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 font-serif text-t2 tabular-nums">
        <dt>Standard basis</dt>
        <dd>
          (<i>x</i>, <i>y</i>) = (1.40, 0.60)
        </dd>
        <dt>Rotated basis</dt>
        <dd>
          (<i>x</i>′, <i>y</i>′) = ({two(a)}, {two(b)})
        </dd>
      </dl>
      <Slider className="mt-4" label="Rotation angle θ" value={theta} min={0} max={90} step={1} unit="°" onChange={setTheta} />
    </Figure>
  );
}
