"use client";

/**
 * Two plots that share one idea: a^x mod N repeats every r steps, and the
 * counting register therefore reads numbers near multiples of 2^t / r.
 */
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle } from "@/components/figure/controls";
import { Arrow, Label, labelWidth, Tex } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, EXTENSION_OPACITY, HALO, STROKE, TEXT } from "@/components/figure/spec";
import { PICTURE_WIDTHS } from "../shared/SimulatorFrame";
import { percent, powMod, spacing } from "./period";

type Props = {
  a: number;
  N: number;
  r: number;
  t: number;
  /** The chance of each of the 2^t outcomes. */
  probabilities: readonly number[];
  /** The outcome being read. */
  k: number;
  onOutcome: (k: number) => void;
};

/* Above each plot: one line for the axis name, above the dimension line. */
const DIMENSION_ROOM = 18;
/* Above the lower plot's data: the knob and its reading, clear of every bar. */
const KNOB_ROOM = 32;

const px = (value: number) => Math.round(value * 100) / 100;

const math = { fontFamily: "var(--serif)", fontSize: TEXT.math };
const variable = { ...math, fontStyle: "italic" as const };

/** A dimension line with math on it: in a gap if it is long enough, else after it. */
function Span({ from, to, y, tex, textWidth }: { from: number; to: number; y: number; tex: string; textWidth: number }) {
  const gap = textWidth + 12;
  const inside = to - from >= gap + 30;
  const middle = (from + to) / 2;
  return (
    <g>
      {inside ? (
        <>
          <Arrow from={[middle - gap / 2, y]} to={[from, y]} width={STROKE.line} />
          <Arrow from={[middle + gap / 2, y]} to={[to, y]} width={STROKE.line} />
        </>
      ) : to - from >= 26 ? (
        <Arrow from={[from, y]} to={[to, y]} width={STROKE.line} both />
      ) : (
        <>
          <Arrow from={[from - 22, y]} to={[from, y]} width={STROKE.line} />
          <Arrow from={[to + 22, y]} to={[to, y]} width={STROKE.line} />
        </>
      )}
      <Tex x={px(inside ? middle : to + (to - from >= 26 ? 8 : 30))} y={y + 6} anchor={inside ? "middle" : "start"}>
        {tex}
      </Tex>
    </g>
  );
}

function Extension({ x, from, to }: { x: number; from: number; to: number }) {
  return <line x1={x} y1={from} x2={x} y2={to} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />;
}

function draw({ a, N, r, t, probabilities, k, onOutcome }: Props, { width, narrow }: Frame) {
  const Q = probabilities.length;
  /* At least three repeats of the pattern. */
  const count = Math.max(16, 3 * r + 1);
  const valuesBox = narrow ? 176 : 196;
  const chanceBox = narrow ? 210 : 230;
  const chanceTop = DIMENSION_ROOM + valuesBox + 22;

  const values = plotFrame({
    width,
    height: valuesBox,
    at: [0, DIMENSION_ROOM],
    x: { name: "x", domain: [-0.5, count - 0.5] },
    y: { name: "value", domain: [0, N] },
  });
  const tallest = Math.max(...probabilities);
  const chance = plotFrame({
    width,
    height: chanceBox,
    at: [0, chanceTop + DIMENSION_ROOM + KNOB_ROOM],
    // The margin keeps the bar at k = 0 off the y axis.
    x: { name: "k", domain: [-Q / 30, Q - 1 + Q / 30], ticks: [0, Q / 4, Q / 2, (3 * Q) / 4] },
    // The domain is in percent, like the reading and the readouts.
    y: { name: "chance", format: (tick) => `${tick}%`, domain: [0, Math.ceil(tallest * 20) * 5] },
  });

  const slot = (chance.right - chance.left) / Q;
  const bar = Math.max(1.5, Math.min(9, slot * 0.7));
  const peak = Q / r;
  const { relation, value } = spacing(Q, r);
  const periodY = values.top - 14;
  const knobY = chance.top - 16;
  const spacingY = knobY - 28;
  const share = percent(probabilities[k]);

  /* The reading stands beside the knob, on whichever side has room. */
  const knobX = chance.x(k);
  const beside = 24;
  const readingWidth = labelWidth(`k = ${k}, ${share}`) + 6;
  const after = knobX + beside + readingWidth <= width;
  const readingX = px(after ? knobX + beside : knobX - beside);
  const taken = after ? [knobX - beside, readingX + readingWidth] : [readingX - readingWidth, knobX + beside];
  /* An extension line of the spacing stops short of the knob and its reading. */
  const toPlot = (x: number) =>
    x > taken[0] && x < taken[1] ? (
      <>
        <Extension x={px(x)} from={spacingY - 8} to={knobY - 12} />
        <Extension x={px(x)} from={knobY + 12} to={chance.top} />
      </>
    ) : (
      <Extension x={px(x)} from={spacingY - 8} to={chance.top} />
    );
  const barTop = probabilities[k] > 1e-9 ? chance.y(100 * probabilities[k]) - 3 : chance.bottom;

  return {
    height: chanceTop + DIMENSION_ROOM + KNOB_ROOM + chanceBox,
    content: (
      <>
        <Axes plot={values} xName={false} yName={false} />
        <text x={0} y={16} fill={COLOR.ink2}>
          <tspan style={math}>{a}</tspan>
          <tspan dy={-7} fontSize={13} style={{ fontFamily: "var(--serif)", fontStyle: "italic" }}>
            x
          </tspan>
          <tspan dy={7}> mod {N}</tspan>
        </text>
        <Label x={px((values.left + values.right) / 2)} y={values.bottom + 44} anchor="middle" muted>
          number of multiplications, <tspan style={variable}>x</tspan>
        </Label>
        <Extension x={px(values.x(0))} from={periodY - 8} to={px(values.y(1) - 7)} />
        <Extension x={px(values.x(r))} from={periodY - 8} to={px(values.y(1) - 7)} />
        <Span from={px(values.x(0))} to={px(values.x(r))} y={periodY} tex={`r = ${r}`} textWidth={r > 9 ? 48 : 40} />
        {Array.from({ length: count }, (_, x) => (
          <circle key={x} cx={px(values.x(x))} cy={px(values.y(powMod(a, x, N)))} r={narrow ? 3 : 4} fill={COLOR.ink} />
        ))}

        {/* The multiples of 2^t / r. A bar that sits on one hides its line. */}
        {Array.from({ length: r }, (_, s) => (
          <Extension key={s} x={px(chance.x(s * peak))} from={chance.top} to={chance.bottom} />
        ))}
        {toPlot(chance.x(0))}
        {toPlot(chance.x(peak))}
        <Span
          from={px(chance.x(0))}
          to={px(chance.x(peak))}
          y={spacingY}
          tex={`2^${t}/${r} ${relation} ${value}`}
          textWidth={value.length > 2 ? 100 : 76}
        />
        <Axes plot={chance} xName={false} yName={false} />
        <Label x={0} y={chanceTop + 16} muted>
          chance of each outcome
        </Label>
        <Label x={px((chance.left + chance.right) / 2)} y={chance.bottom + 46} anchor="middle" muted>
          number read from the register, <tspan style={variable}>k</tspan>
        </Label>
        {probabilities.map((p, i) =>
          p > 1e-9 ? (
            <line
              key={i}
              x1={px(chance.x(i))}
              x2={px(chance.x(i))}
              y1={chance.bottom}
              y2={px(chance.y(100 * p))}
              stroke={COLOR.ink}
              strokeWidth={px(bar)}
            />
          ) : null
        )}
        <line x1={px(knobX)} x2={px(knobX)} y1={knobY + 7} y2={px(barTop)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <g stroke={COLOR.ground} strokeWidth={HALO} strokeLinejoin="round" paintOrder="stroke">
          <text x={readingX} y={px(knobY + 6)} textAnchor={after ? "start" : "end"}>
            <tspan style={variable}>k</tspan> = {k}, <tspan fontWeight={600}>{share}</tspan>
          </text>
        </g>
        <Handle
          axis="x"
          x={knobX}
          y={knobY}
          label="Outcome read from the counting register"
          value={k}
          min={0}
          max={Q - 1}
          step={1}
          valueText={`k = ${k}, chance ${share}`}
          fromPoint={([x]) => chance.x.invert(x)}
          onChange={onOutcome}
        />
      </>
    ),
  };
}

export function PeriodPicture(props: Props) {
  const { a, N, r, probabilities } = props;
  const Q = probabilities.length;
  const cycle = Array.from({ length: r }, (_, x) => powMod(a, x, N)).join(", ");
  const tallest = Math.max(...probabilities);
  const top = probabilities.flatMap((p, k) => (p > tallest - 1e-9 ? [k] : []));

  return (
    <FigureCanvas
      role="group"
      widths={PICTURE_WIDTHS}
      label={
        `Upper plot: ${a} to the power x, mod ${N}, against x. The values ${cycle} repeat every ${r} steps. ` +
        `Lower plot: the chance of each of the ${Q} outcomes k. The multiples of ${Q} divided by ${r} are marked, ` +
        `and the largest chance, ${percent(tallest)}, is at k = ${top.join(", ")}.`
      }
      draw={(frame) => draw(props, frame)}
    />
  );
}
