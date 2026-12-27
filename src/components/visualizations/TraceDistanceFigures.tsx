"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Arrow, Label } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { BlochSlice, sliceLayout } from "./BlochSlice";

/** |+⟩ after amplitude damping and after dephasing of the same strength s. */
function outputs(s: number) {
  const damped = { x: Math.sqrt(1 - s), z: s };
  const dephased = { x: 1 - s, z: 0 };
  const read = (v: { x: number; z: number }) => ({
    distance: Math.hypot(v.x - 1, v.z) / 2,
    purity: (1 + v.x * v.x + v.z * v.z) / 2,
  });
  return { damped, dephased, damping: read(damped), dephasing: read(dephased) };
}

export function DampingDephasingDistance() {
  const [s, setS] = useState(0.3);
  const { damped, dephased, damping, dephasing } = outputs(s);
  const sentence = `At strength ${formatValue(s, 2)}, amplitude damping gives D = ${formatValue(damping.distance, 3)} and purity ${formatValue(damping.purity, 3)}. Dephasing gives D = ${formatValue(dephasing.distance, 3)} and purity ${formatValue(dephasing.purity, 3)}.`;

  const draw = ({ width }: Frame) => {
    const { cx, cy, r } = sliceLayout(width);
    const at = (v: { x: number; z: number }) => [cx + r * v.x, cy - r * v.z] as const;
    const path = Array.from({ length: 101 }, (_, i) => outputs(i / 100).damped)
      .map((v, i) => `${i ? "L" : "M"}${at(v)[0].toFixed(1)} ${at(v)[1].toFixed(1)}`)
      .join("");
    const [px, py] = [cx + r, cy];
    const [ax, ay] = at(damped);
    const [dx, dy] = at(dephased);
    return {
      height: cy + r + 36,
      content: (
        <>
          <BlochSlice cx={cx} cy={cy} r={r} />
          <path d={path} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={px} y1={py} x2={ax} y2={ay} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <line x1={px} y1={py} x2={dx} y2={dy} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <circle cx={px} cy={py} r={5} fill={COLOR.ink} />
          <circle cx={ax} cy={ay} r={5.5} fill={COLOR.ink} />
          <circle cx={dx} cy={dy} r={5.5} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Label x={Math.min(ax, cx + r) - 12} y={Math.max(ay + 6, cy - r + 26)} anchor="end" halo="ground">
            damping
          </Label>
          <Label x={Math.min(dx + 8, cx + r - 16)} y={dy + 26} anchor="end" halo="ground">
            dephasing
          </Label>
        </>
      ),
    };
  };

  const row = (name: string, mark: string, v: { distance: number; purity: number }) => (
    <tr className="border-t border-rule">
      <th scope="row" className="py-2 text-left font-normal">
        <span aria-hidden="true">{mark} </span>
        {name}
      </th>
      <td className="py-2 text-right font-semibold tabular-nums">{formatValue(v.distance, 3)}</td>
      <td className="py-2 text-right tabular-nums">{formatValue(v.purity, 3)}</td>
    </tr>
  );

  return (
    <Figure
      panel
      className="not-prose"
      caption="The x–z slice of the Bloch ball. The input |+⟩ is the dot on the right. Trace distance is half the length of the straight segment from |+⟩ to an output; purity depends on the output’s distance from the centre. The thin curve is the path damping takes as the strength runs from 0 to 1."
    >
      <div className="grid items-center gap-x-8 gap-y-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <FigureCanvas widths={[320, 420]} label={sentence} draw={draw} />
        <div className="min-w-0 space-y-4 font-sans text-t2">
          <Slider label="Strength γ = λ" min={0} max={1} step={0.01} value={s} format={(v) => formatValue(v, 2)} mark={{ value: 0.3, label: "0.3" }} onChange={setS} />
          <table className="w-full border-collapse border-y border-ink" aria-live="polite">
            <thead>
              <tr>
                <th scope="col" className="py-2 text-left font-semibold">
                  Channel
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  <span className="font-serif italic">D</span>
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  purity
                </th>
              </tr>
            </thead>
            <tbody>
              {row("damping", "●", damping)}
              {row("dephasing", "○", dephasing)}
            </tbody>
          </table>
        </div>
      </div>
    </Figure>
  );
}

const STEP = 5;
const BEST = -45;

/**
 * Telling |0⟩ from |+⟩ with one measurement along an axis the reader turns.
 * The angle is from |0⟩ toward |+⟩.
 */
export function HelstromAxis() {
  const [angle, setAngle] = useState(BEST);
  const phi = (angle * Math.PI) / 180;
  const n = [Math.sin(phi), Math.cos(phi)] as const;
  // The chance of the answer "0" for each state sent.
  const zero = (1 + n[1]) / 2;
  const plus = (1 + n[0]) / 2;
  const success = (zero + 1 - plus) / 2;
  const sentence = `Axis at ${angle} degrees from |0⟩. Sent |0⟩, the detector says 0 with probability ${formatValue(zero, 3)}. Sent |+⟩, it says 0 with probability ${formatValue(plus, 3)}. The chance of a right guess is ${formatValue(success, 3)}.`;

  const draw = ({ width }: Frame) => {
    const layout = sliceLayout(Math.min(width, 420));
    const r = layout.r - 18;
    // Where the two answers sit: beyond the kets, so that neither covers one.
    const out = r + 50;
    const cy = out + 20;
    const mid = Math.min(layout.cx, width / 2);
    const end = (k: number) => [mid + k * out * n[0], cy - k * out * n[1]] as const;
    const [hx, hy] = end(1);
    const [tx, ty] = end(-1);
    return {
      height: cy + out + 20,
      content: (
        <>
          {/* Under the slice, whose kets then stay legible where the axis crosses them. */}
          <line x1={tx} y1={ty} x2={hx} y2={hy} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <BlochSlice cx={mid} cy={cy} r={r} />
          <Arrow from={[mid, cy]} to={[mid, cy - r]} />
          <Arrow from={[mid, cy]} to={[mid + r, cy]} />
          <ApparatusRect x={hx - 13} y={hy - 13} width={26} height={26} label="0" />
          <ApparatusRect x={tx - 13} y={ty - 13} width={26} height={26} label="+" />
        </>
      ),
    };
  };

  const bar = (sent: string, chanceZero: number, right: "0" | "+") => {
    const good = right === "0" ? chanceZero : 1 - chanceZero;
    return (
      <div>
        <p className="flex justify-between gap-3">
          <span>
            Sent <span className="font-serif">{sent}</span>
          </span>
          <span className="tabular-nums">
            right <strong>{formatValue(good, 3)}</strong>, wrong {formatValue(1 - good, 3)}
          </span>
        </p>
        <div aria-hidden="true" className="mt-1 flex h-5 border border-ink">
          <div style={{ width: `${good * 100}%`, background: "var(--fig-ink)" }} />
        </div>
      </div>
    );
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The two states are |0⟩ and |+⟩, sent with equal chance. The line is the measurement axis; its two ends are the answers “it was |0⟩” and “it was |+⟩”. The best axis lies along the difference of the two Bloch vectors, where a guess is right with probability (1 + D)/2 = 0.854."
    >
      <div className="grid items-center gap-x-8 gap-y-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <FigureCanvas widths={[320, 420]} label={sentence} draw={draw} />
        <div className="min-w-0 space-y-4 font-sans text-t2">
          <Slider label="Axis angle" unit="°" min={-180} max={180} step={STEP} value={angle} mark={{ value: BEST, label: "best" }} onChange={setAngle} />
          {bar("|0⟩", zero, "0")}
          {bar("|+⟩", plus, "+")}
          <p className="border-t border-ink pt-3" aria-live="polite">
            Right guesses: <strong className="tabular-nums">{formatValue(success, 3)}</strong>
          </p>
        </div>
      </div>
    </Figure>
  );
}
