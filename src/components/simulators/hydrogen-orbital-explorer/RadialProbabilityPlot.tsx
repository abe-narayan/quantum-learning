"use client";

/**
 * P(r) = r² R_nl(r)², the probability per Bohr radius of finding the electron
 * at distance r. The knob on the axis picks a shell, the same one the cloud
 * lights up, and the share of probability inside it is written above the plot,
 * where no hump, node label or sign can run into it. Where R has nodes, the
 * sign of R is printed over each hump.
 */
import { Handle } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Area, Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import type { Shell } from "./OrbitalCloud";
import { radialNodePositions, radialP, radialPeaks, mostProbableRadius, radialQuantile } from "./hydrogen";

const HEIGHT = 172;

/** A printed + or −, 12 across. */
function Sign({ x, y, plus }: { x: number; y: number; plus: boolean }) {
  const d = `M${x - 6} ${y}h12${plus ? `M${x} ${y - 6}v12` : ""}`;
  return (
    <g fill="none" data-sign={plus ? "+" : "−"}>
      <path d={d} stroke={COLOR.panel} strokeWidth={6} strokeLinecap="square" />
      <path d={d} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
    </g>
  );
}

/** A node radius as it is printed: "2", "6", "1.9". */
export const nodeText = (r: number) => r.toFixed(r % 1 < 0.005 ? 0 : 1);

/** Where the r axis ends: past all but a thousandth of the probability. */
export function radialAxisEnd(n: number, l: number): number {
  const step = n === 1 ? 2 : 5;
  return Math.ceil(radialQuantile(n, l, 0.999) / step) * step;
}

export function RadialProbabilityPlot({
  n,
  l,
  radius,
  shell,
  share,
  step,
  radiusText,
  onRadius,
  label,
}: {
  n: number;
  l: number;
  /** Where the knob stands. */
  radius: number;
  shell: Shell | null;
  /** The probability inside the lit shell, to print on that part of the curve. */
  share?: string;
  step: number;
  radiusText: string;
  onRadius: (r: number) => void;
  /** What the plot shows, for screen readers. */
  label: string;
}) {
  const end = radialAxisEnd(n, l);
  const peaks = radialPeaks(n, l);
  const nodes = radialNodePositions(n, l);
  const top = Math.max(...peaks.map((r) => radialP(n, l, r)));
  const data = (r: number) => radialP(n, l, r);
  const peak = mostProbableRadius(n, l);

  const draw = ({ width }: Frame) => {
    const plot = plotFrame({
      width,
      height: HEIGHT,
      x: { name: "r in Bohr radii", domain: [0, end] },
      // The node labels run along the top, so with nodes the tallest hump and its
      // sign have to stay under them.
      y: { name: "probability per a₀", domain: [0, Math.ceil(top * (nodes.length ? 170 : 115)) / 100] },
    });
    const xOf = (r: number) => Math.round(plot.x(r) * 100) / 100;
    const yOf = (r: number) => Math.round(plot.y(data(r)) * 100) / 100;

    return {
      height: HEIGHT,
      content: (
        <>
          <Area plot={plot} data={data} />
          {shell && (
            <Area
              plot={plot}
              data={data}
              from={Math.max(0, shell.r - shell.half)}
              to={Math.min(end, shell.r + shell.half)}
              strong
            />
          )}
          {shell && share && (
            <Label x={width} y={16} anchor="end">
              {share} in shell
            </Label>
          )}
          <Axes plot={plot} />
          <Curve plot={plot} data={data} />
          <circle cx={xOf(peak)} cy={yOf(peak)} r={4} fill={COLOR.ink} />
          {nodes.map((node) => (
            <g key={node}>
              <line x1={xOf(node)} y1={plot.top + 20} x2={xOf(node)} y2={plot.bottom} stroke={COLOR.ink} />
              <circle cx={xOf(node)} cy={plot.bottom} r={4} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
              <Label x={xOf(node)} y={plot.top + 15} anchor="middle">
                {nodeText(node)}
              </Label>
            </g>
          ))}
          {nodes.length > 0 && (
            <Label x={xOf(nodes[nodes.length - 1]) + 16} y={plot.top + 15} muted>
              {nodes.length > 1 ? "nodes" : "node"}
            </Label>
          )}
          {nodes.length > 0 &&
            peaks.map((r, hump) => (
              // The first hump is narrow and close to the y axis, so its sign stops short of it.
              <Sign key={r} x={Math.max(plot.left + 9, xOf(r))} y={yOf(r) - 15} plus={hump % 2 === 0} />
            ))}
          <Handle
            axis="x"
            x={plot.x(radius)}
            y={plot.bottom}
            label="Shell radius on the plot"
            value={radius}
            min={0}
            max={end}
            step={step}
            valueText={radiusText}
            fromPoint={([x]) => plot.x.invert(x)}
            onChange={onRadius}
          />
        </>
      ),
    };
  };

  // The column can be narrower than the 280px at which FigureCanvas starts to shrink the type.
  return <FigureCanvas label={label} draw={draw} widths={[200, 520]} role="group" className="[&>svg]:block" />;
}
