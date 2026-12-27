"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth } from "@/components/figure/marks";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

export type Scale = {
  name: string;
  domain: readonly [number, number];
  /** What the two ends of the line are called. */
  ends: readonly [string, string];
  /** `below` puts the words under the line, where a neighbour leaves no room above. */
  marks: readonly { value: number; text: string; below?: boolean }[];
};

const ROW = 124;
/** The height of one more line of words. */
const LINE = 20;

/** One line per quantity, each from its own floor to its own ceiling. */
function draw(scales: readonly Scale[], { width }: Frame) {
  const left = 6;
  const right = width - 6;
  // Under this, two captions or two value labels can need a line each.
  const tight = width < 340;
  let next = 0;
  const content = scales.map((scale) => {
    const [from, to] = scale.domain;
    const x = (v: number) => left + ((v - from) / (to - from)) * (right - left);
    // Where the last label above the line ends. A label that would start before
    // that goes on a line of its own, higher up. Marks are listed by value.
    let taken = -Infinity;
    const marks = scale.marks.map((mark) => {
      const at = x(mark.value);
      // Words run away from the nearer edge, so they stay inside.
      const anchor = at < width * 0.3 ? ("start" as const) : at > width * 0.7 ? ("end" as const) : ("middle" as const);
      const tx = anchor === "start" ? at - 4 : anchor === "end" ? at + 4 : at;
      let raised = false;
      if (!mark.below) {
        const words = labelWidth(mark.text);
        const start = tx - (anchor === "start" ? 0 : anchor === "end" ? words : words / 2);
        raised = tight && start < taken + 6;
        if (!raised) taken = start + words;
      }
      return { ...mark, at, anchor, tx, raised };
    });
    const top = next;
    const lift = marks.some((m) => m.raised) ? LINE : 0;
    const drop = tight && labelWidth(scale.ends[0]) + labelWidth(scale.ends[1]) > width ? LINE : 0;
    next += ROW + lift + drop;
    const y = top + lift + 58;
    return (
      <g key={scale.name}>
        <Label x={0} y={top + 18}>
          <tspan fontWeight={600}>{scale.name}</tspan>
        </Label>
        <line x1={left} y1={y} x2={right} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {[left, right].map((end, i) => (
          <g key={end}>
            <line x1={end} y1={y - TICK_LENGTH} x2={end} y2={y + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Label x={i ? width : 0} y={y + 44 + (i ? drop : 0)} anchor={i ? "end" : "start"} muted>
              {scale.ends[i]}
            </Label>
          </g>
        ))}
        {marks.map(({ text, below, at, anchor, tx, raised }) => (
          <g key={text}>
            {/* A raised label keeps a line down to its dot, past the other words. */}
            {raised && <line x1={at} y1={y - 5} x2={at} y2={y - 14 - LINE + 5} stroke={COLOR.ink} strokeWidth={STROKE.line} />}
            <circle cx={at} cy={y} r={5} fill={COLOR.ink} />
            <Label x={tx} y={below ? y + 22 : y - 14 - (raised ? LINE : 0)} anchor={anchor}>
              {text}
            </Label>
          </g>
        ))}
      </g>
    );
  });
  return { height: next, content };
}

export function MeasureScales({ scales, ariaLabel, caption }: { scales: readonly Scale[]; ariaLabel: string; caption: string }) {
  return (
    <Figure className="not-prose" caption={caption}>
      <FigureCanvas label={ariaLabel} smallest={280} draw={(frame) => draw(scales, frame)} />
    </Figure>
  );
}
