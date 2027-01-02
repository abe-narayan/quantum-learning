"use client";

/**
 * Bars from zero with the number printed on each, for lesson prose and
 * simulators. Short slot names (bit strings, small numbers) stand under upright
 * bars; names too long for that get one row each. A negative value hangs below
 * the zero line (or runs left of it). Every value comes from the caller.
 */
import { FigureCanvas, type Drawing, type Frame } from "@/components/figure/FigureCanvas";
import { Ket, Label, labelWidth, StateDot, Tex } from "@/components/figure/marks";
import { Axes, formatValue, greek, percentTick, plotFrame } from "@/components/figure/plot";
import { formatTick, linearScale, niceTicks } from "@/components/figure/scale";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

export type BarChartEntry = {
  label: string;
  value: number;
  /** A bar the text is about: bold name with a caret, if not every bar has one. */
  highlight?: boolean;
  /** What is printed on the bar, if not the number itself. "" prints nothing. */
  caption?: string;
  /** One qubit's outcome: blue for 0, red for 1, with its half disc. */
  outcome?: 0 | 1;
};

export type BarChartProps = {
  bars: readonly BarChartEntry[];
  /** What the slots are. */
  xName: string;
  /** What the length of a bar measures, with its unit. */
  yName: string;
  ariaLabel: string;
  /** Where the axis ends. Defaults to the longest bar of the whole set. */
  maxValue?: number;
  /** The values are probabilities: print ticks and bars as percentages. */
  percent?: boolean;
  /** Every frame of a set, so that scale and layout hold still across them. */
  all?: readonly (readonly BarChartEntry[])[];
};

/** What the whole set of frames decides about the drawing. */
function measure({ bars, all = [bars], maxValue, percent, xName, yName }: BarChartProps) {
  const every = all.flat();
  const top = maxValue ?? (Math.max(0, ...every.map((e) => Math.abs(e.value))) || 1);
  const signed = every.some((e) => e.value < 0);
  const scale = percent ? 100 : 1;
  const whole = every.every((e) => Math.abs(e.value * scale - Math.round(e.value * scale)) < 1e-9);
  const decimals = percent ? (whole ? 0 : 1) : top > 1 && whole ? 0 : 2;
  /* A negative number takes a true minus sign; a zero takes no sign at all. */
  const minus = (s: string) => (ZERO.test(s.replace(/^[-−]/, "")) ? s.replace(/^[-−]/, "") : s.replace(/^-(?=\d)/, "−"));
  const chance = (value: number) => {
    for (const end of [0, 100]) if (Math.abs(value - end) < 1e-9) return `${end}%`;
    return value > 0 && value < 0.05 ? "<0.1%" : `${formatValue(value, decimals)}%`;
  };
  const text = (e: BarChartEntry) =>
    minus(e.caption ?? (percent ? chance(e.value * 100) : formatValue(e.value * scale, decimals)));
  // |0⟩ and |1⟩ alone are the outcomes of one qubit. Other kets of digits are
  // basis states, written as the bare string.
  const qubit = all.every((f) => f.length === 2 && f[0].label === "|0⟩" && f[1].label === "|1⟩");
  const bare = !qubit && every.every((e) => /^\|\d+⟩$/.test(e.label));
  const name = (e: BarChartEntry) => (bare ? e.label.slice(1, -1) : minus(e.label));
  const outcome = (e: BarChartEntry, i: number) => e.outcome ?? (qubit ? (i === 0 ? 0 : 1) : undefined);
  const marked = every.some((e, i) => outcome(e, i % 2) !== undefined);
  const nameWidth = Math.max(0, ...every.map((e) => labelWidth(name(e))));
  // The step between names that are evenly spaced integers, else 0.
  const numbers = all.reduce((a, b) => (b.length > a.length ? b : a)).map((e) => Number(e.label));
  const gap = numbers[1] - numbers[0];
  const step = numbers.every((n, i) => Number.isInteger(n) && (i === 0 || n - numbers[i - 1] === gap)) ? Math.abs(gap) || 0 : 0;
  return {
    all,
    xName,
    yName,
    top,
    signed,
    slots: Math.max(1, ...all.map((f) => f.length)),
    ticks: niceTicks(signed ? -top : 0, top),
    tick: percent ? percentTick : formatTick,
    text,
    name,
    outcome,
    marked,
    step,
    mark: every.some((e) => e.highlight) && !every.every((e) => e.highlight),
    nameWidth,
    valueWidth: Math.max(0, ...every.map((e) => labelWidth(text(e)))),
    short: every.every((e) => name(e).length <= 3 || /^[\d.+−-]+$/.test(name(e))),
  };
}

type Set = ReturnType<typeof measure>;

/* Too small to see as a bar: "0", "0.00", "0%", "<0.1%". */
const ZERO = /^(0(\.0+)?%?|<0\.1%)$/;
/* Up to this many slots every number is printed. */
const ALL_VALUES = 16;
/* Beyond this many, zeros are left to the baseline. */
const ZERO_VALUES = 12;

/* The mark under or before a highlighted name, the one the circuits use. */
const caret = (d: string) => <path d={d} fill={COLOR.ink} />;

/* A one-letter variable in an axis name is set as math. */
const axisName = (text: string) =>
  text.split(/(?<![\p{L}\p{N}|])([klmn])(?![\p{L}\p{N}’'⟩])/u).map((part, i) =>
    i % 2 ? (
      <tspan key={i} style={{ fontFamily: "var(--serif)", fontStyle: "italic" }}>
        {part}
      </tspan>
    ) : (
      part
    ),
  );

const clamp = (value: number, top: number) => Math.min(top, Math.max(-top, value));

/* Greek and brackets are set in the math face; a name that is all math, in Tex. */
function Name({
  x,
  y,
  anchor,
  bold,
  text,
}: {
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
  bold?: boolean;
  text: string;
}) {
  const weight = bold ? 600 : undefined;
  if (/[|⟨⟩]/.test(text) && !/[A-Za-z]{3}/.test(text)) {
    return (
      <g fontWeight={weight}>
        <Tex x={x} y={y} anchor={anchor}>
          {text}
        </Tex>
      </g>
    );
  }
  return (
    <Label x={x} y={y} anchor={anchor}>
      <tspan fontWeight={weight}>
        {text.split(/([|⟨⟩Α-Ωα-ω]+)/).map((part, i) =>
          i % 2 ? (
            <tspan key={i} style={{ fontFamily: "var(--serif)" }}>
              {part}
            </tspan>
          ) : (
            part
          ),
        )}
      </tspan>
    </Label>
  );
}

const barColor = (outcome: 0 | 1 | undefined) => (outcome === undefined ? COLOR.ink : outcome === 0 ? COLOR.zero : COLOR.one);

/* A bar cut off by the end of the axis: two slanted edges with a gap between. */
const breakMark = (x: number, y: number, width: number) => (
  <path d={`M${x - 3} ${y + 5}L${x + width + 3} ${y - 3}v6L${x - 3} ${y + 11}Z`} fill={COLOR.ground} />
);

/* ------------------------------------------------------------ upright bars */

type Box = { x0: number; x1: number; y0: number; y1: number };

const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

const axisRoom = (set: Set) => Math.ceil(Math.max(...set.ticks.map((t) => labelWidth(set.tick(t))))) + TICK_LENGTH + 6;

/** The room each upright bar gets, or null where the names would not fit. */
function columnPitch(set: Set, width: number) {
  // A few bars spread out, so that the chart still fills the text column.
  const most = set.slots <= 8 ? Math.max(130, 560 / set.slots) : 80;
  const pitch = Math.min(most, (width - axisRoom(set) - 14) / set.slots);
  const nameRoom = set.nameWidth + (set.marked ? 30 : 6);
  return set.short || (nameRoom <= pitch && set.valueWidth <= pitch - 4) ? pitch : null;
}

/* Where the bars and their numbers go. `lost` says that some bar which is not
   zero has no number. */
function layoutColumns(set: Set, bars: readonly BarChartEntry[], pitch: number, { width, narrow }: Frame) {
  const few = set.slots <= ALL_VALUES;
  // Numbers too wide even for two lines: only the marked and the tallest.
  const dense = !few && set.valueWidth > 2 * pitch - 4;
  const head = !few && !dense && set.valueWidth > pitch - 4 ? 40 : 22;
  const data = (narrow ? 140 : 160) + (set.signed ? 40 : 0);
  const drop = set.signed ? 44 : 24;
  const nameGap = set.mark ? 34 : 24;
  const frameHeight = 34 + head + data + drop + 30;
  const framed = plotFrame({
    width: axisRoom(set) + pitch * set.slots + 14,
    height: frameHeight,
    x: { name: set.xName },
    y: { name: set.yName, domain: [set.signed ? -set.top : 0, set.top], ticks: set.ticks, format: set.tick },
  });
  const top = framed.top + head;
  const plot = { ...framed, top, y: linearScale(framed.yAxis.domain, [framed.bottom, top]) };
  const zero = plot.y(0);
  const widest = set.marked || set.slots <= 4 ? 56 : pitch >= 40 ? 40 : 24;
  const barWidth = Math.max(1, Math.min(widest, pitch - Math.min(9, pitch / 4)));

  const slots = bars.map((entry, i) => {
    const cx = plot.left + pitch * (i + 0.5);
    const end = plot.y(clamp(entry.value, set.top));
    return { entry, i, cx, end, rect: { x0: cx - barWidth / 2, x1: cx + barWidth / 2, y0: Math.min(end, zero), y1: Math.max(end, zero) } };
  });

  /* Values: the marked and the longest first, each only where it has room. With
     few slots a number stays on its own bar or the chart turns into rows. With
     many, numbers may step aside, and if one still has no room only the marked
     and the tallest are printed. */
  const tallest = Math.max(...bars.map((e) => Math.abs(e.value)));
  const key = (e: BarChartEntry) => !!e.highlight || (tallest > 0 && Math.abs(e.value) > 0.999 * tallest);
  const placed: Box[] = [];
  let lost = false;
  let zeroLost = false;
  let values = slots
    .filter(({ entry }) => !dense || key(entry))
    .sort((a, b) => Number(!!b.entry.highlight) - Number(!!a.entry.highlight) || Math.abs(b.entry.value) - Math.abs(a.entry.value))
    .flatMap(({ entry, cx, end, i }) => {
      const text = set.text(entry);
      const isZero = ZERO.test(text);
      if (!text || (isZero && set.slots > ZERO_VALUES)) return [];
      const half = labelWidth(text) / 2;
      const x = Math.min(Math.max(cx, plot.left + half + 4), Math.max(width, plot.right) - half - 1);
      const below = entry.value < 0;
      // 4 on each side keeps 8 between two numbers.
      const box = (y: number) => ({ x0: x - half - 4, x1: x + half + 4, y0: y - 13, y1: y + 3 });
      const start = below ? end + 19 : end - 8;
      const hit = (y: number) => placed.some((p) => overlaps(box(y), p));
      const onBar = (y: number) => slots.find((other) => other.i !== i && overlaps(box(y), other.rect));
      /* Values wider than their slots alternate between two lines. */
      let y = start + (head > 22 && i % 2 ? (below ? 18 : -18) : 0);
      if (!few) {
        for (const other of slots) {
          if (other.i !== i && overlaps(box(y), other.rect)) y = below ? other.rect.y1 + 19 : other.rect.y0 - 8;
        }
        for (let k = 0; k < 2 && hit(y); k += 1) y += below ? 18 : -18;
      }
      if (hit(y) || (few && onBar(y)) || y < 34 || y > plot.bottom + drop - 14 || Math.abs(y - start) > 44) {
        if (isZero) zeroLost = true;
        else lost = true;
        return [];
      }
      placed.push(box(y));
      return [{ i, x, y, text }];
    });
  // All the zeros or none of them.
  if (zeroLost) values = values.filter((v) => !ZERO.test(v.text));
  if (lost && !few) values = values.filter((v) => key(bars[v.i]));

  return { height: frameHeight + nameGap - 24, plot, slots, barWidth, values, lost, drop, nameGap };
}

function drawColumns(set: Set, bars: readonly BarChartEntry[], pitch: number, frame: Frame): Drawing {
  const { height, plot, slots, barWidth, values, drop, nameGap } = layoutColumns(set, bars, pitch, frame);

  /* Names: all of them if they fit, else the marked ones and every k-th, or the
     multiples of a round step where the names are evenly spaced integers. */
  const nameY = plot.bottom + drop;
  const every = Math.max(1, Math.ceil((set.nameWidth + 8) / pitch));
  const round = set.step * ([1, 2, 5, 10, 20, 50, 100].find((k) => k >= every) ?? every);
  const taken: Box[] = [];
  const names = [...slots]
    .sort((a, b) => Number(!!b.entry.highlight) - Number(!!a.entry.highlight) || a.i - b.i)
    .filter(({ entry, cx, i }) => {
      const due = every === 1 || (round ? Number(entry.label) % round === 0 : i % every === 0);
      if (!entry.highlight && !due) return false;
      const half = labelWidth(set.name(entry)) / 2;
      const box = { x0: cx - half - 3, x1: cx + half + 3, y0: 0, y1: 1 };
      if (taken.some((p) => overlaps(box, p))) return false;
      taken.push(box);
      return true;
    });

  const nameHalf = labelWidth(set.xName) / 2;
  return {
    height,
    content: (
      <>
        <Axes plot={plot} xName={false} />
        {set.mark && slots.map(({ entry, i, cx }) => entry.highlight && <g key={i}>{caret(`M${cx} ${nameY + 5}l-6 9h12z`)}</g>)}
        {slots.map(({ entry, i, end, rect }) => (
          <g key={i}>
            <rect x={rect.x0} y={rect.y0} width={barWidth} height={rect.y1 - rect.y0} fill={barColor(set.outcome(entry, i))} />
            {Math.abs(entry.value) > set.top * 1.001 && breakMark(rect.x0, entry.value < 0 ? end - 14 : end + 8, barWidth)}
          </g>
        ))}
        {values.map(({ i, x, y, text }) => (
          <Label key={i} x={x} y={y} anchor="middle">
            {greek(text)}
          </Label>
        ))}
        {names.map(({ entry, i, cx }) => {
          const outcome = set.outcome(entry, i);
          const name = set.name(entry);
          if (outcome === undefined) return <Name key={i} x={cx} y={nameY} anchor="middle" bold={entry.highlight} text={name} />;
          const ket = /^\|?[01]⟩?$/.test(name);
          const start = cx - (ket ? 22 : labelWidth(name) + 24) / 2;
          return (
            <g key={i}>
              {ket ? (
                <>
                  <StateDot cx={cx - 14} cy={nameY - 6} r={9} outcome={outcome} />
                  <Ket label={name.replace(/[|⟩]/g, "")} x={cx} y={nameY} />
                </>
              ) : (
                <>
                  <StateDot cx={start + 9} cy={nameY - 6} r={9} outcome={outcome} />
                  <Name x={start + 24} y={nameY} anchor="start" bold={entry.highlight} text={name} />
                </>
              )}
            </g>
          );
        })}
        <Label x={Math.max(nameHalf, (plot.left + plot.right) / 2)} y={nameY + nameGap} anchor="middle" muted>
          {axisName(set.xName)}
        </Label>
      </>
    ),
  };
}

/* --------------------------------------------------------- one row per bar */

/* Breaks a name at spaces so that no line is wider than `room`, if it can. */
function wrap(text: string, room: number) {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && labelWidth(`${last} ${word}`) <= room) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

function drawRows(set: Set, bars: readonly BarChartEntry[], frame: Frame): Drawing {
  const width = Math.min(frame.width, 720);
  const dot = set.marked ? 24 : 0;
  const beside = width >= 560 && set.nameWidth + dot <= width * 0.42;
  const gutter = set.mark ? 16 : 0;
  const nameRoom = beside ? set.nameWidth + dot + gutter + 14 : 0;
  const valueRoom = set.valueWidth + 10;
  const domain = [set.signed ? -set.top : 0, set.top] as const;
  /* Without names beside the bars, the left edge leaves room for half of the zero tick under the axis. */
  const left = nameRoom || Math.ceil(labelWidth(set.tick(0)) / 2) + 2;
  const x = linearScale(domain, [left + (set.signed ? valueRoom : 0), width - valueRoom]);
  /* A name under no gutter starts right of the zero line, which "0%" moves in. */
  const indent = set.signed ? gutter : Math.max(gutter || 12, left + 5);

  let y = 28;
  const rows = bars.map((entry, i) => {
    const lines = beside ? [set.name(entry)] : wrap(set.name(entry), width - dot - indent);
    /* The tallest frame sets the row, so rows do not move between frames. */
    const count = beside
      ? 0
      : Math.max(...set.all.map((f) => (f[i] ? wrap(set.name(f[i]), width - dot - indent).length : 1)));
    const row = { entry, i, lines, labelY: y + (beside ? 22 : 16), barY: y + (beside ? 7 : count * 20 + 6) };
    y += beside ? 32 : count * 20 + 34;
    return row;
  });
  const axisY = y + 6;
  const nameHalf = labelWidth(set.yName) / 2;
  const line = (x1: number, y1: number, x2: number, y2: number) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={STROKE.line} />
  );

  return {
    height: axisY + 54,
    content: (
      <>
        <Label x={0} y={16} muted>
          {axisName(set.xName)}
        </Label>
        {rows.map(({ entry, i, lines, labelY, barY }) => {
          const outcome = set.outcome(entry, i);
          const end = x(clamp(entry.value, set.top));
          const nameX = beside ? nameRoom - 14 : dot + indent;
          const dotX = beside ? nameX - labelWidth(set.name(entry)) - 15 : indent + 9;
          return (
            <g key={i}>
              {outcome !== undefined && <StateDot cx={dotX} cy={labelY - 6} r={8} outcome={outcome} />}
              {set.mark &&
                entry.highlight &&
                caret(`M${beside ? nameX - labelWidth(set.name(entry)) - dot - 6 : 10} ${labelY - 6}l-9 -6v12z`)}
              {lines.map((text, k) => (
                <Name key={k} x={nameX} y={labelY + 20 * k} anchor={beside ? "end" : "start"} bold={entry.highlight} text={text} />
              ))}
              <rect x={Math.min(end, x(0))} y={barY} width={Math.abs(end - x(0))} height={18} fill={barColor(outcome)} />
              {Math.abs(entry.value) > set.top * 1.001 && (
                <path d={`M${end - 16} ${barY - 3}h6l-8 24h-6Z`} fill={COLOR.ground} />
              )}
              {/* Under a name the zero line runs beside the bar only, never through words. */}
              {set.signed && !beside && line(x(0), barY - 4, x(0), barY + 22)}
              <Label x={entry.value < 0 ? end - 8 : end + 8} y={barY + 15} anchor={entry.value < 0 ? "end" : "start"}>
                {greek(set.text(entry))}
              </Label>
            </g>
          );
        })}
        {(beside || !set.signed) && line(x(0), 28, x(0), axisY)}
        {line(x(domain[0]), axisY, x(domain[1]), axisY)}
        {set.ticks.map((t) => (
          <g key={t}>
            {line(x(t), axisY, x(t), axisY + TICK_LENGTH)}
            <Label x={x(t)} y={axisY + 24} anchor="middle" muted>
              {set.tick(t)}
            </Label>
          </g>
        ))}
        <Label x={Math.min(width - nameHalf, Math.max(nameHalf, (x(domain[0]) + x(domain[1])) / 2))} y={axisY + 46} anchor="middle" muted>
          {set.yName}
        </Label>
      </>
    ),
  };
}

const largestWidth = (set: Set) => {
  const wide = columnPitch(set, 900);
  return wide === null ? 720 : Math.min(900, Math.max(350, Math.ceil(axisRoom(set) + wide * set.slots + 14)));
};

/** The width of the widest drawing, for a box that is to fit it. */
export const chartWidth = (props: BarChartProps) => largestWidth(measure(props));

export function BarChart(props: BarChartProps) {
  const { bars, ariaLabel } = props;
  const set = measure(props);
  const largest = largestWidth(set);

  return (
    <div className="not-prose my-(--gap-figure) in-[.panel]:my-0 in-[figure]:my-0">
      <FigureCanvas
        label={ariaLabel}
        widths={[350, largest]}
        draw={(frame) => {
          const pitch = columnPitch(set, frame.width);
          // Every frame is tried, so that dragging never turns columns into rows.
          const rows =
            pitch === null || (set.slots <= ALL_VALUES && set.all.some((f) => layoutColumns(set, f, pitch, frame).lost));
          return rows ? drawRows(set, bars, frame) : drawColumns(set, bars, pitch, frame);
        }}
      />
      {/* The drawing is one image to a screen reader; the numbers are here. The
          box hides them: a table ignores a 1px width and would widen the page. */}
      <div className="sr-only">
        <table>
          <thead>
            <tr>
              <th scope="col">{set.xName}</th>
              <th scope="col">{set.yName}</th>
            </tr>
          </thead>
          <tbody>
            {bars.map((entry, i) => (
              <tr key={i}>
                <th scope="row">{entry.label}</th>
                <td>{set.text(entry)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
