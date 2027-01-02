"use client";

/**
 * The capstone's query counts on a base-2 logarithmic scale, so that 2ⁿ, the
 * square root of 2ⁿ and the single Deutsch-Jozsa query can all be read at once.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";

const FIRST = 2;
const LAST = 20;

const classical = (n: number) => n;
const grover = (n: number) => Math.log2((Math.PI / 4) * Math.sqrt(2 ** n));
const deutschJozsa = () => 0;

export function QueryGrowthChart() {
  const end = (value: number) => Math.round(2 ** value).toLocaleString("en-US");

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 330 : 370;
    const plot = plotFrame({
      width,
      height,
      x: { name: "qubits n", domain: [FIRST, LAST], ticks: [2, 5, 10, 15, 20] },
      y: { name: "log₂ of the number of queries", domain: [-1.5, 22], ticks: [0, 5, 10, 15, 20] },
      right: 30,
    });
    const at = (n: number, value: number) => [plot.x(n), plot.y(value)] as const;
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <Curve plot={plot} data={classical} />
          <Curve plot={plot} data={grover} dashed />
          <Curve plot={plot} data={deutschJozsa} />
          <Dots plot={plot} points={[[LAST, classical(LAST)], [LAST, grover(LAST)], [LAST, 0]]} />
          <Label x={at(13, 14)[0]} y={at(13, 14)[1]} anchor="end" halo="ground">
            classical search, 2ⁿ
          </Label>
          <Label x={at(12, 4)[0]} y={at(12, 4)[1]} halo="ground">
            Grover, π/4·√(2ⁿ)
          </Label>
          <Label x={at(8, 1.2)[0]} y={at(8, 1.2)[1]} halo="ground">
            Deutsch-Jozsa, 1
          </Label>
          <Label x={plot.right + 4} y={at(LAST, classical(LAST))[1] - 10} anchor="end" halo="ground">
            {end(classical(LAST))}
          </Label>
          <Label x={plot.right + 4} y={at(LAST, grover(LAST))[1] - 10} anchor="end" halo="ground">
            {end(grover(LAST))}
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="Oracle queries against the number of qubits, each unit up the vertical axis doubling the count. Deutsch-Jozsa's deterministic classical count, 2ⁿ⁻¹ + 1, is not drawn: it would run about one unit under the top line."
    >
      <FigureCanvas
        label={`Three lines on a logarithmic scale for n from ${FIRST} to ${LAST}. Classical search, 2 to the n queries, rises with slope 1 to ${end(classical(LAST))}. Grover, pi over 4 times the square root of 2 to the n, rises with half that slope to ${end(grover(LAST))}. Deutsch-Jozsa stays flat at 1 query.`}
        draw={draw}
      />
    </Figure>
  );
}
