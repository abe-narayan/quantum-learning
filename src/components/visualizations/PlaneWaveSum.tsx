"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, EXTENSION_OPACITY, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/*
 * Re ψ = Σ w_j cos(k_j x) / Σ w_j with w = exp(−(k − k0)² / 4Δk²), the
 * lesson's φ(k) at k0 = 5, Δk = 0.5, so that w = exp(−(k − 5)²) and the
 * continuum limit has the envelope exp(−x²/4).
 */
const K0 = 5;
const weight = (k: number) => Math.exp(-((k - K0) ** 2));
const range = (from: number, to: number, count: number) =>
  Array.from({ length: count }, (_, i) => (count === 1 ? from : from + ((to - from) * i) / (count - 1)));

const ROWS = [
  { name: "1 wave", note: "k = 5", ks: [5] },
  { name: "3 waves", note: "k = 4, 5, 6", ks: range(4, 6, 3) },
  { name: "7 waves", note: "k = 3.5 to 6.5", ks: range(3.5, 6.5, 7) },
  { name: "41 waves", note: "k = 3 to 7", ks: range(3, 7, 41) },
].map((row) => ({ ...row, total: row.ks.reduce((sum, k) => sum + weight(k), 0) }));

const sum = (row: (typeof ROWS)[number], x: number) =>
  row.ks.reduce((s, k) => s + weight(k) * Math.cos(k * x), 0) / row.total;

const HALF = 14;

function draw({ width, narrow }: Frame) {
  /* Where the stems of weights sit, and where the wave starts. */
  const keyWidth = narrow ? 118 : 160;
  const left = narrow ? 2 : keyWidth + 30;
  const right = width - 6;
  const rowHeight = narrow ? 138 : 92;
  const amplitude = narrow ? 34 : 36;
  const x = (v: number) => left + ((v + HALF) / (2 * HALF)) * (right - left);

  const height = ROWS.length * rowHeight + 46;
  return {
    height,
    content: (
      <>
        {ROWS.map((row, i) => {
          const top = i * rowHeight;
          /* Zero line of the wave. */
          const mid = narrow ? top + 98 : top + 46;
          /* Zero line of the stems, and their k axis from 2.5 to 7.5. */
          const floor = narrow ? top + 40 : top + 76;
          const stemLeft = narrow ? width - keyWidth : 0;
          const stem = (k: number) => stemLeft + ((k - 2.5) / 5) * keyWidth;
          const stemHeight = narrow ? 30 : 34;
          const n = Math.ceil((right - left) * 1.5);
          const path = (f: (v: number) => number) =>
            Array.from({ length: n + 1 }, (_, j) => {
              const v = -HALF + (2 * HALF * j) / n;
              return `${j ? "L" : "M"}${x(v).toFixed(2)} ${(mid - amplitude * f(v)).toFixed(2)}`;
            }).join("");
          return (
            <g key={row.name}>
              <Label x={narrow ? 2 : 0} y={narrow ? top + 18 : top + 18}>
                {row.name}
              </Label>
              <Label x={narrow ? 2 : 0} y={narrow ? top + 40 : top + 38} muted>
                {row.note}
              </Label>
              <line x1={stem(2.5)} y1={floor} x2={stem(7.5)} y2={floor} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              {row.ks.map((k) => (
                <line
                  key={k}
                  x1={stem(k)}
                  y1={floor}
                  x2={stem(k)}
                  y2={floor - stemHeight * weight(k)}
                  stroke={COLOR.ink}
                  strokeWidth={row.ks.length > 10 ? STROKE.line : STROKE.curve}
                />
              ))}
              <line x1={left} y1={mid} x2={right} y2={mid} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
              {row.ks.length > 10 &&
                [1, -1].map((sign) => (
                  <path
                    key={sign}
                    d={path((v) => sign * Math.exp(-(v * v) / 4))}
                    fill="none"
                    stroke={COLOR.ink}
                    strokeWidth={STROKE.line}
                    strokeDasharray={LEVEL_DASH}
                  />
                ))}
              <path d={path((v) => sum(row, v))} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
            </g>
          );
        })}
        <line x1={left} y1={height - 46} x2={right} y2={height - 46} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {[-10, -5, 0, 5, 10].map((v) => (
          <g key={v}>
            <line x1={x(v)} y1={height - 46} x2={x(v)} y2={height - 40} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Tex x={x(v)} y={height - 22} anchor="middle">
              {v < 0 ? `−${-v}` : `${v}`}
            </Tex>
          </g>
        ))}
        <Label x={(left + right) / 2} y={height - 2} anchor="middle" muted>
          position x, natural units
        </Label>
      </>
    ),
  };
}

export function PlaneWaveSum() {
  return (
    <Figure
      className="not-prose"
      caption="Real parts of sums of plane waves, each wave weighted as the small stems show and the total divided by the sum of the weights. With 3 or 7 waves the lump comes back, every 2π divided by the spacing in k. With 41 closely spaced waves the next copy is far off the page, and the dashed lines show the envelope of the continuum, exp(−x²/4)."
    >
      <FigureCanvas
        label="Four stacked waves. One wave is an even ripple along the whole line. Three waves beat into lumps that repeat every 6.3 units. Seven waves leave sharper lumps 12.6 units apart. Forty-one waves leave a single localized packet at x = 0."
        widths={[350, 620, 880]}
        draw={draw}
      />
    </Figure>
  );
}
