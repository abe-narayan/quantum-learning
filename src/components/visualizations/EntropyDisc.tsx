"use client";

/**
 * The x-z plane of the Bloch ball with circles of constant entropy, and two
 * states with the same diagonal: diag(0.9, 0.1) inside and a pure state on the
 * rim. S = H((1 + r) / 2), where r is the distance from the centre.
 */
import type { ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Ket, Label, labelWidth, Leader, Tex } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const entropy = (r: number) => {
  const p = (1 + r) / 2;
  return [p, 1 - p].reduce((s, q) => (q > 0 ? s - q * Math.log2(q) : s), 0);
};

/** ρ₁ = diag(0.9, 0.1) and ρ₂ = [[0.9, 0.3], [0.3, 0.1]] as (x, z). */
const RHO_1 = { x: 0, z: 0.8 };
const RHO_2 = { x: 0.6, z: 0.8 };

/* Circles of constant entropy, named at their lowest point. */
const RINGS = [0.5, 0.8, 1];

function draw({ width, narrow }: Frame) {
  const R = narrow ? 118 : 160;
  const cx = width / 2;
  const cy = R + 58;
  const at = (x: number, z: number) => [cx + x * R, cy - z * R] as const;
  const [ax, ay] = at(RHO_1.x, RHO_1.z);
  const [bx, by] = at(RHO_2.x, RHO_2.z);
  const top = cy - R - 30;
  // Under 340 there is no room for ρ₂'s name beside the end of its leader, so it
  // ends at the right edge and the leader comes up to it from below.
  const tight = width < 340;

  /* "ρ₁: 0.469 bits", set as math then words, from the left or right end. */
  const name = (index: 1 | 2, r: number, x: number, y: number, anchor: "start" | "end") => {
    const value = `${entropy(r).toFixed(r === 1 ? 0 : 3)} bits`;
    const words = labelWidth(value);
    const symbol = 24;
    const from = anchor === "start" ? x : x - words - symbol;
    return (
      <g>
        <Tex x={from} y={y} halo="ground">{`ρ_${index}`}</Tex>
        <Label x={from + symbol} y={y} halo="ground">
          {value}
        </Label>
      </g>
    );
  };

  return {
    height: cy + R + 58,
    content: (
      <>
        <g stroke={COLOR.ink} strokeWidth={STROKE.line} fill="none">
          <line x1={cx - R} x2={cx + R} y1={cy} y2={cy} />
          <line x1={cx} x2={cx} y1={cy - R} y2={cy + R} />
          {RINGS.map((r) => (
            <circle key={r} cx={cx} cy={cy} r={r * R} strokeWidth={r === 1 ? STROKE.outline : STROKE.line} />
          ))}
          {/* The level line of one diagonal: every state with z = 0.8. */}
          <line x1={at(-RHO_2.x, 0.8)[0]} x2={bx} y1={ay} y2={ay} strokeDasharray={LEVEL_DASH} />
        </g>
        <Ket label="0" x={cx} y={cy - R - 10} anchor="middle" />
        <Ket label="1" x={cx} y={cy + R + 24} anchor="middle" />
        <Label x={cx + R + 8} y={cy + 5} muted>
          x
        </Label>
        {RINGS.map((r) => (
          <Label key={r} x={cx + 8} y={cy + r * R - 7} halo="ground">
            {r === 1 ? "0 bits" : `${entropy(r).toFixed(3)} bits`}
          </Label>
        ))}
        <circle cx={cx} cy={cy} r={3} fill={COLOR.ink} />
        <Label x={cx + 8} y={cy - 8} halo="ground">
          1 bit
        </Label>

        <Leader points={[[ax - 4, ay - 4], [cx - 30, top], [cx - 36, top]]} />
        <circle cx={ax} cy={ay} r={5} fill={COLOR.ink} />
        {name(1, RHO_1.z, cx - 40, top + 5, "end")}
        <Leader
          points={tight ? [[bx + 4, by - 4], [bx + 22, top + 12]] : [[bx + 4, by - 4], [bx + 14, top], [bx + 20, top]]}
        />
        <circle cx={bx} cy={by} r={5} fill={COLOR.ink} />
        {tight ? name(2, 1, width - 2, top + 5, "end") : name(2, 1, bx + 24, top + 5, "start")}
      </>
    ),
  };
}

export function EntropyDisc({ caption }: { caption?: ReactNode }) {
  return (
    <Figure caption={caption} className="not-prose">
      <FigureCanvas
        label="A disc, the x-z plane of the Bloch ball, with circles of constant entropy: 1 bit at the center, 0.811 bits at half radius, 0.469 bits at radius 0.8 and 0 on the rim. The state rho 1, diag(0.9, 0.1), sits inside on the 0.469 circle. The state rho 2, with the same diagonal and off-diagonal 0.3, sits on the rim at 0 bits. A dashed level line joins them."
        draw={draw}
      />
    </Figure>
  );
}
