"use client";

/**
 * Step counts for simulating e^{-iHt} against t, both axes logarithmic: the
 * first-order Trotter bound t²‖[A,B]‖/(2ε) and the QSVT-scaling proxy
 * t‖H‖ + log₂(1/ε) with implied constant 1.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, type Point } from "@/components/figure/marks";
import { Curve, Dots, greek, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

const TIMES = [1, 2, 5, 10, 20, 50, 100];
const COUNTS = ["10", "10²", "10³", "10⁴", "10⁵", "10⁶", "10⁷", "10⁸"];
const MARKED = [5, 50];

export function SimulationStepsPlot({
  commutatorNorm,
  hNorm,
  epsilon,
}: {
  commutatorNorm: number;
  hNorm: number;
  epsilon: number;
}) {
  const trotter = (t: number) => (t * t * commutatorNorm) / (2 * epsilon);
  const proxy = (t: number) => t * hNorm + Math.log2(1 / epsilon);
  const count = (f: (t: number) => number, t: number) => Math.ceil(f(t)).toLocaleString("en-US");
  const curve = (f: (t: number) => number): Point[] =>
    Array.from({ length: 101 }, (_, i) => [i / 50, Math.log10(f(10 ** (i / 50)))] as const);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 350 : 380;
    const plot = plotFrame({
      width,
      height,
      x: { name: "", domain: [0, 2], ticks: [] },
      /* The axes are drawn here, in powers of ten; this tick only sizes the margin. */
      y: { name: "", domain: [0.6, 8], ticks: [100] },
      right: 24,
    });
    const point = (t: number, f: (t: number) => number) => [Math.log10(t), Math.log10(f(t))] as const;
    const at = (x: number, y: number) => ({ x: plot.x(x), y: plot.y(y) });
    return {
      height,
      content: (
        <>
          <path d={`M${plot.left} ${plot.top}V${plot.bottom}H${plot.right}`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Label x={0} y={16} muted>
            number of steps
          </Label>
          <Label x={(plot.left + plot.right) / 2} y={plot.bottom + 46} anchor="middle" muted>
            evolution time t
          </Label>
          {COUNTS.map((name, i) => (
            <g key={name}>
              <line x1={plot.left - TICK_LENGTH} y1={plot.y(i + 1)} x2={plot.left} y2={plot.y(i + 1)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={plot.left - TICK_LENGTH - 4} y={plot.y(i + 1) + 5.5} anchor="end" muted>
                {greek(name)}
              </Label>
            </g>
          ))}
          {TIMES.map((t) => (
            <g key={t}>
              <line
                x1={plot.x(Math.log10(t))}
                y1={plot.bottom}
                x2={plot.x(Math.log10(t))}
                y2={plot.bottom + TICK_LENGTH}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <Label x={plot.x(Math.log10(t))} y={plot.bottom + 24} anchor="middle" muted>
                {t}
              </Label>
            </g>
          ))}
          <Curve plot={plot} data={curve(trotter)} />
          <Curve plot={plot} data={curve(proxy)} dashed />
          <Dots plot={plot} points={MARKED.flatMap((t) => [point(t, trotter), point(t, proxy)])} />
          {MARKED.map((t) => (
            <g key={t}>
              <Label x={plot.x(Math.log10(t)) - 6} y={plot.y(Math.log10(trotter(t))) - 8} anchor="end" halo="ground">
                {count(trotter, t)}
              </Label>
              <Label x={plot.x(Math.log10(t))} y={plot.y(Math.log10(proxy(t))) + 24} anchor="middle" halo="ground">
                {count(proxy, t)}
              </Label>
            </g>
          ))}
          <Label {...at(2, 5.5)} anchor="end" halo="ground">
            Trotter, slope 2
          </Label>
          <Label {...at(0.78, 2.45)} anchor="middle" halo="ground">
            QSVT proxy, slope near 1
          </Label>
          <Label {...at(0.78, 2.45 - 0.42)} anchor="middle" halo="ground">
            at large t
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption={`Step counts at ε = ${epsilon}, both axes logarithmic, so a straight line of slope 2 is a count growing as t². The Trotter line is the derived bound, taken with the Frobenius norm. The QSVT line is the asymptotic form t‖H‖ + log₂(1/ε) with implied constant 1, a proxy and not a compiled gate count.`}
    >
      <FigureCanvas
        label={`Log-log plot of step counts against evolution time from 1 to 100. First-order Trotter is a straight line of slope 2: ${count(trotter, 5)} steps at t = 5 and ${count(trotter, 50)} at t = 50. The QSVT-scaling proxy stays far below and bends toward slope 1: ${count(proxy, 5)} at t = 5 and ${count(proxy, 50)} at t = 50.`}
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
