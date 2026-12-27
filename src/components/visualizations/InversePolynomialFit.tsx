"use client";

/**
 * The QSVT polynomial for matrix inversion at κ = 2 and c = 1/4: the odd
 * degree-13 minimax fit p(x) = Σ a_k T_{2k+1}(x) to 1/(4x) on [1/2, 1].
 * The coefficients come from a linear program (error 3.4e-4 on the interval,
 * |p| at most 0.64 on [-1, 1]).
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const COEFFICIENTS = [0.42909841, -0.29517849, 0.18265798, -0.09923197, 0.045521395, -0.01637801, 0.0038535993];
const C = 0.25;
const EDGE = 0.5;

const p = (x: number) => COEFFICIENTS.reduce((sum, a, k) => sum + a * Math.cos((2 * k + 1) * Math.acos(x)), 0);

const POLYNOMIAL: Point[] = Array.from({ length: 401 }, (_, i) => {
  const x = (i - 200) / 200;
  return [x, p(x)] as const;
});

export function InversePolynomialFit() {
  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 320 : 360;
    const plot = plotFrame({
      width,
      height,
      x: { name: "singular value x", domain: [-1, 1], ticks: [-1, -0.5, 0, 0.5, 1] },
      y: { name: "polynomial value", domain: [-1.12, 1.3], ticks: [-1, 0, 1] },
      right: 14,
    });
    const at = (x: number, y: number) => ({ x: plot.x(x), y: plot.y(y) });
    const level = (y: number) => (
      <line
        x1={plot.left}
        y1={plot.y(y)}
        x2={plot.right}
        y2={plot.y(y)}
        stroke={COLOR.ink}
        strokeWidth={STROKE.line}
        strokeDasharray={LEVEL_DASH}
      />
    );
    return {
      height,
      content: (
        <>
          <rect x={plot.x(EDGE)} y={plot.top} width={plot.x(1) - plot.x(EDGE)} height={plot.bottom - plot.top} fill={COLOR.fill} />
          {level(1)}
          {level(-1)}
          <Axes plot={plot} />
          <Curve plot={plot} data={(x) => C / x} from={C / 1.3} to={1} dashed />
          <Curve plot={plot} data={POLYNOMIAL} />
          <Tex {...at(0.27, 1.14)} halo="ground">
            c/x
          </Tex>
          <Tex {...at(-0.3, -0.84)} anchor="middle" halo="ground">
            P(x)
          </Tex>
          <Tex {...at(0.75, -0.22)} anchor="middle">
            [1/κ, 1]
          </Tex>
          <Label {...at(-0.95, 1.08)} muted>
            bound ±1
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="An odd polynomial of degree 13 (solid) and c/x (dashed) for κ = 2 and c = 1/4. On the shaded interval they differ by at most 3.4 × 10⁻⁴ and lie on top of each other. Outside it P is free to turn back through 0, provided it stays between −1 and 1; this one stays within 0.64."
    >
      <FigureCanvas
        label="Graph on x from minus 1 to 1. The dashed curve c/x rises steeply as x approaches 0. The solid odd polynomial follows it closely on the shaded interval from one half to 1, then bends back through zero at the origin, staying between minus 0.64 and 0.64, inside the dashed bounds at plus and minus 1."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
