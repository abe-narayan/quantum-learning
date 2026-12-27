"use client";

/**
 * The QFT's sum for one outcome k over one residue class of x, drawn as arrows
 * head to tail: exp(2πi x k / 2^t) for x = 0, r, 2r, … below 2^t. At a multiple
 * of 2^t / r they line up; at any other k they close and the sum is zero.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Dimension, type Point } from "@/components/figure/marks";
import { COLOR } from "@/components/figure/spec";

/** The running sum of the arrows, starting at 0, with up positive. */
export function phasorPath(k: number, r: number, size: number): Point[] {
  const path: Point[] = [[0, 0]];
  for (let x = 0; x < size; x += r) {
    const angle = (2 * Math.PI * ((x * k) % size)) / size;
    const [px, py] = path[path.length - 1];
    path.push([px + Math.cos(angle), py + Math.sin(angle)]);
  }
  return path;
}

export function PeriodPhasors({ t, r, initial }: { t: number; r: number; initial: number }) {
  const [k, setK] = useState(initial);
  const size = 2 ** t;
  const terms = size / r;
  const aligned = k % terms === 0;
  const length = aligned ? terms : 0;
  const summary = aligned
    ? `k = ${k} is a multiple of ${terms}: all ${terms} arrows point the same way and their sum has length ${length}.`
    : `k = ${k} is not a multiple of ${terms}: the ${terms} arrows close on their starting point and their sum is zero.`;

  const draw = ({ width }: Frame) => {
    /* The longest chain is the straight one, `terms` long; the widest closed one
       is the regular polygon of side 1. */
    const unit = Math.min(36, (width - 24) / terms);
    const widest = 1 / Math.sin(Math.PI / terms);
    const height = Math.ceil(widest * unit) + 62;
    const path = phasorPath(k, r, size);
    const xs = path.map((p) => p[0]);
    const ys = path.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const middle = (height - 40) / 2 + 6;
    const at = ([x, y]: Point): Point => [width / 2 + (x - cx) * unit, middle - (y - cy) * unit];
    const points = path.map(at);
    return {
      height,
      content: (
        <>
          {points.slice(1).map((to, i) => (
            <Arrow key={i} from={points[i]} to={to} />
          ))}
          <circle cx={points[0][0]} cy={points[0][1]} r={5} fill={COLOR.ink} />
          {aligned ? (
            <Dimension from={[points[0][0], middle + 24]} to={[points[points.length - 1][0], middle + 24]} value={`sum = ${length}`} />
          ) : (
            <text x={width / 2} y={height - 8} textAnchor="middle">
              the path closes: sum = 0
            </text>
          )}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption={`One arrow for each x = 0, ${r}, ${2 * r}, …, ${size - r}, turned by the angle 2πxk/${size} and laid head to tail from the dot. These are the terms that share one value in the work register. The other classes of x give the same shape turned by a fixed angle. Where the path retraces itself, arrows lie on top of one another.`}
    >
      <FigureCanvas label={summary} draw={draw} />
      <Slider
        className="mt-4 max-w-md font-sans"
        label="Outcome k"
        value={k}
        min={0}
        max={size - 1}
        step={1}
        onChange={setK}
      />
      <p className="sr-only" role="status">
        {summary}
      </p>
    </Figure>
  );
}
