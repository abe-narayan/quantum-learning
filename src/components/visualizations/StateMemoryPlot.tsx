"use client";

/**
 * Memory for an n-qubit state vector on a logarithmic axis, where doubling per
 * qubit is a straight line. The y ticks are byte units, so the axes are drawn
 * here rather than by the kit's numbered ones.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { linearScale } from "@/components/figure/scale";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { stateVectorMemoryBytes } from "@/lib/quantum/simulationCost";

const UNITS = ["B", "kB", "MB", "GB", "TB", "PB"];
const readable = (bytes: number) => {
  const step = Math.min(UNITS.length - 1, Math.floor(Math.log10(bytes) / 3));
  return `${Math.round(bytes / 1000 ** step)} ${UNITS[step]}`;
};
const power = (n: number) => Math.log10(stateVectorMemoryBytes(n));

const HEIGHT = 330;
const LAPTOP_BYTES = 16e9;

function draw({ width }: Frame) {
  const left = 52;
  const right = width - 8;
  const top = 34;
  const bottom = HEIGHT - 52;
  const x = linearScale([0, 50], [left, right - 14]);
  const y = linearScale([0, 17], [bottom, top]);
  const line = (x1: number, y1: number, x2: number, y2: number, strokeWidth: number = STROKE.line) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={strokeWidth} />
  );
  return {
    height: HEIGHT,
    content: (
      <>
        <Label x={0} y={16} muted>
          memory for the state vector
        </Label>
        {line(left, top, left, bottom)}
        {line(left, bottom, x(50), bottom)}
        {[3, 6, 9, 12, 15].map((exponent) => (
          <g key={exponent}>
            {line(left - TICK_LENGTH, y(exponent), left, y(exponent))}
            <Label x={left - TICK_LENGTH - 4} y={y(exponent) + 5.5} anchor="end" muted>
              {`1 ${UNITS[exponent / 3]}`}
            </Label>
          </g>
        ))}
        {[0, 10, 20, 30, 40, 50].map((n) => (
          <g key={n}>
            {line(x(n), bottom, x(n), bottom + TICK_LENGTH)}
            <Label x={x(n)} y={bottom + 24} anchor="middle" muted>
              {String(n)}
            </Label>
          </g>
        ))}
        <Label x={(left + x(50)) / 2} y={HEIGHT - 6} anchor="middle" muted>
          qubits n
        </Label>
        <LevelLine x1={left} x2={right} y={y(Math.log10(LAPTOP_BYTES))} />
        <Label x={left + 8} y={y(Math.log10(LAPTOP_BYTES)) - 8}>
          16 GB, a laptop
        </Label>
        {line(x(0), y(power(0)), x(50), y(power(50)), STROKE.curve)}
        {[10, 20, 30, 40, 50].map((n) => (
          <g key={n}>
            <circle cx={x(n)} cy={y(power(n))} r={4} fill={COLOR.ink} />
            {/* Above and left of a rising line there is nothing to run into;
                under the level line at 30 the words go below and right. */}
            <Label
              x={n === 30 ? x(n) + 9 : x(n) - 8}
              y={n === 30 ? y(power(n)) + 17 : y(power(n)) - 8}
              anchor={n === 30 ? "start" : "end"}
              halo="ground"
            >
              {readable(stateVectorMemoryBytes(n))}
            </Label>
          </g>
        ))}
      </>
    ),
  };
}

export function StateMemoryPlot() {
  return (
    <Figure
      className="not-prose"
      caption="Bytes needed to store every amplitude of n qubits, 16 × 2ⁿ at double precision. The vertical axis is logarithmic: each labeled step is a thousand times the one below, so the straight line is exponential growth."
    >
      <FigureCanvas
        widths={[350, 640]}
        draw={draw}
        label={`Straight line on a logarithmic memory axis against the number of qubits from 0 to 50. Marked points: ${[10, 20, 30, 40, 50]
          .map((n) => `${n} qubits need ${readable(stateVectorMemoryBytes(n))}`)
          .join(", ")}. A dashed line at 16 GB, a laptop’s memory, is crossed just before 30 qubits.`}
      />
    </Figure>
  );
}
