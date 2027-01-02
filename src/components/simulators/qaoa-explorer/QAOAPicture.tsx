"use client";

/**
 * The picture: the graph with its two groups above and below a line, the average
 * cut as a contour map over the two angles with a point to drag, and the chance
 * of each cut.
 */
import { memo } from "react";
import { Handle } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth, StateDot, type Point } from "@/components/figure/marks";
import { Axes, Bars, Contours, percentTick, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { PICTURE_WIDTHS, usePictureHeight } from "../shared/SimulatorFrame";
import { allLikely, BETA_MAX, GAMMA_MAX, snapAngle, type Cut } from "./model";
import { cutPhrase, floorTo, percent } from "./narration";
import type { QaoaGraphPreset } from "./presets";

type Box = { x: number; y: number; width: number; height: number };

type Props = {
  preset: QaoaGraphPreset;
  cuts: readonly Cut[];
  /** The cut the graph is drawn with. */
  shown: number;
  gamma: number;
  beta: number;
  average: number;
  /** The average cut anywhere on the map. */
  surface: (gamma: number, beta: number) => number;
  onChange: (gamma: number, beta: number) => void;
};

/** Height of the bars where they run under the graph and the map. */
const BARS_HEIGHT = 222;
/** Extra room over the map, so that the point clears the axis name. */
const HEADROOM = 10;
const BARS_NAME = ["bit string or its mirror,", "and edges it cuts"];

function graph(box: Box, { preset, cuts, shown }: Props) {
  const { bits, size } = cuts[shown];
  const { edges, places } = preset;
  const top = box.y + 26;
  const room = box.height - 26;
  const line = top + room / 2;
  // Clear of "bit 0", and of a number standing left of its disc.
  const from = box.x + 66;
  const across = box.width - 96;
  // Group 0 stands above the line and group 1 below it.
  const at = places.map(([share, away], i): Point => [
    from + share * across,
    line + (bits[i] === "0" ? -1 : 1) * away * room,
  ]);
  return (
    <g>
      <Label x={box.x} y={box.y + 18}>
        {allLikely(cuts) ? `${bits}, one of ${2 * cuts.length} equally likely` : `${bits} ${cutPhrase(size, edges.length)}`}
      </Label>
      <line x1={box.x} y1={line} x2={box.x + box.width - 4} y2={line} stroke={COLOR.ink2} strokeWidth={STROKE.line} />
      <Label x={box.x} y={line - 9} color={COLOR.zero}>
        bit 0
      </Label>
      <Label x={box.x} y={line + 21} color={COLOR.one}>
        bit 1
      </Label>
      {edges.map(([i, j]) => (
        <line
          key={`${i}-${j}`}
          x1={at[i][0]}
          y1={at[i][1]}
          x2={at[j][0]}
          y2={at[j][1]}
          stroke={COLOR.ink}
          strokeWidth={bits[i] === bits[j] ? STROKE.line : STROKE.curve}
        />
      ))}
      {at.map(([cx, cy], i) => {
        const share = places[i][0];
        const left = share < 0.4;
        // A vertex in the middle has edges on both sides, so its number steps away from them.
        const others = edges.filter((edge) => edge.includes(i)).map(([a, b]) => at[a === i ? b : a][1]);
        const below = others.reduce((sum, y) => sum + y, 0) / others.length > cy;
        const drop = left || share > 0.6 ? 5.5 : below ? 1 : 13;
        return (
          <g key={i}>
            {/* The disc is half empty, so it needs a ground to hide the edges. */}
            <circle cx={cx} cy={cy} r={11} fill={COLOR.ground} />
            <StateDot cx={cx} cy={cy} r={11} outcome={bits[i] === "0" ? 0 : 1} />
            <Label x={cx + (left ? -16 : 15)} y={cy + drop} anchor={left ? "end" : "start"} halo="ground">
              {String(i)}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

/* The map does not move with the angles, but `map` makes a new plot each time.
   This redraws only when something the contours are made of changes. */
const Landscape = memo(
  Contours,
  (a, b) =>
    a.value === b.value &&
    a.levels === b.levels &&
    a.plot.left === b.plot.left &&
    a.plot.right === b.plot.right &&
    a.plot.top === b.plot.top &&
    a.plot.bottom === b.plot.bottom,
);

function map(box: Box, { preset, gamma, beta, average, surface, onChange }: Props) {
  const plot = plotFrame({
    at: [box.x, box.y + HEADROOM],
    width: box.width,
    height: box.height - HEADROOM,
    right: 24,
    x: { name: "cost angle γ, radians", domain: [0, Math.PI], unit: Math.PI },
    y: { name: "mixer angle β, radians", domain: [0, Math.PI / 2], unit: Math.PI },
  });
  const x = plot.x(gamma);
  const y = plot.y(beta);
  const set = (g: number, b: number) => onChange(snapAngle(g, GAMMA_MAX), snapAngle(b, BETA_MAX));
  // At an end of the map the outward arrow goes, and with it its overlap with the ticks.
  const open = { left: gamma > 0, right: gamma < GAMMA_MAX, up: beta < BETA_MAX, down: beta > 0 };
  return (
    <g>
      <Landscape plot={plot} value={surface} levels={preset.levels} />
      <Axes plot={{ ...plot, at: [box.x, box.y] }} />
      {/* A click places the point. It is not a press, so a swipe can still scroll the page. */}
      <rect
        x={plot.left}
        y={plot.top}
        width={plot.right - plot.left}
        height={plot.bottom - plot.top}
        fill="transparent"
        style={{ cursor: "crosshair" }}
        onClick={(event) => {
          const toDrawing = event.currentTarget.getScreenCTM()!.inverse();
          const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(toDrawing);
          set(plot.x.invert(point.x), plot.y.invert(point.y));
        }}
      />
      <Handle
        axis="both"
        x={x}
        y={y}
        arrows={(["up", "down", "left", "right"] as const).filter((way) => open[way])}
        label="Angles γ and β"
        valueText={`γ ${gamma.toFixed(2)}, β ${beta.toFixed(2)}, average ${floorTo(average, 2)} edges cut`}
        onMove={([px, py]) => set(plot.x.invert(px), plot.y.invert(py))}
        onNudge={(dx, dy, fine) => {
          const step = fine ? 0.01 : 0.05;
          set(gamma + dx * step, beta - dy * step);
        }}
      />
    </g>
  );
}

function bars(box: Box, { cuts, shown }: Props) {
  const name = labelWidth(BARS_NAME.join(" ")) > box.width ? BARS_NAME : [BARS_NAME.join(" ")];
  const plot = plotFrame({
    at: [box.x, box.y],
    width: box.width,
    height: box.height - 30 - 18 * (name.length - 1),
    x: { name: name.join(" ") },
    // The room above 100% keeps the figure over a tall bar clear of the axis name.
    y: { name: "chance of each cut", format: percentTick, domain: [0, 1.15], ticks: [0, 0.5, 1] },
  });
  const pitch = (plot.right - plot.left) / cuts.length;
  const centre = (i: number) => plot.left + pitch * (i + 0.5);
  const marked = allLikely(cuts) ? undefined : shown;
  // Every bar is named where the strings fit, else the marked one and the ends.
  const width = labelWidth(cuts[0].bits);
  const named =
    width <= pitch - 2
      ? [...cuts.keys()]
      : [marked ?? 0, 0, cuts.length - 1].reduce<number[]>(
          (kept, i) => (kept.every((k) => Math.abs(k - i) * pitch >= width + 8) ? [...kept, i] : kept),
          [],
        );
  // Bars come sorted by edges cut, so each size is one run of them.
  const sizes = [...new Set(cuts.map((cut) => cut.size))];
  return (
    <g>
      <Axes plot={plot} xName={false} />
      {/* Bars writes one line under each slot, and these names take two. */}
      <Bars
        plot={plot}
        kind="register"
        values={cuts.map((cut) => cut.chance)}
        labels={cuts.map(() => "")}
        marked={marked}
        format={percent}
      />
      {named.map((i) => (
        <g key={i} fontWeight={i === marked ? 600 : undefined}>
          {[cuts[i].bits, cuts[i].mirror].map((bits, row) => (
            <Label key={bits} x={centre(i)} y={plot.bottom + 22 + 18 * row} anchor="middle" muted={i !== marked}>
              {bits}
            </Label>
          ))}
        </g>
      ))}
      {sizes.map((size) => {
        const first = cuts.findIndex((cut) => cut.size === size);
        const count = cuts.filter((cut) => cut.size === size).length;
        const a = plot.left + pitch * first + 3;
        const b = plot.left + pitch * (first + count) - 3;
        const mid = (a + b) / 2;
        const y = plot.bottom + 53;
        return (
          <g key={size}>
            <path d={`M${a} ${y - 6}v6H${mid - 9}M${mid + 9} ${y}H${b}v-6`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Label x={mid} y={y + 5.5} anchor="middle">
              {String(size)}
            </Label>
          </g>
        );
      })}
      {name.map((words, row) => (
        <Label key={words} x={(plot.left + plot.right) / 2} y={plot.bottom + 78 + 18 * row} anchor="middle" muted>
          {words}
        </Label>
      ))}
    </g>
  );
}

export function QAOAPicture(props: Props) {
  const pictureHeight = usePictureHeight();
  const { preset, cuts, shown } = props;

  const draw = ({ width, narrow }: Frame) => {
    // The inset of the strip and the controls under the picture.
    const x = width < 560 ? 20 : 28;
    let boxes: { graph: Box; map: Box; bars: Box };
    let height: number;
    if (narrow) {
      // Short enough that the drawing and the first control share a phone screen.
      const inner = width - x - 8;
      boxes = {
        graph: { x, y: 4, width: inner, height: 140 },
        map: { x, y: 144, width: inner, height: 236 },
        // Eight pairs of bit strings need the whole width.
        bars: { x, y: 382, width: width - x, height: 182 },
      };
      height = 564;
    } else {
      height = Math.max(440, pictureHeight(width));
      const left = Math.round(width * 0.4);
      const column = left - x;
      const beside = { x: left + 16, width: width - left - 24 };
      // Few bars fit under the graph, which leaves the map the whole height.
      if (cuts.length <= 4) {
        const top = Math.round(height * 0.42);
        boxes = {
          graph: { x, y: 10, width: column, height: top - 18 },
          map: { ...beside, y: 10, height: height - 14 },
          bars: { x, y: top, width: column, height: height - top - 4 },
        };
      } else {
        const top = height - BARS_HEIGHT;
        boxes = {
          graph: { x, y: 10, width: column, height: top - 20 },
          map: { ...beside, y: 10, height: top - 10 },
          bars: { x, y: top, width: width - x - 8, height: BARS_HEIGHT },
        };
      }
    }
    return {
      height,
      content: (
        <>
          {graph(boxes.graph, props)}
          {map(boxes.map, props)}
          {bars(boxes.bars, props)}
        </>
      ),
    };
  };

  const { bits, size } = cuts[shown];
  return (
    <FigureCanvas
      role="group"
      widths={PICTURE_WIDTHS}
      label={`The graph with cut ${bits}, which ${cutPhrase(size, preset.edges.length)}. A contour map of the average number of edges cut over the angles γ and β, and a bar for the chance of each cut.`}
      draw={draw}
    />
  );
}
