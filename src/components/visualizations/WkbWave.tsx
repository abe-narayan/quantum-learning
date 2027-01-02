"use client";

/**
 * The WKB wavefunction of a harmonic oscillator level against the exact
 * eigenfunction, m = ω = ħ = 1, so V = x²/2, E = n + ½ and the turning points
 * are at ±√(2n + 1). Inside them ψ = √(2/πp) cos(∫p dx − π/4); outside it is
 * the matching decaying tail √(2/πκ)/2 · exp(−∫κ dx).
 */
import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts, Slider } from "@/components/figure/controls";
import { Dimension, Label } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, EXTENSION_OPACITY, STROKE } from "@/components/figure/spec";

/** The normalized oscillator eigenfunction, by the Hermite recurrence. */
function exact(n: number, x: number) {
  let previous = 0;
  let psi = Math.PI ** -0.25 * Math.exp((-x * x) / 2);
  for (let k = 0; k < n; k += 1) {
    [previous, psi] = [psi, Math.sqrt(2 / (k + 1)) * x * psi - Math.sqrt(k / (k + 1)) * previous];
  }
  return psi;
}

function wkb(n: number, x: number) {
  const a2 = 2 * n + 1;
  const a = Math.sqrt(a2);
  const q = Math.abs(x);
  // Positive at the far right, the sign the exact eigenfunction has.
  const odd = n % 2 ? -1 : 1;
  if (q < a) {
    const p = Math.sqrt(a2 - x * x);
    // ∫p dx from the left turning point, in closed form.
    const phase = (x * p) / 2 + (a2 / 2) * Math.asin(x / a) + (Math.PI * a2) / 4;
    return odd * Math.sqrt(2 / (Math.PI * p)) * Math.cos(phase - Math.PI / 4);
  }
  const kappa = Math.sqrt(x * x - a2);
  const decay = (q * kappa) / 2 - (a2 / 2) * Math.log((q + kappa) / a);
  const sign = x < 0 ? odd : 1;
  return (sign * Math.sqrt(2 / (Math.PI * kappa)) * Math.exp(-decay)) / 2;
}

/** Zeros of the exact eigenfunction, found by bisection between sign changes. */
function nodes(n: number) {
  const out: number[] = [];
  const edge = Math.sqrt(2 * n + 1);
  for (let x = -edge; x < edge; x += 0.05) {
    if (exact(n, x) * exact(n, x + 0.05) > 0) continue;
    let [low, high] = [x, x + 0.05];
    for (let i = 0; i < 30; i += 1) {
      const mid = (low + high) / 2;
      if (exact(n, low) * exact(n, mid) <= 0) high = mid;
      else low = mid;
    }
    const zero = (low + high) / 2;
    if (!out.length || zero - out[out.length - 1] > 0.05) out.push(zero);
  }
  return out;
}

const HALF = 7;
const MOST = 16;

export function WkbWave() {
  const [n, setN] = useState(8);
  const a = Math.sqrt(2 * n + 1);
  const zeros = nodes(n);
  const middle = zeros.findIndex((z) => z > 1e-6);
  /* Two neighbouring zeros in the middle and the outermost two on the right. */
  const gaps =
    n >= 4
      ? [
          [zeros[middle - 1], zeros[middle]],
          [zeros[zeros.length - 2], zeros[zeros.length - 1]],
        ]
      : [];

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 320 : 380;
    const plot = plotFrame({
      width,
      height: height - 28,
      at: [0, 28],
      x: { name: "position x, natural units", domain: [-HALF, HALF], ticks: [-6, -4, -2, 0, 2, 4, 6] },
      y: { name: "ψ(x)", domain: [-0.85, 1], ticks: [-0.5, 0, 0.5] },
    });
    const count = Math.floor((plot.right - plot.left) / (narrow ? 8 : 11));
    const rings = Array.from({ length: count + 1 }, (_, i) => {
      const x = -HALF + (2 * HALF * i) / count;
      return [x, exact(n, x)] as const;
    });
    const zero = plot.y(0);

    return {
      height,
      content: (
        <>
          {/* Key: where the two agree they lie on each other. */}
          <line x1={2} y1={11} x2={28} y2={11} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Label x={36} y={16}>
            WKB
          </Label>
          <circle cx={100} cy={11} r={4} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Label x={112} y={16}>
            exact
          </Label>

          {[-a, a].map((t) => (
            <line key={t} x1={plot.x(t)} y1={plot.top} x2={plot.x(t)} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
          ))}
          <Axes plot={plot} />
          <line x1={plot.left} y1={zero} x2={plot.right} y2={zero} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
          {/* Each stretch on its own, so no line joins the two sides of a blow-up. */}
          {(
            [
              [-HALF, -a - 0.005],
              [-a + 0.005, a - 0.005],
              [a + 0.005, HALF],
            ] as const
          ).map(([from, to]) => (
            <Curve key={from} plot={plot} data={(x) => Math.max(-2, Math.min(2, wkb(n, x)))} from={from} to={to} />
          ))}
          <Dots plot={plot} points={rings} ring />
          {/* Clear of the spike, and outside it where the two are too close for the name. */}
          <Label x={plot.x(a) + (n < 3 ? 8 : -14)} y={plot.top + 14} anchor={n < 3 ? "start" : "end"} halo="ground">
            turning point
          </Label>
          {!narrow &&
            gaps.map(([from, to]) => (
              <Dimension key={from} from={[plot.x(from), plot.y(-0.62)]} to={[plot.x(to), plot.y(-0.62)]} value={(to - from).toFixed(2)} />
            ))}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The WKB wave (line) and the exact oscillator state (rings) for one level. Between the turning points both
          oscillate, with nodes farther apart near the edges, where the momentum is small. Beyond them both decay. The WKB
          line runs off the frame at the turning points, where its amplitude 1/√<i>p</i> diverges; the exact state stays
          finite there.
        </>
      }
    >
      <FigureCanvas
        label={`The WKB wavefunction and the exact eigenfunction of the harmonic oscillator level n = ${n}, against x, with turning points at plus and minus ${a.toFixed(2)}. The two agree closely away from the turning points, both between them and in the decaying tails. Near each turning point the WKB curve shoots off the frame.`}
        draw={draw}
      />
      <Slider
        className="mt-3 max-w-md font-sans text-t2"
        label="Level n"
        value={n}
        min={0}
        max={MOST}
        step={1}
        onChange={setN}
      />
      <Readouts
        className="mt-3 max-w-md font-sans text-t2"
        items={[
          { label: "Energy n + ½", value: (n + 0.5).toFixed(1) },
          { label: "Turning points", value: `±${a.toFixed(2)}` },
          ...(gaps.length
            ? [{ label: "Node spacing, middle and edge", value: gaps.map(([f, t]) => (t - f).toFixed(2)).join(" and ") }]
            : []),
        ]}
      />
    </Figure>
  );
}
