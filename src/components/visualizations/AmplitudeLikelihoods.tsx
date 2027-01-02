"use client";

/**
 * Likelihood of the angle θ from amplitude-estimation counts, one row per
 * Grover depth: the depth on its own, and the product of all depths so far.
 * Counts are the expected ones rounded to whole shots.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { Area, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/* A tenth of a degree: the narrowest peak drawn is about 0.6 degrees wide. */
const DEGREES = Array.from({ length: 901 }, (_, i) => i / 10);
const TICKS = [0, 15, 30, 45, 60, 75, 90];
const ROW = 108;

const probability = (depth: number, degrees: number) => Math.sin(((2 * depth + 1) * degrees * Math.PI) / 180) ** 2;

function logLikelihood(depth: number, ones: number, shots: number) {
  return DEGREES.map((d) => {
    const p = Math.min(1 - 1e-12, Math.max(1e-12, probability(depth, d)));
    return ones * Math.log(p) + (shots - ones) * Math.log(1 - p);
  });
}

/* Scaled to a peak of 1. */
function scaled(logs: readonly number[]): Point[] {
  const top = Math.max(...logs);
  return logs.map((l, i) => [DEGREES[i], Math.exp(l - top)] as const);
}

export function AmplitudeLikelihoods({
  theta,
  depths,
  shots,
}: {
  /** The true angle, in radians. */
  theta: number;
  depths: readonly number[];
  shots: number;
}) {
  const truth = (theta * 180) / Math.PI;
  const running = DEGREES.map(() => 0);
  const rows = depths.map((depth) => {
    const ones = Math.round(shots * probability(depth, truth));
    const logs = logLikelihood(depth, ones, shots);
    logs.forEach((l, i) => {
      running[i] += l;
    });
    return { depth, ones, alone: scaled(logs), product: scaled(running) };
  });

  const draw = ({ width }: Frame) => {
    const plots = rows.map((_, i) =>
      plotFrame({
        width,
        height: 146,
        at: [0, 24 + i * ROW],
        x: { name: "", domain: [0, 90], ticks: [] },
        /* No y axis is drawn; one tick only sizes the margin. */
        y: { name: "", domain: [0, 1.08], ticks: [0] },
        right: 14,
      }),
    );
    const last = plots[plots.length - 1];
    const x = plots[0].x(truth);
    return {
      height: 24 + (rows.length - 1) * ROW + 146,
      content: (
        <>
          <Label x={x + 6} y={16} muted>
            true value
          </Label>
          <line x1={x} y1={4} x2={x} y2={last.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          {rows.map(({ depth, ones, alone, product }, i) => {
            const plot = plots[i];
            return (
              <g key={depth}>
                <Area plot={plot} data={product} />
                {i > 0 && <Curve plot={plot} data={alone} dashed />}
                <Curve plot={plot} data={product} />
                <line x1={plot.left} y1={plot.bottom} x2={plot.right} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
                <Tex x={plot.right} y={plot.top - 8} anchor="end" halo="ground">
                  {`m = ${depth}`}
                </Tex>
                <Label x={plot.right - 52} y={plot.top - 8} anchor="end" muted halo="ground">
                  {`${ones} ones in ${shots}`}
                </Label>
                {i === 1 && (
                  <>
                    <Label x={plot.x(15)} y={plot.y(0.55)} halo="ground">
                      all depths so far
                    </Label>
                    <Label x={plot.x(60)} y={plot.y(0.45)} anchor="middle" halo="ground">
                      alone
                    </Label>
                  </>
                )}
              </g>
            );
          })}
          {TICKS.map((t) => (
            <g key={t}>
              <line x1={last.x(t)} y1={last.bottom} x2={last.x(t)} y2={last.bottom + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={last.x(t)} y={last.bottom + 24} anchor="middle" muted>
                {t}
              </Label>
            </g>
          ))}
          <Label x={(last.left + last.right) / 2} y={last.bottom + 46} anchor="middle" muted>
            angle in degrees
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption={`How likely each angle makes the observed count, for each depth on its own (dashed) and for all depths up to that one (filled), every curve scaled to a peak of 1. The counts are the expected values rounded to whole shots; a real run scatters around them.`}
    >
      <FigureCanvas
        label={`Four rows over angles from 0 to 90 degrees, one for each depth ${depths.join(", ")}. A single depth above zero has several equal peaks: ${rows.map((r) => `m = ${r.depth} saw ${r.ones} ones in ${shots}`).join(", ")}. The product of the depths so far keeps one peak, close to the true ${truth.toFixed(2)} degrees, and it narrows with each added depth.`}
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
