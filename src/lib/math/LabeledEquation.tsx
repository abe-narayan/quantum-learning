"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type EquationLabel = {
  /** The id given in the TeX by `\term{id}{…}`. Unique on the page. */
  term: string;
  /** The symbol in plain Unicode, such as "α", for readers who hear the page. */
  symbol: string;
  text: string;
  /** For a narrow column: shorter, or two lines split by "\n". */
  narrow?: string;
  side: "above" | "below";
};

type Mark = { path: string; x: number; y: number; row: number; anchor: "start" | "middle" | "end"; lines: string[] };

/** A column narrower than this takes straight leaders and centered labels. */
const NARROW = 600;
/** Leader, elbow and line spacing, in CSS px. */
const DROP = 20;
const NARROW_DROP = 14;
const ELBOW = 14;
const LINE = 19;

/**
 * A lesson's defining equation, with a leader line from each new symbol to what
 * it is. Use it once per lesson, with at most four labels.
 *
 * ```mdx
 * <LabeledEquation labels={[{ term: "t-alpha", symbol: "α", text: "amplitude of outcome 0",
 *   narrow: "amplitude\nfor |0⟩", side: "above" }]}>
 *
 * $$
 * |\psi\rangle = \zero{\term{t-alpha}{\alpha}|0\rangle} + \one{\beta|1\rangle}
 * $$
 *
 * </LabeledEquation>
 * ```
 *
 * In a wide column the leader turns and the text runs away from the equation.
 * In a narrow one the text sits centered on the end of a straight leader.
 * Positions are read from the typeset math. An equation wider than the column is
 * set smaller, down to the prose size, and if still too wide the labels are
 * listed under it.
 */
export function LabeledEquation({ labels, children }: { labels: EquationLabel[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const measure = useRef<SVGTextElement>(null);
  const [drawn, setDrawn] = useState<Mark[] | null>(null);

  useLayoutEffect(() => {
    const box = root.current!;
    const draw = () => {
      const math = box.querySelector("math");
      const scroller = math?.parentElement;
      const ruler = measure.current;
      // The fonts can arrive after the reader has left, and the refs with them.
      if (!math || !scroller || !ruler) return;
      scroller.style.paddingLeft = "";
      scroller.style.fontSize = "";
      // Down to the prose size, a step at a time, before it is left to scroll.
      for (const size of ["var(--t4)", "var(--t3)"]) {
        if (scroller.scrollWidth > scroller.clientWidth) scroller.style.fontSize = size;
      }
      if (scroller.scrollWidth > scroller.clientWidth) return setDrawn(null);

      const frame = box.getBoundingClientRect();
      const narrow = frame.width < NARROW;
      const width = (text: string) => {
        ruler.textContent = text;
        return ruler.getComputedTextLength();
      };
      const find = (label: EquationLabel) => {
        const term = box.querySelector(`[id="${label.term}"]`);
        if (!term) return null;
        const rect = term.getBoundingClientRect();
        const whole = math.getBoundingClientRect();
        const x = rect.left + rect.width / 2 - frame.left;
        return { rect, whole, x, outward: x < whole.left + whole.width / 2 - frame.left ? -1 : 1 };
      };

      // In a wide column the equation moves in, to leave room for the labels
      // that turn left.
      if (!narrow) {
        const room = labels.reduce((most, label) => {
          const found = find(label);
          return found && found.outward < 0 ? Math.max(most, width(label.text) + ELBOW + 6 - found.x) : most;
        }, 0);
        scroller.style.paddingLeft = `${Math.ceil(room)}px`;
        if (scroller.scrollWidth > scroller.clientWidth) scroller.style.paddingLeft = "";
      }

      const linesOf = (label: EquationLabel) => ((narrow && label.narrow) || label.text).split("\n");
      // A label that would collide moves out by one row of the tallest label.
      const tallest = Math.max(...labels.map((label) => linesOf(label).length));
      const taken: { side: string; row: number; from: number; to: number }[] = [];
      const marks = labels.flatMap((label): Mark[] => {
        const found = find(label);
        if (!found) return [];
        const { rect, whole, x, outward } = found;
        const up = label.side === "above";
        const out = up ? -1 : 1;
        const y = (up ? Math.min(whole.top, rect.top) - 4 : Math.max(whole.bottom, rect.bottom) + 4) - frame.top;
        const lines = linesOf(label);
        const length = Math.max(...lines.map(width));

        // The text's left end, for a turn to the left, to the right, or none.
        const left = x - ELBOW - 6 - length;
        const right = x + ELBOW + 6;
        const centered = Math.min(Math.max(0, x - length / 2), frame.width - length);
        const fits = (turn: number) => (turn < 0 ? left >= 0 : right + length <= frame.width);
        const turn = narrow ? 0 : fits(outward) ? outward : fits(-outward) ? -outward : 0;
        const from = turn < 0 ? left : turn > 0 ? right : centered;

        let row = 0;
        const clash = () =>
          taken.some((t) => t.side === label.side && t.row === row && from < t.to + 8 && from + length > t.from - 8);
        while (clash()) row += 1;
        taken.push({ side: label.side, row, from, to: from + length });

        const end = y + out * ((narrow ? NARROW_DROP : DROP) + row * tallest * LINE);
        // The baseline of the first line: beside the elbow, or past the end.
        const first = turn ? end + 5.5 : up ? end - 7 - (lines.length - 1) * LINE : end + 18;
        return [
          {
            path: turn ? `M${x} ${y}V${end}H${x + turn * ELBOW}` : `M${x} ${y}V${end}`,
            x: turn < 0 ? from + length : turn > 0 ? from : from + length / 2,
            y: first,
            row: row * tallest,
            anchor: turn < 0 ? "end" : turn > 0 ? "start" : "middle",
            lines,
          },
        ];
      });
      setDrawn(marks);
    };

    const observer = new ResizeObserver(draw);
    observer.observe(box);
    document.fonts.ready.then(draw);
    return () => observer.disconnect();
  }, [labels]);

  // A second row of labels needs more room above and below the equation.
  const extra = Math.max(0, ...(drawn ?? []).map((mark) => mark.row + mark.lines.length - 1));

  return (
    <div ref={root} className="eq-lead" style={extra ? { paddingBlock: 40 + extra * LINE } : undefined}>
      {children}
      <svg aria-hidden="true">
        <text ref={measure} visibility="hidden" />
        {drawn?.map((mark) => (
          <g key={mark.path}>
            <path d={mark.path} fill="none" stroke="var(--fig-ink)" strokeWidth={1} />
            {mark.lines.map((line, i) => (
              <text key={line} x={mark.x} y={mark.y + i * LINE} textAnchor={mark.anchor} fill="var(--ink)">
                {line}
              </text>
            ))}
          </g>
        ))}
      </svg>
      {/* Heard always; seen only when the leaders cannot be drawn. */}
      <ul className={drawn ? "sr-only" : "mt-2 text-t2"}>
        {labels.map((label) => (
          <li key={label.term}>
            {label.symbol}: {label.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
