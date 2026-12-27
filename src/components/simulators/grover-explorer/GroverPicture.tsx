"use client";

/**
 * The picture: the signed amplitude of every item with their average, and the
 * chance of the marked item against the number of rounds. Under 800px the second
 * plot goes below the first, except on a short screen.
 */
import { Handle } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth } from "@/components/figure/marks";
import { AVERAGE_ROOM, Axes, Dots, formatValue, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE, TEXT } from "@/components/figure/spec";
import { PICTURE_WIDTHS, usePictureHeight } from "../shared/SimulatorFrame";
import { percent } from "./narration";

const SIDE_BY_SIDE = 800;
/* On a short screen the two plots stand side by side from here. */
const SIDE_WHEN_SHORT = 520;
const CURVE_WIDTH = 336;
/* Under the lowest bar: its value, the bit strings, the handle and its name. */
const BELOW_BARS = 114;
/* Above this many items only the marked bar and the named one show an old mark. */
export const MARK_ALL_UP_TO = 8;

const px = (value: number) => Math.round(value * 100) / 100;

type Props = {
  /** Amplitude of every item now, and one half step ago. */
  values: readonly number[];
  previous?: readonly number[];
  /** Bit strings, one per item. */
  labels: readonly string[];
  marked: number;
  /** Chance of the marked item after 0, 1, 2, ... rounds, as far as the reader has gone. */
  chances: readonly number[];
  /** The round on screen. */
  round: number;
  lastRound: number;
  onMark: (item: number) => void;
};

function bars(
  { values, previous, labels, marked, onMark }: Props,
  { width, height, narrow }: { width: number; height: number; narrow: boolean },
) {
  const items = values.length;
  // Every bar is the average before the first oracle call: nothing to show.
  const flat = values.every((v) => Math.abs(v - values[0]) < 1e-9);
  const mean = values.reduce((sum, v) => sum + v, 0) / items;
  const at = [narrow ? 10 : 20, 8] as const;
  const plot = plotFrame({
    at,
    width: width - at[0],
    // A slot axis keeps 74px below itself. This one needs BELOW_BARS.
    height: height - at[1] - (BELOW_BARS - 74),
    x: { name: "item" },
    // Room over a bar of height 1 for its value.
    y: { name: "amplitude", domain: [-1, 1.2], ticks: [-1, -0.5, 0, 0.5, 1] },
    // The handle on the last item needs 19px for its arrowhead.
    right: narrow ? 20 : AVERAGE_ROOM,
  });
  const { left, right, top, bottom, y } = plot;
  const pitch = (right - left) / items;
  const bar = Math.max(2, Math.min(40, Math.floor(pitch * 0.6)));
  const centre = (i: number) => left + pitch * (i + 0.5);
  const zero = y(0);
  const meanY = y(mean);

  /* A value's words stand past its bar and the average. Where the old mark
     reaches further than the bar, words there would read as the mark's value,
     so they go across the zero line. */
  const wordY = (i: number) => {
    const v = values[i];
    const old = previous?.[i] ?? v;
    const covered = Math.abs(old) > Math.abs(v) + 1e-9 && (Math.abs(v) < 1e-9 || old * v > 0);
    const below = covered ? old > 0 : v < -1e-9;
    const ends = [zero, flat ? zero : meanY, covered ? zero : y(v)];
    return px(below ? Math.max(...ends) + 19 : Math.min(...ends) - 8);
  };
  const word = (i: number, text: string) => {
    const half = labelWidth(text) / 2;
    return (
      <Label x={px(Math.min(right - half, Math.max(left + half + 4, centre(i))))} y={wordY(i)} anchor="middle" halo="ground">
        {i === marked ? <tspan fontWeight={600}>{text}</tspan> : text}
      </Label>
    );
  };
  // One unmarked bar, well away from the marked one, is named for all of them.
  const other = marked < items / 2 ? Math.floor(items * 0.8) : Math.floor(items * 0.2);

  const allFit = labels.every((text) => labelWidth(text) <= pitch - 6);
  const labelX = (i: number) => {
    const half = labelWidth(labels[i]) / 2;
    return Math.min(right - half, Math.max(left + half, centre(i)));
  };
  const ends = [0, items - 1];
  const markedFits = ends.every((end) => Math.abs(labelX(marked) - labelX(end)) >= labelWidth(labels[marked]) + 8);
  const named = allFit ? labels.map((_, i) => i) : markedFits ? [...ends, marked] : ends;
  const markedName = `marked |${labels[marked]}⟩`;
  const markedHalf = labelWidth(markedName) / 2 + 8;

  return (
    <g>
      <Axes plot={plot} xName={false} />
      {values.map((v, i) => (
        <rect key={i} x={px(centre(i) - bar / 2)} y={px(Math.min(y(v), zero))} width={bar} height={px(Math.abs(y(v) - zero))} fill={COLOR.ink} />
      ))}
      {!flat && (
        <g>
          <line x1={left} x2={right} y1={px(meanY)} y2={px(meanY)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          {/* Inside a bar the same dashes turn to the ground color. */}
          {values.map((v, i) =>
            v * mean > 0 && Math.abs(v) > Math.abs(mean) ? (
              <line
                key={i}
                x1={px(centre(i) - bar / 2)}
                x2={px(centre(i) + bar / 2)}
                y1={px(meanY)}
                y2={px(meanY)}
                stroke={COLOR.ground}
                strokeWidth={STROKE.line}
                strokeDasharray={LEVEL_DASH}
                strokeDashoffset={px(centre(i) - bar / 2 - left)}
              />
            ) : null,
          )}
          {narrow ? (
            <g>
              <line x1={right - 140} x2={right - 116} y1={at[1] + 11} y2={at[1] + 11} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
              <Label x={right} y={at[1] + 16} anchor="end" muted>
                average {formatValue(mean, 3)}
              </Label>
            </g>
          ) : (
            <g>
              <Label x={px(right + 6)} y={px(meanY - 3)} muted>
                average
              </Label>
              <Label x={px(right + 6)} y={px(meanY + 15)} muted>
                {formatValue(mean, 3)}
              </Label>
            </g>
          )}
        </g>
      )}
      {previous?.map((v, i) => {
        // With many items the marks of neighbours run together into a second line.
        if (Math.abs(v - values[i]) < 1e-9 || (items > MARK_ALL_UP_TO && i !== marked && i !== other)) return null;
        // Wide enough to find when the bars are a few pixels wide.
        const half = Math.max(12, bar + 6) / 2;
        const line = (reach: number, color: string) => (
          <line x1={px(centre(i) - reach)} x2={px(centre(i) + reach)} y1={px(y(v))} y2={px(y(v))} stroke={color} strokeWidth={STROKE.curve} />
        );
        return (
          <g key={i}>
            {line(half, COLOR.ink)}
            {/* Inside a longer bar the mark turns to the ground color. */}
            {v * values[i] > 0 && Math.abs(v) < Math.abs(values[i]) ? line(bar / 2, COLOR.ground) : null}
          </g>
        );
      })}
      {flat ? (
        word(Math.floor(items / 2), `each ${formatValue(values[0], 3)}`)
      ) : (
        <>
          {word(marked, formatValue(values[marked], 3))}
          {word(other, `others ${formatValue(values[other], 3)}`)}
        </>
      )}
      {named.map((i) => (
        <Label key={i} x={px(labelX(i))} y={bottom + 42} anchor="middle" muted={i !== marked}>
          <tspan fontWeight={i === marked ? 600 : undefined}>{labels[i]}</tspan>
        </Label>
      ))}
      {/* A press anywhere over an item marks it; the handle is the keyboard's way. */}
      {labels.map((text, i) => (
        <rect
          key={text}
          x={px(left + pitch * i)}
          y={top}
          width={px(pitch)}
          height={bottom - top + 48}
          fill="transparent"
          style={{ cursor: "pointer" }}
          onClick={() => onMark(i)}
        />
      ))}
      <Handle
        axis="x"
        x={centre(marked)}
        y={bottom + 69}
        label="Marked item"
        value={marked}
        min={0}
        max={items - 1}
        step={1}
        valueText={`|${labels[marked]}⟩, item ${marked + 1} of ${items}`}
        fromPoint={([x]) => (x - left) / pitch - 0.5}
        onChange={onMark}
      />
      <Label x={px(Math.min(width - markedHalf, Math.max(markedHalf, centre(marked))))} y={bottom + 108} anchor="middle">
        marked <tspan style={{ fontFamily: "var(--serif)", fontSize: TEXT.math }}>|{labels[marked]}⟩</tspan>
      </Label>
    </g>
  );
}

function rounds(
  { chances, round, lastRound }: Props,
  { at, width, height }: { at: readonly [number, number]; width: number; height: number },
) {
  const plot = plotFrame({
    at,
    width,
    height,
    x: { name: "rounds", domain: [0, lastRound], ticks: [0, 3, 6, 9, 12, 15, 18], gutter: 14 },
    y: { name: "chance of the marked item", format: (tick) => `${tick}%`, domain: [0, 100], ticks: [0, 50, 100] },
  });
  const x = plot.x(round);
  const y = plot.y(chances[round] * 100);
  // Beside the ring, on the side with room, and under it at the top of the plot.
  const early = round < lastRound * 0.7;

  return (
    <g>
      <Axes plot={plot} />
      {/* Stems, not a curve: there is no chance between two rounds. */}
      {chances.map((chance, k) => (
        <line key={k} x1={px(plot.x(k))} x2={px(plot.x(k))} y1={px(plot.y(0))} y2={px(plot.y(chance * 100))} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      ))}
      <Dots plot={plot} points={chances.map((chance, k) => [k, chance * 100])} />
      <circle cx={px(x)} cy={px(y)} r={9} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
      <Label x={px(early ? x + 13 : x - 13)} y={px(y < plot.top + 24 ? y + 24 : y - 8)} anchor={early ? "start" : "end"} halo="ground">
        <tspan fontWeight={600}>{percent(chances[round])}</tspan>
      </Label>
    </g>
  );
}

export function GroverPicture(props: Props) {
  const pictureHeight = usePictureHeight();
  const { values, labels, marked, round, chances } = props;
  const items = values.length;
  const other = marked === 0 ? 1 : 0;
  const mean = values.reduce((sum, v) => sum + v, 0) / items;

  const draw = ({ width, narrow }: Frame) => {
    // From this width the picture is 260 high only on a short screen.
    const short = width >= SIDE_WHEN_SHORT && pictureHeight(width) === 260;
    const side = short || width >= SIDE_BY_SIDE;
    const curveWidth = short ? Math.min(CURVE_WIDTH, Math.round(width * 0.36)) : CURVE_WIDTH;
    const barsWidth = side ? width - curveWidth - 20 : width;
    const barsHeight = short ? 260 : side ? Math.max(440, pictureHeight(width)) : narrow ? 340 : 360;
    const curve = side
      ? { at: [width - curveWidth, 8] as const, width: curveWidth - 20, height: barsHeight - (short ? 26 : 60) }
      : { at: [narrow ? 10 : 20, barsHeight + 10] as const, width: width - (narrow ? 20 : 40), height: narrow ? 210 : 230 };
    return {
      height: side ? barsHeight : barsHeight + curve.height + 18,
      content: (
        <>
          {bars(props, { width: barsWidth, height: barsHeight, narrow: narrow || (short && barsWidth < 520) })}
          {rounds(props, curve)}
        </>
      ),
    };
  };

  return (
    <FigureCanvas
      role="group"
      label={`Amplitudes of the ${items} items. The marked item |${labels[marked]}⟩ has ${formatValue(values[marked], 3)}, each of the others has ${formatValue(values[other], 3)}, and their average is ${formatValue(mean, 3)}. A second plot shows the chance of the marked item against rounds, ${percent(chances[round])} at round ${round}.`}
      widths={PICTURE_WIDTHS}
      draw={draw}
    />
  );
}
