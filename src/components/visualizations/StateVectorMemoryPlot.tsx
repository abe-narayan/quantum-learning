"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { stateVectorMemoryBytes } from "@/lib/quantum/simulationCost";

const UNITS = [
  [3, "1 kB"],
  [6, "1 MB"],
  [9, "1 GB"],
  [12, "1 TB"],
  [15, "1 PB"],
  [18, "1 EB"],
] as const;

const LAPTOP = 16e9;
/* Aurora: 10.62 PB of DDR5 and 9.52 PB of HBM2e. */
const AURORA = 20.1e15;

const log = (n: number) => Math.log10(2 ** n * 16);

const MARKED = [
  [20, "16.8 MB"],
  [30, "17.2 GB"],
  [50, "18.0 PB"],
] as const;

/** Memory for an n-qubit state vector on a log scale, against two machines. */
export function StateVectorMemoryPlot() {
  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 620);
    const height = narrow ? 340 : 400;
    const plot = plotFrame({
      width: w,
      height,
      right: 74,
      /* A little past 50, so that the crossing with Aurora's level at 50.2 is drawn. */
      x: { name: "qubits, n", domain: [10, 52], ticks: [10, 20, 30, 40, 50] },
      /* The one tick here only sets the width left of the axis; the units are drawn below. */
      y: { name: "memory for the amplitudes (log scale)", domain: [3, 18], ticks: [1000] },
    });
    return {
      height,
      content: (
        <>
          <LevelLine x1={plot.left} x2={plot.right} y={plot.y(Math.log10(LAPTOP))} />
          <LevelLine x1={plot.left} x2={plot.right} y={plot.y(Math.log10(AURORA))} />
          <Axes plot={{ ...plot, yAxis: { ...plot.yAxis, ticks: [] } }} />
          {UNITS.map(([power, name]) => (
            <g key={name}>
              <line
                x1={plot.left - TICK_LENGTH}
                x2={plot.left}
                y1={plot.y(power)}
                y2={plot.y(power)}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <Label x={plot.left - TICK_LENGTH - 4} y={plot.y(power) + 5.5} anchor="end" muted>
                {name}
              </Label>
            </g>
          ))}
          <Curve plot={plot} data={log} />
          <Dots plot={plot} points={MARKED.map(([n]) => [n, log(n)])} />
          {MARKED.map(([n, size]) => (
            <Label key={n} x={plot.x(n) + 7} y={plot.y(log(n)) + 17} halo="ground">
              {size}
            </Label>
          ))}
          <Label x={plot.left + 8} y={plot.y(Math.log10(LAPTOP)) - 7} halo="ground">
            16 GB laptop
          </Label>
          <Label x={plot.left + 8} y={plot.y(Math.log10(AURORA)) - 7} halo="ground">
            Aurora, about 20 PB
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="Memory to hold all 2ⁿ amplitudes at 16 bytes each. One more qubit doubles it, which on a log scale is a straight line. The dashed levels are the memory of a 16 GB laptop and of the Aurora supercomputer. A simulation needs working space too, so neither machine quite reaches the qubit count where the line meets its level."
      credit={
        <>
          Aurora&apos;s memory (10.62 PB of DDR5 and 9.52 PB of HBM2e) from{" "}
          <a href="https://arxiv.org/abs/2509.08207" className="underline">
            arXiv:2509.08207
          </a>
          , Table 1.
        </>
      }
    >
      <FigureCanvas
        label={`Memory needed for an exact state vector against the number of qubits, on a log scale: a straight rising line from ${(stateVectorMemoryBytes(10) / 1e3).toFixed(1)} kB at 10 qubits through 16.8 MB at 20, 17.2 GB at 30 and 18.0 PB at 50. It passes a 16 GB laptop's memory just below 30 qubits and the Aurora supercomputer's, about 20 PB, just above 50.`}
        draw={draw}
        widths={[350, 620]}
      />
    </Figure>
  );
}
