"use client";

/**
 * The four measurement axes of the standard CHSH setting as directions in the
 * x-z plane of the Bloch sphere, angles measured from z toward x, with the
 * four correlations E = cos(difference) beside them.
 */
import type { ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex, type Point } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const AXES = { a: 0, "a′": 90, b: 45, "b′": -45 } as const;
type Name = keyof typeof AXES;

/** The pairs in S, the last one with a minus sign. */
const PAIRS: readonly [Name, Name, 1 | -1][] = [
  ["a", "b", 1],
  ["a", "b′", 1],
  ["a′", "b", 1],
  ["a′", "b′", -1],
];

const correlation = (p: Name, q: Name) => Math.cos(((AXES[p] - AXES[q]) * Math.PI) / 180);
const S = PAIRS.reduce((sum, [p, q, sign]) => sum + sign * correlation(p, q), 0);

function draw({ width, narrow }: Frame) {
  const reach = narrow ? 120 : 140;
  // The arm along x and the name past its tip have to fit half the width.
  const L = Math.min(reach, width / 2 - 30);
  const cx = width / 2;
  // From `reach`, so the height doesn't change with the measured width.
  const cy = reach + 34;
  const at = (angle: number, r: number): Point => {
    const t = (angle * Math.PI) / 180;
    return [cx + r * Math.sin(t), cy - r * Math.cos(t)];
  };
  const arc = (from: number, to: number, r: number) => {
    const [x0, y0] = at(from, r);
    const [x1, y1] = at(to, r);
    return `M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  const degrees = (angle: number, r: number, text: string) => {
    const [x, y] = at(angle, r);
    return (
      <Label x={x} y={y + 5.5} anchor="middle" halo="ground">
        {text}
      </Label>
    );
  };

  return {
    height: cy + 30,
    content: (
      <>
        {(Object.entries(AXES) as [Name, number][]).map(([name, angle]) => {
          const [x, y] = at(angle, L + 18);
          const alice = name.startsWith("a");
          return (
            <g key={name}>
              <Arrow from={[cx, cy]} to={at(angle, L)} width={alice ? STROKE.curve : STROKE.line} />
              <Tex x={x} y={y + 6} anchor="middle">
                {name}
              </Tex>
            </g>
          );
        })}
        <g fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line}>
          <path d={arc(-45, 0, 44)} />
          <path d={arc(0, 45, 44)} />
          <path d={arc(45, 90, 44)} />
          <path d={arc(-45, 90, 92)} />
        </g>
        {degrees(-22.5, 62, "45°")}
        {degrees(22.5, 62, "45°")}
        {degrees(67.5, 62, "45°")}
        {degrees(22.5, 108, "135°")}
        <circle cx={cx} cy={cy} r={3} fill={COLOR.ink} />
      </>
    ),
  };
}

export function CHSHAxes({ caption }: { caption?: ReactNode }) {
  return (
    <Figure caption={caption} className="not-prose">
      <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
        <div className="w-full max-w-90">
          <FigureCanvas
            label="Four measurement axes from one point. Alice's a points up along z and a prime points right along x. Bob's b lies halfway between them and b prime lies 45 degrees to the left of z. The angle from a to b, from a to b prime and from b to a prime is 45 degrees each; from b prime to a prime it is 135 degrees."
            draw={draw}
            widths={[350, 360]}
          />
        </div>
        <ul className="font-serif text-t3 tabular-nums">
          {PAIRS.map(([p, q]) => (
            <li key={p + q}>
              <i>E</i>(<i>{p}</i>, <i>{q}</i>) = cos {Math.abs(AXES[p] - AXES[q])}° ={" "}
              {correlation(p, q) > 0 ? "+" : ""}
              {formatValue(correlation(p, q), 3)}
            </li>
          ))}
          <li className="mt-2 border-t border-ink pt-2">
            <i>S</i> = {formatValue(S, 3)}
          </li>
        </ul>
      </div>
    </Figure>
  );
}
