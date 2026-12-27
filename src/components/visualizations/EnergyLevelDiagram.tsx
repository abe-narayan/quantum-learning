"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, labelWidth, Tex } from "@/components/figure/marks";
import { formatTick, linearScale, niceTicks } from "@/components/figure/scale";
import { COLOR, HALO, LEVEL_DASH, STROKE, TEXT, TICK_LENGTH } from "@/components/figure/spec";
import { parseTex } from "@/components/figure/tex";

export type EnergyLevel = {
  label: string;
  energy: number;
  /** The level under discussion: drawn heavier. */
  highlight?: boolean;
};

const TOP = 34;
/* Least distance between two level names. */
const LINE = 22;

const clamp = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(value, hi));

/**
 * Moves label positions apart until they are `gap` from each other, each run of
 * crowded labels centred on the things they name, all inside [lo, hi].
 */
export function spread(ys: readonly number[], gap: number, lo: number, hi: number): number[] {
  const block = (items: number[]) => {
    const span = (items.length - 1) * gap;
    const mean = items.reduce((sum, i) => sum + ys[i], 0) / items.length;
    return { items, top: clamp(mean - span / 2, lo, hi - span) };
  };
  const blocks: ReturnType<typeof block>[] = [];
  for (const i of ys.map((_, k) => k).sort((a, b) => ys[a] - ys[b])) {
    let next = block([i]);
    for (let last = blocks.at(-1); last && last.top + last.items.length * gap > next.top; last = blocks.at(-1)) {
      blocks.pop();
      next = block([...last.items, ...next.items]);
    }
    blocks.push(next);
  }
  const placed = new Array<number>(ys.length);
  for (const { items, top } of blocks) items.forEach((i, k) => (placed[i] = top + k * gap));
  return placed;
}

/* Room around "=" and around a "+" that joins two terms. The "₃/₂" of "2p₃/₂"
   becomes one subscript, or its slash would stand full size between two digits. */
const spaced = (text: string) =>
  text
    .replace(/([₀-₉])\/([₀-₉])/g, (_, a: string, b: string) => `_{${a.charCodeAt(0) - 0x2080}/${b.charCodeAt(0) - 0x2080}}`)
    .replace(/\s*=\s*/g, " = ")
    .replace(/(?<=[^\s=(])\+(?=\S)/g, " + ");

/*
 * Level names mix words and symbols ("n = 1 (1-fold)", "3s", "E₀"). A letter
 * standing alone is a variable and is set italic; words, units and the orbital
 * letter after a number stay upright.
 */
function Words({
  x,
  y,
  bold,
  halo,
  axis,
  children,
}: {
  x: number;
  y: number;
  bold?: boolean;
  halo?: boolean;
  /** An axis name: set like the other axis names of the figures. */
  axis?: boolean;
  children: string;
}) {
  const size = axis ? TEXT.label : TEXT.math;
  const chars = parseTex(spaced(children)).flatMap((run) =>
    Array.from(run.text, (c) => ({ c, shift: run.shift, scale: run.scale })),
  );
  const joins = (i: number, j: number, pattern: RegExp) => chars[j]?.shift === chars[i].shift && pattern.test(chars[j].c);
  // parseTex reads every "-" as a minus. Between two words it is a hyphen.
  chars.forEach((char, i) => {
    if (char.c === "−" && joins(i, i - 1, /[\p{L}\p{N}]/u) && joins(i, i + 1, /\p{L}/u)) char.c = "-";
  });
  const runs: { text: string; italic: boolean; shift: number; scale: number }[] = [];
  chars.forEach(({ c, shift, scale }, i) => {
    const italic = /[α-ωħ]/.test(c) || (/\p{L}/u.test(c) && !joins(i, i - 1, /[\p{L}\p{N}]/u) && !joins(i, i + 1, /\p{L}/u));
    const last = runs.at(-1);
    if (last && last.italic === italic && last.shift === shift && last.scale === scale) last.text += c;
    else runs.push({ text: c, italic, shift, scale });
  });

  return (
    <text
      x={x}
      y={y}
      fontWeight={bold ? 600 : undefined}
      fill={axis ? COLOR.ink2 : undefined}
      style={{ fontFamily: axis ? "var(--sans)" : "var(--serif)", fontSize: size }}
      {...(halo && { stroke: COLOR.ground, strokeWidth: HALO, strokeLinejoin: "round", paintOrder: "stroke" })}
    >
      {runs.map((run, i) => (
        <tspan
          key={i}
          dy={(run.shift - (runs[i - 1]?.shift ?? 0)) * size || undefined}
          fontSize={run.scale === 1 ? undefined : size * run.scale}
          fontStyle={run.italic ? "italic" : undefined}
        >
          {run.text}
        </tspan>
      ))}
    </text>
  );
}

/* Width of a string set in STIX at 18, near enough to lay out columns. */
export const serifWidth = (text: string) =>
  labelWidth(spaced(text).replace(/[_^{}]/g, "")) * 1.14 + (text.includes("=") ? 4 : 0);

const signed = (value: number, precision: number) => (value === 0 ? "0" : value.toPrecision(precision).replace("-", "−"));

/**
 * A ladder of energy levels on a numbered energy axis: each level is a dashed
 * line at its computed height, with its name and value. Equal energies sit side
 * by side on one height. Every energy must come from the caller's own
 * computation.
 */
export function EnergyLevelDiagram({
  levels,
  ariaLabel,
  unit,
  quantity = "energy",
  transition,
}: {
  levels: EnergyLevel[];
  ariaLabel: string;
  /** Unit of the energies, printed on the axis: "eV", "ħω", "natural units". */
  unit: string;
  /** Name on the vertical axis, for a ladder that is not one of energies. */
  quantity?: string;
  /** An arrow between two levels (matched by `label`), with its words beside it. */
  transition?: { fromLabel: string; toLabel: string; caption?: string };
}) {
  const largest = Math.max(...levels.map((l) => Math.abs(l.energy)));
  // Very small energies are counted in a power of ten, named on the axis.
  const exponent = largest > 0 && largest < 0.01 ? Math.floor(Math.log10(largest)) : 0;
  const scaled = (energy: number) => energy / 10 ** exponent;
  // A component of angular momentum, "Jz", is set with its axis as a subscript.
  const symbol = quantity.replace(/^([JLS])([xyz])$/, "$1_$2");
  const name = `${symbol}, ${exponent ? `10^{${exponent}} ` : ""}${unit}`;

  const groups: { energy: number; names: string[]; highlight: boolean }[] = [];
  for (const level of [...levels].sort((a, b) => a.energy - b.energy)) {
    const energy = scaled(level.energy);
    const last = groups.at(-1);
    if (last && Math.abs(last.energy - energy) <= 1e-9 * scaled(largest)) {
      last.names.push(level.label);
      last.highlight ||= !!level.highlight;
    } else groups.push({ energy, names: [level.label], highlight: !!level.highlight });
  }

  // As many figures as it takes for different energies to print differently.
  let precision = 3;
  while (precision < 6 && new Set(groups.map((g) => signed(g.energy, precision))).size < groups.length) precision += 1;

  // A ladder of integers is printed as integers: "1", not a measured-looking "1.00".
  const whole = groups.every((g) => Math.abs(g.energy - Math.round(g.energy)) < 1e-9);
  const values = groups.map((g) =>
    whole ? String(Math.round(g.energy)).replace("-", "−") : signed(g.energy, precision),
  );
  const names = groups.map((g) => g.names.join(", "));
  // The drawing is an image, so its name carries every level and value.
  // A scaled unit is always a small one, and a screen reader would read "^" aloud as "caret".
  const spoken = `${ariaLabel.replace(/\.$/, "")}. ${quantity[0].toUpperCase()}${quantity.slice(1)} in ${
    exponent ? `10 to the power minus ${-exponent} ` : ""
  }${unit}: ${names.map((n, i) => `${n}, ${values[i]}`).join("; ")}.`;

  const low = groups[0].energy;
  const high = groups[groups.length - 1].energy;
  // Zero is shown unless it would squeeze the levels into a corner.
  const toZero = low > 0 ? low : high < 0 ? -high : 0;
  const withZero = toZero <= 1.5 * (high - low) || high === low;
  const min = withZero ? Math.min(low, 0) : low;
  const max = withZero ? Math.max(high, 0) : high;
  const pad = 0.06 * (max - min || 1);
  const domain = [min - pad, max + pad] as const;
  const ticks = niceTicks(domain[0], domain[1]);

  function draw({ width }: Frame) {
    const plotHeight = Math.max(240, groups.length * 48);
    const bottom = TOP + plotHeight;
    const y = linearScale(domain, [bottom, TOP]);
    const axisX = Math.ceil(Math.max(...ticks.map((t) => labelWidth(formatTick(t))))) + TICK_LENGTH + 6;
    const nameWidth = Math.max(...names.map(serifWidth));
    const valueWidth = Math.max(...values.map(serifWidth));
    const left = axisX + 10;
    const right = width - nameWidth - valueWidth - 26;
    const nameX = right + 14;
    const valueX = nameX + nameWidth + 12 + valueWidth;
    const ys = groups.map((g) => y(g.energy));
    const labelYs = spread(ys, LINE, TOP, bottom);

    const yOf = (label: string) => y(scaled(levels.find((l) => l.label === label)!.energy));
    const arrowX = left + 16;
    // The arrow's words break at their comma where they would run into the level names.
    const words = transition?.caption;
    const arrowWords = !words ? [] : arrowX + 10 + serifWidth(words) > nameX - 4 ? words.split(", ") : [words];

    return {
      height: bottom + 14,
      content: (
        <>
          <Words x={0} y={16} axis>
            {name}
          </Words>
          <g stroke={COLOR.ink} strokeWidth={STROKE.line}>
            <line x1={axisX} y1={TOP} x2={axisX} y2={bottom} />
            {ticks.map((t) => (
              <line key={t} x1={axisX - TICK_LENGTH} y1={y(t)} x2={axisX} y2={y(t)} />
            ))}
            {withZero && !groups.some((g) => g.energy === 0) && <line x1={axisX} y1={y(0)} x2={right} y2={y(0)} />}
          </g>
          {ticks.map((t) => (
            <Label key={t} x={axisX - TICK_LENGTH - 4} y={y(t) + 5.5} anchor="end" muted>
              {formatTick(t)}
            </Label>
          ))}
          {groups.map((group, i) => {
            const width = (right - left - 8 * (group.names.length - 1)) / group.names.length;
            return (
              <g key={group.energy}>
                {group.names.map((_, k) => (
                  <line
                    key={k}
                    x1={left + k * (width + 8)}
                    y1={ys[i]}
                    x2={left + k * (width + 8) + width}
                    y2={ys[i]}
                    stroke={COLOR.ink}
                    strokeWidth={group.highlight ? STROKE.curve : STROKE.line}
                    strokeDasharray={LEVEL_DASH}
                  />
                ))}
                {Math.abs(labelYs[i] - ys[i]) > 1 && (
                  <line x1={right} y1={ys[i]} x2={nameX - 3} y2={labelYs[i]} stroke={COLOR.ink} strokeWidth={STROKE.line} />
                )}
                <Words x={nameX} y={labelYs[i] + 6} bold={group.highlight}>
                  {names[i]}
                </Words>
                <Tex x={valueX} y={labelYs[i] + 6} anchor="end">
                  {values[i]}
                </Tex>
              </g>
            );
          })}
          {transition && (
            <>
              <Arrow from={[arrowX, yOf(transition.fromLabel)]} to={[arrowX, yOf(transition.toLabel)]} />
              {arrowWords.map((line, i) => (
                <Words
                  key={line}
                  x={arrowX + 10}
                  // Set close, so that two lines fit between the two levels.
                  y={(yOf(transition.fromLabel) + yOf(transition.toLabel)) / 2 + 5 + (i - (arrowWords.length - 1) / 2) * 18}
                  halo
                >
                  {line}
                </Words>
              ))}
            </>
          )}
        </>
      ),
    };
  }

  return (
    <Figure className="not-prose">
      <FigureCanvas label={spoken} draw={draw} widths={[350, 640]} />
    </Figure>
  );
}
