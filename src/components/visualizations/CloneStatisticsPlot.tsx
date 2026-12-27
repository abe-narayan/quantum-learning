"use client";

/**
 * What a cloner would give away. Alice and Bob share Φ+; Bob copies his qubit N
 * times and measures every copy in Z. All N agree surely if Alice measured in
 * Z, and with probability 2^(1−N) if she measured in X.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, type Point } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame, percentTick } from "@/components/figure/plot";

const COPIES = [1, 2, 3, 4, 5, 6, 7, 8];
const Z: readonly Point[] = COPIES.map((n) => [n, 1]);
const X: readonly Point[] = COPIES.map((n) => [n, 2 ** (1 - n)]);

const HEIGHT = 280;

function draw({ width }: Frame) {
  const plot = plotFrame({
    width,
    height: HEIGHT,
    x: { name: "copies measured, N", domain: [1, 8], ticks: COPIES, gutter: 14 },
    y: { name: "chance that all N results agree", format: percentTick, domain: [0, 1.15], ticks: [0, 0.5, 1] },
    right: 16,
  });
  return {
    height: HEIGHT,
    content: (
      <>
        <Axes plot={plot} />
        <Curve plot={plot} data={Z} />
        <Curve plot={plot} data={X} dashed />
        <Dots plot={plot} points={Z} />
        <Dots plot={plot} points={X} ring />
        <Label x={plot.right} y={plot.y(1) - 12} anchor="end">
          Alice measured in Z
        </Label>
        <Label x={plot.x(3) + 6} y={plot.y(0.25) - 10}>
          Alice measured in X
        </Label>
      </>
    ),
  };
}

export function CloneStatisticsPlot() {
  return (
    <Figure
      className="not-prose"
      caption="What Bob would learn from N copies of his half of a Bell pair, each measured in the computational basis. At N = 1, the one qubit he really has, the two cases give the same value. No device can make the other copies."
    >
      <FigureCanvas
        widths={[350, 640]}
        draw={draw}
        label="Probability that all of Bob's N results agree, against N from 1 to 8. If Alice measured in Z it stays at 100%. If she measured in X it halves with each extra copy: 100%, 50%, 25%, 12.5% and so on. The two cases coincide only at N = 1."
      />
    </Figure>
  );
}
