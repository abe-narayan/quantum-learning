"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/** Target phase e^{−iθ/2} for θ = 1, and the accuracy ε that sets the cap. */
const THETA = 1;
const EPSILON = 0.3;
const Z = [Math.cos(THETA / 2), -Math.sin(THETA / 2)] as const;
const REACH = 1 - (EPSILON * EPSILON) / 2;

/**
 * The points u = (a + bω + cω² + dω³)/√2^k with ω = e^{iπ/4} and |u| ≤ 1
 * whose conjugate under √2 → −√2 also has modulus at most 1, which is what a
 * completion to a unitary needs. Returned with a flag for those inside the cap
 * Re(u z̄) ≥ 1 − ε²/2.
 */
function ringPoints(k: number) {
  const h = Math.SQRT1_2;
  const scale = Math.SQRT2 ** k;
  const reach = 2 * (Math.ceil(scale) + 1);
  const seen = new Map<string, { x: number; y: number; inside: boolean }>();
  for (let a = -reach; a <= reach; a++) {
    for (let c = -reach; c <= reach; c++) {
      for (let b = -reach; b <= reach; b++) {
        for (let d = -reach; d <= reach; d++) {
          const x = (a + (b - d) * h) / scale;
          const y = (c + (b + d) * h) / scale;
          if (x * x + y * y > 1 + 1e-12) continue;
          const cx = (a - (b - d) * h) / scale;
          const cy = (c - (b + d) * h) / scale;
          if (cx * cx + cy * cy > 1 + 1e-12) continue;
          seen.set(`${a},${b},${c},${d}`, { x, y, inside: x * Z[0] + y * Z[1] >= REACH - 1e-12 });
        }
      }
    }
  }
  return [...seen.values()];
}

type Point = ReturnType<typeof ringPoints>[number];

function draw(points: Point[], { width }: Frame) {
  const size = Math.min(width, 430);
  const r = size / 2 - 22;
  const cx = size / 2;
  const cy = r + 14;
  // Rounded so that server and browser print the same attributes.
  const round = (v: number) => Math.round(v * 100) / 100;
  const px = (x: number) => round(cx + x * r);
  const py = (y: number) => round(cy - y * r);
  // The ends of the chord that bounds the cap.
  const half = Math.acos(REACH);
  const angle = Math.atan2(Z[1], Z[0]);
  const end = (turn: number) => `${px(Math.cos(angle + turn))} ${py(Math.sin(angle + turn))}`;
  const radius = points.length > 1500 ? 1.1 : points.length > 300 ? 1.6 : 2.6;

  return {
    height: 2 * r + 28,
    content: (
      <>
        <path d={`M${end(half)}A${r} ${r} 0 0 1 ${end(-half)}Z`} fill={COLOR.fill2} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line x1={px(-1)} y1={py(0)} x2={px(1)} y2={py(0)} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35} />
        <line x1={px(0)} y1={py(-1)} x2={px(0)} y2={py(1)} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35} />
        {points.map((p, i) =>
          p.inside ? null : <circle key={i} cx={px(p.x)} cy={py(p.y)} r={radius} fill={COLOR.ink2} />,
        )}
        <Arrow from={[cx, cy]} to={[px(Z[0]), py(Z[1])]} width={STROKE.curve} />
        {points.map((p, i) =>
          p.inside ? (
            <circle key={i} cx={px(p.x)} cy={py(p.y)} r={4} fill={COLOR.ink} stroke={COLOR.panel} strokeWidth={1} />
          ) : null,
        )}
        <Tex x={px(Z[0] * 1.08)} y={py(Z[1] * 1.08) + 8}>
          z
        </Tex>
        <Label x={px(1) + 6} y={py(0) + 5}>
          1
        </Label>
        <Label x={px(0) + 6} y={py(1) + 18} halo="panel">
          i
        </Label>
      </>
    ),
  };
}

export function RingCandidates() {
  const [k, setK] = useState(3);
  const points = ringPoints(k);
  const inside = points.filter((p) => p.inside).length;

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The unit disk of the complex plane; the arrow is the target <var>z</var> = <var>e</var>
          <sup>−iθ/2</sup> for <var>θ</var> = 1. The shaded cap is where an entry{" "}
          <var>u</var> would give an error of at most <var>ε</var> = 0.3, a coarse value chosen so the cap can be seen. Dots
          are the ring points with denominator √2<sup>k</sup> that stay in the disk when √2 is changed to −√2, as every
          entry of a Clifford+T unitary must; the large ones are in the cap. From <var>k</var> = 3 on, some dots pass
          this test and still cannot be completed to a unitary.
        </>
      }
    >
      <FigureCanvas
        label={`The unit disk with an arrow to the target phase and a thin shaded cap around it. For k = ${k} there are ${points.length} ring points, ${inside} of them inside the cap.`}
        widths={[310, 430]}
        draw={(frame) => draw(points, frame)}
        className="mx-auto max-w-[430px]"
      />
      <Slider
        label={
          <>
            Denominator exponent <var className="font-serif">k</var>
          </>
        }
        value={k}
        min={0}
        max={5}
        step={1}
        onChange={setK}
        className="mt-2 max-w-md"
      />
      <p className="mt-2 font-sans text-t2" aria-live="polite">
        {points.length.toLocaleString("en-US")} points, <span className="font-semibold">{inside}</span> in the cap
      </p>
    </Figure>
  );
}
