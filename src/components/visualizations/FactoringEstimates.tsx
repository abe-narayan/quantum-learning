"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { greek } from "@/components/figure/plot";
import { linearScale } from "@/components/figure/scale";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/* Published estimates of the physical qubits needed to factor RSA-2048, all at
   a 0.1% gate error rate and a 1 µs cycle. Fowler et al. as tabulated in
   arXiv:1905.09749; then arXiv:1905.09749, 2505.15917 and 2602.11457. */
const ESTIMATES = [
  { year: 2012, qubits: 1e9, who: "Fowler et al. 2012", count: "1 billion, 1 day", side: "right", far: false },
  { year: 2019, qubits: 2e7, who: "Gidney and Ekerå 2019", count: "20 million, 8 hours", side: "above", far: false },
  { year: 2025, qubits: 1e6, who: "Gidney 2025", count: "under 1 million, under a week", side: "left", far: false },
  { year: 2026, qubits: 1e5, who: "Webster et al. 2026, preprint", count: "under 100,000, 1 month", side: "left", far: true },
] as const;

const DECADES = [
  [4, "10⁴"],
  [6, "10⁶"],
  [8, "10⁸"],
  [10, "10¹⁰"],
] as const;

/** Each estimate against the year it was published, on a log scale of qubits. */
export function FactoringEstimates() {
  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 380 : 360;
    const left = 46;
    const right = width - 14;
    const top = 40;
    const bottom = height - 52;
    const x = linearScale([2011, 2027], [left, right]);
    const y = linearScale([4, 10], [bottom, top]);
    const rule = (key: string, x1: number, y1: number, x2: number, y2: number) => (
      <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={STROKE.line} />
    );

    return {
      height,
      content: (
        <>
          <Label x={0} y={16} muted>
            physical qubits (log scale)
          </Label>
          {rule("y", left, top, left, bottom)}
          {DECADES.map(([power, text]) => (
            <g key={power}>
              {rule("tick", left - TICK_LENGTH, y(power), left, y(power))}
              <Label x={left - TICK_LENGTH - 4} y={y(power) + 5.5} anchor="end" muted>
                {greek(text)}
              </Label>
            </g>
          ))}
          {rule("x", left, bottom, right, bottom)}
          {[2012, 2016, 2020, 2024].map((year) => (
            <g key={year}>
              {rule("tick", x(year), bottom, x(year), bottom + TICK_LENGTH)}
              <Label x={x(year)} y={bottom + 24} anchor="middle" muted>
                {year}
              </Label>
            </g>
          ))}
          <Label x={(left + right) / 2} y={bottom + 46} anchor="middle" muted>
            year published
          </Label>

          {ESTIMATES.map(({ year, qubits, who, count, side, far }) => {
            const cx = x(year);
            const cy = y(Math.log10(qubits));
            const at =
              side === "right"
                ? { x: cx + 10, y: cy - 2, anchor: "start" as const }
                : side === "left"
                  ? { x: cx - 10, y: cy - 2, anchor: "end" as const }
                  : // Centred over its dot, and held inside a phone.
                    { x: Math.min(cx, right - 90), y: cy - 32, anchor: "middle" as const };
            return (
              <g key={year}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={5}
                  fill={far ? COLOR.ground : COLOR.ink}
                  stroke={COLOR.ink}
                  strokeWidth={STROKE.outline}
                />
                <Label x={at.x} y={at.y} anchor={at.anchor} halo="ground">
                  <tspan fontWeight={600}>{who}</tspan>
                </Label>
                <Label x={at.x} y={at.y + 19} anchor={at.anchor} halo="ground">
                  {count}
                </Label>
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
      caption="Estimates of the physical qubits needed to factor a 2048-bit RSA modulus, with the run time each one quotes. All four assume a 0.1% gate error rate and a 1 µs cycle. The filled points assume a flat grid with nearest-neighbor connections; the ring assumes longer-range connections (quantum LDPC codes). Run times differ, so the points do not show one machine getting smaller. These are calculations; no machine of this size exists."
    >
      <FigureCanvas
        label="Physical qubits needed to factor a 2048-bit RSA number, by year of the estimate, on a log scale. Fowler and coauthors, 2012: 1 billion, about a day. Gidney and Ekerå, 2019: 20 million, 8 hours. Gidney, 2025: under 1 million, under a week. Webster and coauthors, 2026 preprint, with longer-range connections: under 100,000, about a month."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
