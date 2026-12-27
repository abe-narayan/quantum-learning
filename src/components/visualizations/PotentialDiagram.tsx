"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { Area, Axes, Curve, formatValue, plotFrame, StepPath, type Plot } from "@/components/figure/plot";
import { niceTicks } from "@/components/figure/scale";
import { COLOR, EXTENSION_OPACITY, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { serifWidth, spread } from "./EnergyLevelDiagram";

export type EnergyLevel = { value: number; label?: string };
type NamedLevel = Required<EnergyLevel>;
type Marker = { x: number; label: string };

/* A level is named by its own label, else by its value, numbered in a ladder. */
function nameLevels(energyLine: number | undefined, energyLines: (number | EnergyLevel)[] = []): NamedLevel[] {
  const ladder = energyLines
    .map((entry): EnergyLevel => (typeof entry === "number" ? { value: entry } : entry))
    .sort((a, b) => a.value - b.value)
    .map(({ value, label }, i) => ({
      value,
      label: label ?? `E${energyLines.length > 1 ? `_{${i + 1}}` : ""} = ${formatValue(value, 2)}`,
    }));
  return energyLine === undefined ? ladder : [{ value: energyLine, label: `E = ${formatValue(energyLine, 2)}` }, ...ladder];
}

/* The sample nearest to x. */
function sample(xs: number[], ys: number[], x: number) {
  let best = 0;
  xs.forEach((v, i) => {
    if (Math.abs(v - x) < Math.abs(xs[best] - x)) best = i;
  });
  return ys[best];
}

/* "x₁" and "x = L" are math; "dot edge" is words. */
function MarkerLabel({ x, y, anchor, children }: { x: number; y: number; anchor: "start" | "middle" | "end"; children: string }) {
  const Text = /^\p{L}($|\p{No}| ?=)/u.test(children) ? Tex : Label;
  return (
    <Text x={x} y={y} anchor={anchor} halo="ground">
      {children}
    </Text>
  );
}

function Levels({ plot, levels }: { plot: Plot; levels: NamedLevel[] }) {
  const ys = levels.map((l) => plot.y(l.value));
  const labelYs = spread(ys, 22, plot.top, plot.bottom);
  return levels.map(({ label }, i) => (
    <g key={i}>
      <line
        x1={plot.left}
        y1={ys[i]}
        x2={plot.right}
        y2={ys[i]}
        stroke={COLOR.ink}
        strokeWidth={STROKE.line}
        strokeDasharray={LEVEL_DASH}
      />
      {Math.abs(labelYs[i] - ys[i]) > 1 && (
        <line x1={plot.right} y1={ys[i]} x2={plot.right + 7} y2={labelYs[i]} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      )}
      <Tex x={plot.right + 10} y={labelYs[i] + 6}>
        {label}
      </Tex>
    </g>
  ));
}

const levelRoom = (levels: NamedLevel[]) => Math.max(14, ...levels.map((l) => Math.ceil(serifWidth(l.label)) + 14));

type Props = {
  xValues: number[];
  /** `Infinity` is an infinite wall: it runs off the top of the plot. */
  potential: number[];
  /** Name of the position axis, with its unit. */
  xName: string;
  /** Name of the vertical axis of the potential, with its unit. */
  yName: string;
  /** Where a piecewise constant potential jumps. It is then drawn with vertical walls. */
  walls?: number[];
  /** The raised parts of the walled potential are a barrier. */
  barrier?: boolean;
  /** The height of the barrier, as math: "V_0 = 5". */
  heightLabel?: string;
  /** Tells this curve from its neighbours, in the top right corner: "l = 1". */
  curveName?: string;
  /**
   * ψ on the energy level: its samples already sit on `energyLine`, which is its
   * zero. Its height is rescaled to the plot.
   */
  wavefunction?: number[];
  /** |ψ|², drawn in its own panel above the potential. */
  density?: number[];
  /** Holds both axes of a density figure still across the frames of a slider. */
  axisMax?: { energy: number; density: number };
  energyLine?: number;
  /** A ladder of levels in one well. Bare numbers are numbered by ascending value. */
  energyLines?: (number | EnergyLevel)[];
  /** Turning points on a smooth potential, or names of walls. */
  markers?: Marker[];
  /** A classically allowed range, shaded between the level and the potential. */
  shadedRegion?: { from: number; to: number; label?: string };
  /** The part of the x range to show. Defaults to all of `xValues`. */
  xDomain?: readonly [number, number];
  ariaLabel: string;
};

function drawWell(
  { width }: Frame,
  {
    xValues,
    potential,
    xName,
    yName,
    walls,
    barrier,
    heightLabel,
    curveName,
    wavefunction,
    markers = [],
    shadedRegion,
    xDomain,
  }: Props,
  levels: NamedLevel[],
) {
  const [x0, x1] = xDomain ?? [xValues[0], xValues[xValues.length - 1]];
  const shown = potential.filter((v, i) => Number.isFinite(v) && xValues[i] >= x0 && xValues[i] <= x1);
  const infinite = potential.includes(Infinity);
  const floor = Math.min(...shown);
  const depth = Math.max(...shown) - floor || 1;

  // ψ has no energy units, so its height is set to suit the well.
  const level = levels[0]?.value;
  let psi: Point[] | undefined;
  if (wavefunction) {
    const peak = Math.max(...wavefunction.map((w) => Math.abs(w - level))) || 1;
    psi = xValues.map((x, i) => [x, level + ((wavefunction[i] - level) / peak) * 0.35 * depth]);
  }

  const all = [0, ...shown, ...levels.map((l) => l.value), ...(psi?.map(([, y]) => y) ?? [])];
  const low = Math.min(...all);
  const high = Math.max(...all);
  const range = high - low || 1;
  const height = 320;
  const domain = [low < 0 ? low - 0.08 * range : 0, high + 0.16 * range] as const;
  let ticks = niceTicks(domain[0], domain[1]);
  // A well that dips below zero needs its depth on the axis.
  if (floor < 0 && !ticks.some((t) => t < 0)) ticks = [Number(floor.toPrecision(2)), ...ticks];
  // With nothing but V = 0 between infinite walls there is no other height.
  if (infinite && high === low) ticks = [0];
  const plot = plotFrame({
    width,
    height,
    x: { name: xName, domain: [x0, x1] },
    y: { name: yName, domain, ticks },
    right: levelRoom(levels),
  });
  const points: Point[] = xValues.map((x, i) => [x, potential[i]]);
  const edges = walls && [x0, ...walls.filter((w) => w > x0 && w < x1), x1];
  const values = edges?.slice(1).map((e, i) => sample(xValues, potential, (edges[i] + e) / 2));
  // The names of a well's walls stand above them; those of a barrier, beside it.
  const namesAbove = !!walls && !barrier && !infinite;
  const middle = markers.reduce((sum, m) => sum + m.x, 0) / (markers.length || 1);

  let shade = null;
  if (shadedRegion) {
    const { from, to, label } = shadedRegion;
    const inside = points.filter(([x]) => x > from && x < to);
    const base = level === undefined ? plot.bottom : plot.y(level);
    const outline = inside.map(([x, v]) => `L${plot.x(x)} ${level === undefined ? plot.top : plot.y(v)}`).join("");
    const centre = sample(xValues, potential, (from + to) / 2);
    shade = (
      <>
        <path d={`M${plot.x(from)} ${base}${outline}L${plot.x(to)} ${base}Z`} fill={COLOR.fill} />
        {label && (
          <Tex x={plot.x((from + to) / 2)} y={plot.y((centre + (level ?? centre)) / 2) + 6} anchor="middle">
            {label}
          </Tex>
        )}
      </>
    );
  }

  // The names of the two curves, wherever an energy axis holds more than V.
  let names = null;
  if (levels.length > 0) {
    const at = walls ? x0 : x0 + 0.06 * (x1 - x0);
    const peak = psi?.reduce((best, p) => (Math.abs(p[1] - level) > Math.abs(best[1] - level) ? p : best));
    names = (
      <>
        <Tex
          x={plot.x(at) + 8}
          y={plot.y(sample(xValues, potential, at)) + (walls ? (namesAbove && markers.length ? 22 : -9) : 0)}
          halo="ground"
        >
          V(x)
        </Tex>
        {peak && (
          <Tex x={plot.x(peak[0])} y={plot.y(peak[1]) + (peak[1] > level ? -10 : 22)} anchor="middle" halo="ground">
            ψ(x)
          </Tex>
        )}
      </>
    );
  }

  return {
    height,
    content: (
      <>
        {shade}
        {/* A step path that already runs along V = 0 needs no zero line, which would lid a well. */}
        <Axes plot={plot} zero={!values?.includes(0)} />
        <Levels plot={plot} levels={levels} />
        {edges && values ? (
          <>
            <StepPath plot={plot} edges={edges} values={values} apparatus={barrier} />
            {values.map((v, i) => {
              if (v !== Infinity) return null;
              // Beside the wall, on the side away from the well.
              const left = i === 0;
              return (
                <Tex key={i} x={plot.x(edges[left ? 1 : i]) + (left ? -8 : 8)} y={plot.top + 14} anchor={left ? "end" : "start"}>
                  ∞
                </Tex>
              );
            })}
            {heightLabel && <HeightName plot={plot} edges={edges} values={values} text={heightLabel} />}
          </>
        ) : (
          <Curve plot={plot} data={points} />
        )}
        {psi && <Curve plot={plot} data={psi} />}
        {names}
        {curveName && (
          <Tex x={plot.right - 4} y={plot.top + 14} anchor="end">
            {curveName}
          </Tex>
        )}
        {markers.map((marker) => {
          const left = marker.x <= middle;
          const x = plot.x(marker.x);
          const eps = (x1 - x0) / 100;
          // A turning point sits on its level. A wall is named above its higher
          // side, or else half way up.
          let y = plot.y(level ?? sample(xValues, potential, marker.x));
          if (walls) {
            const sides = [sample(xValues, potential, marker.x - eps), sample(xValues, potential, marker.x + eps)];
            if (namesAbove) y = plot.y(Math.max(...sides)) - 9;
            else y = infinite ? (plot.top + plot.bottom) / 2 + 6 : plot.y((sides[0] + sides[1]) / 2) + 6;
          }
          return (
            <g key={marker.x}>
              {!walls && (
                <>
                  <line x1={x} y1={y} x2={x} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
                  <circle cx={x} cy={y} r={4} fill={COLOR.ink} />
                </>
              )}
              <MarkerLabel
                x={namesAbove ? x : x + (left ? -8 : 8)}
                y={walls ? y : y + 22}
                anchor={namesAbove ? "middle" : left ? "end" : "start"}
              >
                {marker.label}
              </MarkerLabel>
            </g>
          );
        })}
      </>
    ),
  };
}

/*
 * The height of a barrier, over its highest part. With `beside`, for a panel
 * whose level and wall lines cross that space, it goes to the right of the
 * barrier, or inside one that reaches the edge of the plot.
 */
function HeightName({
  plot,
  edges,
  values,
  text,
  beside,
}: {
  plot: Plot;
  edges: number[];
  values: number[];
  text: string;
  beside?: boolean;
}) {
  const i = values.indexOf(Math.max(...values));
  const top = plot.y(values[i]);
  const inside = beside && i === values.length - 1;
  const after = beside && !inside;
  return (
    <Tex
      x={after ? plot.x(edges[i + 1]) + 8 : plot.x((edges[i] + edges[i + 1]) / 2)}
      y={beside ? (top + plot.y(0)) / 2 + 6 : top - 8}
      anchor={after ? "start" : "middle"}
      color={inside ? COLOR.edge : undefined}
    >
      {text}
    </Tex>
  );
}

/* Carries the position of each wall up through a panel. */
function WallLines({ plot, walls }: { plot: Plot; walls: number[] }) {
  return walls.map((w) => (
    <line
      key={w}
      x1={plot.x(w)}
      y1={plot.top}
      x2={plot.x(w)}
      y2={plot.bottom}
      stroke={COLOR.ink}
      strokeWidth={STROKE.line}
      opacity={EXTENSION_OPACITY}
    />
  ));
}

/* Two panels on one x axis: |ψ|² above, the energies and the potential below. */
function drawScattering(
  { width }: Frame,
  { xValues, potential, density = [], xName, yName, walls = [], barrier, heightLabel, axisMax, markers = [] }: Props,
  levels: NamedLevel[],
) {
  const domain = [xValues[0], xValues[xValues.length - 1]] as const;
  const topHeight = 220;
  const energyMax = axisMax?.energy ?? Math.max(...potential, ...levels.map((l) => l.value));
  // On a scale holding E = 6V₀ the panel is taller, so that E just above V₀ still
  // stands clear of the step.
  const bottomHeight = energyMax > 3 * Math.max(...potential) ? 360 : 260;
  const densityMax = axisMax?.density ?? Math.max(...density);
  const panel = (indent: number, top: number, height: number, max: number) =>
    plotFrame({
      width: width - indent,
      height,
      at: [indent, top],
      x: { name: xName, domain },
      y: { name: yName, domain: [0, max] },
      // The widest name on the scale, so that a slider does not move the x axis.
      right: levelRoom(nameLevels(energyMax)),
    });
  const lower = topHeight - 14;
  let upper = panel(0, 0, topHeight, densityMax * 1.12);
  // The room above the highest energy holds the names of the walls.
  let under = panel(0, lower, bottomHeight, energyMax * 1.2);
  // Different tick widths must not knock the two x axes out of line.
  const shift = upper.left - under.left;
  if (shift > 0) under = panel(shift, lower, bottomHeight, energyMax * 1.2);
  else if (shift < 0) upper = panel(-shift, 0, topHeight, densityMax * 1.12);

  const points: Point[] = xValues.map((x, i) => [x, density[i]]);
  const edges = [domain[0], ...walls, domain[1]];
  const values = edges.slice(1).map((e, i) => sample(xValues, potential, (edges[i] + e) / 2));
  const middle = markers.reduce((sum, m) => sum + m.x, 0) / (markers.length || 1);

  return {
    height: lower + bottomHeight,
    content: (
      <>
        <Area plot={upper} data={points} />
        <Axes plot={upper} xName={false} yName={false} />
        <Tex x={0} y={16}>
          |ψ(x)|^2
        </Tex>
        <WallLines plot={upper} walls={walls} />
        <Curve plot={upper} data={points} />

        {/* Both axis names start at the left edge, whatever the plot's indent. */}
        <Axes plot={under} yName={false} />
        <Label x={0} y={under.at[1] + 16} muted>
          {yName}
        </Label>
        <WallLines plot={under} walls={walls} />
        <StepPath plot={under} edges={edges} values={values} apparatus={barrier} />
        {heightLabel && <HeightName plot={under} edges={edges} values={values} text={heightLabel} beside />}
        <Levels plot={under} levels={levels} />
        {markers.map((marker) => {
          const left = marker.x <= middle;
          return (
            <MarkerLabel
              key={marker.x}
              x={under.x(marker.x) + (left ? -8 : 8)}
              y={under.top + 14}
              anchor={left ? "end" : "start"}
            >
              {marker.label}
            </MarkerLabel>
          );
        })}
      </>
    ),
  };
}

/**
 * A potential V(x) on a named energy axis, with its energy levels and, on a
 * level, a wavefunction, or |ψ|² in a panel above. Every array must come from the
 * caller's own computation.
 */
export function PotentialDiagram(props: Props) {
  const levels = nameLevels(props.energyLine, props.energyLines);
  return (
    <Figure
      className="not-prose"
      caption={
        props.wavefunction && (
          <>
            <i>ψ</i>(<i>x</i>) is measured from the dashed line. Its height is not an energy.
          </>
        )
      }
    >
      <FigureCanvas
        label={props.ariaLabel}
        draw={(frame) => (props.density ? drawScattering : drawWell)(frame, props, levels)}
        // The density figure spans its panel, as the slider under it does.
        widths={[350, props.density ? 900 : 640]}
      />
    </Figure>
  );
}
