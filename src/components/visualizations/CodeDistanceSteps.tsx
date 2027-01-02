"use client";

import { useState } from "react";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { greek, plotFrame } from "@/components/figure/plot";
import { formatPower } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/* The x axis is log10 of the total gate count. */
const X: readonly [number, number] = [Math.log10(3), 7];
const Y: readonly [number, number] = [0, 18];
const Y_TICKS = [3, 5, 7, 9, 11, 13, 15, 17];
const TOY = Math.log10(600);
const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/*
 * Smallest odd d with (p/p_th)^((d+1)/2) <= 0.01/N, with p/p_th = 10^-r:
 * d >= 2 (log10 N + 2) / r - 1. The small subtraction keeps exact edges
 * (N = 100 needs d = 7, not 9) from rounding up.
 */
function distance(logN: number, r: 1 | 2) {
  const n = Math.ceil((2 * (logN + 2)) / r - 1 - 1e-9);
  return n % 2 === 0 ? n + 1 : n;
}

/* The flat pieces of the staircase: [from, to, d] in log10 N. */
function pieces(r: 1 | 2) {
  const out: [number, number, number][] = [];
  for (let d = distance(X[0], r); d <= distance(X[1], r); d += 2) {
    // The largest log10 N that distance d covers.
    const edge = (r * (d + 1)) / 2 - 2;
    const from = out.length ? out[out.length - 1][1] : X[0];
    const to = Math.min(edge, X[1]);
    if (to > from) out.push([from, to, d]);
  }
  return out;
}

const count = (logN: number) => Number((10 ** logN).toPrecision(2));

/**
 * The code distance the toy's rule asks for, as the circuit gets longer: a
 * staircase, at the lesson's error rate and at one ten times lower.
 */
export function CodeDistanceSteps() {
  const [logN, setLogN] = useState(TOY);
  const gates = count(logN);
  // From the printed count, so that "100 gates" has the distance of 100 gates.
  const at = Math.log10(gates);
  const d = distance(at, 1);
  const dLower = distance(at, 2);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 300 : 340;
    const plot = plotFrame({
      width: Math.min(width, 720),
      height,
      x: { name: "total gates N", domain: X, ticks: [1, 2, 3, 4, 5, 6, 7] },
      y: { name: "code distance d", domain: Y, ticks: Y_TICKS },
    });
    const { left, right, top, bottom, x, y } = plot;
    const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };
    const stairs = (r: 1 | 2) =>
      pieces(r)
        .map(([a, b, value], i) => `${i === 0 ? "M" : "V"}${i === 0 ? `${x(a)} ` : ""}${y(value)}H${x(b)}`)
        .join("");

    return {
      height,
      content: (
        <g>
          <line x1={left} y1={top} x2={left} y2={bottom} {...axis} />
          <line x1={left} y1={bottom} x2={right} y2={bottom} {...axis} />
          {Y_TICKS.map((t) => (
            <g key={t}>
              <line x1={left - TICK_LENGTH} y1={y(t)} x2={left} y2={y(t)} {...axis} />
              <Label x={left - TICK_LENGTH - 4} y={y(t) + 5.5} anchor="end" muted>
                {t}
              </Label>
            </g>
          ))}
          {[1, 2, 3, 4, 5, 6, 7].map((t) => (
            <g key={t}>
              <line x1={x(t)} y1={bottom} x2={x(t)} y2={bottom + TICK_LENGTH} {...axis} />
              <Label x={x(t)} y={bottom + 24} anchor="middle" muted>
                {greek(t === 1 ? "10" : `10${SUPERSCRIPT[t]}`)}
              </Label>
            </g>
          ))}
          <Label x={0} y={16} muted>
            code distance d
          </Label>
          <Label x={(left + right) / 2} y={bottom + 46} anchor="middle" muted>
            total gates N
          </Label>

          <line x1={x(at)} y1={bottom} x2={x(at)} y2={y(d)} {...axis} strokeDasharray={LEVEL_DASH} />
          <path d={stairs(1)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <path d={stairs(2)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeDasharray="10 5" />
          <Tex x={x(4.4)} y={y(distance(4.4, 1)) - 12} anchor="end" halo="ground">
            {"p = p_{th}/10"}
          </Tex>
          <Tex x={x(5.6)} y={y(distance(5.6, 2)) + 24} anchor="middle" halo="ground">
            {"p = p_{th}/100"}
          </Tex>
          <circle cx={x(at)} cy={y(d)} r={5} fill={COLOR.ink} />
          <circle cx={x(at)} cy={y(dLower)} r={5} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.curve} />

          <Handle
            axis="x"
            x={x(at)}
            y={bottom}
            label="Total gates"
            valueText={`${gates.toLocaleString("en-US")} gates, distance ${d}`}
            value={logN}
            min={X[0]}
            max={X[1]}
            step={0.02}
            fromPoint={([px]) => X[0] + ((px - left) / (right - left)) * (X[1] - X[0])}
            onChange={setLogN}
          />
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The code distance that a 1% total failure budget asks for, with A = 1. Solid: the lesson's operating point, p a tenth of threshold. Long dashes: ten times lower. Each tread is one odd distance, and the slider starts at the toy's 600 gates."
    >
      <FigureCanvas
        role="group"
        label={`Required code distance against total gate count, a staircase that climbs by 2. At p a tenth of threshold, d is 7 up to 100 gates, 9 up to 1,000 and 11 up to 10,000. At a hundredth of threshold each tread is twice as long, so d climbs half as fast. At ${gates.toLocaleString("en-US")} gates the two distances are ${d} and ${dLower}.`}
        widths={[350, 720]}
        wideFrom={600}
        draw={draw}
      />
      <Slider
        className="mt-2 max-w-md"
        label="Total gates N"
        value={logN}
        min={X[0]}
        max={X[1]}
        step={0.02}
        format={(v) => count(v).toLocaleString("en-US")}
        onChange={setLogN}
      />
      <Readouts
        className="mt-4 max-w-md"
        items={[
          { label: "Budget per gate, 0.01/N", value: formatPower(0.01 / gates, 2) },
          { label: <>d at p = p<sub>th</sub>/10</>, value: String(d) },
          { label: <>d at p = p<sub>th</sub>/100</>, value: String(dLower) },
        ]}
      />
    </Figure>
  );
}
