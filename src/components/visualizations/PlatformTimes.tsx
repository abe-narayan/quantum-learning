"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { linearScale } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

export type PlatformTime = {
  name: string;
  /** Gate time and coherence time in seconds. */
  gate: number;
  coherence: number;
  /** The two times as they are read out, such as "10 ns". */
  gateText: string;
  coherenceText: string;
  /** The gate time is that of the two-qubit gate, drawn as a ring. */
  twoQubit?: boolean;
};

/* Both axes are powers of ten. */
const X = [-9, -2] as const;
const Y = [-6, 2] as const;
const X_NAMES: Record<number, string> = { [-9]: "1 ns", [-8]: "10 ns", [-7]: "100 ns", [-6]: "1 μs", [-5]: "10 μs", [-4]: "100 μs", [-3]: "1 ms", [-2]: "10 ms" };
const Y_NAMES: Record<number, string> = { [-6]: "1 μs", [-4]: "100 μs", [-2]: "10 ms", [0]: "1 s", [2]: "100 s" };
/** Lines of equal gate budget: coherence time = 10ⁿ gate times. */
const BUDGETS = [3, 4, 7];

/* Rounded, so that the server and the browser write the same attribute. */
const round = (value: number) => Math.round(value * 100) / 100;

/** Coherence time against gate time for each platform, with gate budgets. */
export function PlatformTimes({ points }: { points: readonly PlatformTime[] }) {
  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 440 : 460;
    const left = 58;
    const right = width - (narrow ? 8 : 100);
    /* On a phone the top budget label takes a line under the axis name. */
    const top = narrow ? 54 : 34;
    const bottom = height - 52;
    const x = linearScale(X, [left, right]);
    const y = linearScale(Y, [bottom, top]);
    const axis = (x1: number, y1: number, x2: number, y2: number) => (
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={STROKE.line} />
    );
    /* Where each point's name sits: beside it, away from the frame's edge. */
    const place: Record<string, { dx: number; dy: number; anchor: "start" | "middle" | "end" }> = {
      Superconducting: { dx: 11, dy: 10, anchor: "start" },
      "Spin qubits": { dx: 11, dy: 10, anchor: "start" },
      "Neutral atoms": { dx: -11, dy: 0, anchor: "end" },
      /* Above and left, the one side that neither budget line crosses. */
      "Trapped ions": { dx: -11, dy: -24, anchor: "end" },
    };

    return {
      height,
      content: (
        <>
          {BUDGETS.map((n) => {
            const from = Math.max(X[0], Y[0] - n);
            const to = Math.min(X[1], Y[1] - n);
            const endX = x(to);
            const endY = y(to + n);
            const atRight = to === X[1];
            return (
              <g key={n}>
                <line x1={x(from)} y1={y(from + n)} x2={endX} y2={endY} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
                <Tex x={narrow ? endX - 68 : atRight ? endX + 6 : endX + 4} y={narrow ? endY - 6 : endY + 4} halo="ground">
                  {`10^${n}`}
                </Tex>
                <Label x={narrow ? endX - 38 : atRight ? endX + 34 : endX + 32} y={narrow ? endY - 6 : endY + 4} halo="ground">
                  gates
                </Label>
              </g>
            );
          })}
          {axis(left, top, left, bottom)}
          {axis(left, bottom, right, bottom)}
          {Object.entries(X_NAMES).map(([power, name]) => {
            const n = Number(power);
            /* A phone has room for every other name. */
            if (narrow && n % 2 === 0) return null;
            return (
              <g key={power}>
                {axis(x(n), bottom, x(n), bottom + TICK_LENGTH)}
                <Label x={x(n)} y={bottom + 24} anchor="middle" muted>
                  {name}
                </Label>
              </g>
            );
          })}
          {Object.entries(Y_NAMES).map(([power, name]) => {
            const n = Number(power);
            return (
              <g key={power}>
                {axis(left - TICK_LENGTH, y(n), left, y(n))}
                <Label x={left - TICK_LENGTH - 4} y={y(n) + 5.5} anchor="end" muted>
                  {name}
                </Label>
              </g>
            );
          })}
          <Label x={0} y={16} muted>
            coherence time (log scale)
          </Label>
          <Label x={(left + right) / 2} y={bottom + 46} anchor="middle" muted>
            gate time (log scale)
          </Label>
          {points.map((point) => {
            const cx = round(x(Math.log10(point.gate)));
            const cy = round(y(Math.log10(point.coherence)));
            const at = place[point.name] ?? { dx: 11, dy: 5, anchor: "start" as const };
            return (
              <g key={point.name}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={point.twoQubit ? 6 : 7}
                  fill={point.twoQubit ? COLOR.page : COLOR.ink}
                  stroke={COLOR.ink}
                  strokeWidth={STROKE.curve}
                />
                <Label x={cx + at.dx} y={cy + at.dy} anchor={at.anchor} halo="ground">
                  {point.name.toLowerCase()}
                </Label>
                {point.twoQubit && (
                  <Label x={cx + at.dx} y={cy + at.dy + 20} anchor={at.anchor} halo="ground">
                    (two-qubit gate)
                  </Label>
                )}
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="Representative coherence time against gate time, both on logarithmic scales. On a dashed line the number of gates that fit in one coherence time is the same. Discs use a single-qubit gate time; the ring uses the two-qubit gate, which puts trapped ions further right than a single-qubit figure would. Photonic qubits are absent: loss is counted per distance, not as a coherence time."
    >
      <FigureCanvas
        label={`Log-log chart of coherence time against gate time. ${points
          .map((p) => `${p.name}: ${p.twoQubit ? "two-qubit gate" : "gate"} about ${p.gateText}, coherence about ${p.coherenceText}`)
          .join(". ")}. Superconducting and spin qubits sit lower left, trapped ions and neutral atoms upper right.`}
        draw={draw}
      />
    </Figure>
  );
}
