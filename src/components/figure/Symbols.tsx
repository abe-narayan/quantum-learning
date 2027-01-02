/**
 * The small symbols that stand beside a noun in a sentence, and the key that
 * lists them under a lesson head. Safe in server components and MDX.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { COLOR, STROKE } from "./spec";

const outline = { stroke: COLOR.edge, strokeWidth: 1.8, strokeLinejoin: "round" as const };
const inkLine = { fill: "none", stroke: COLOR.ink, strokeWidth: 1.8 };
const pattern = { fill: "none", stroke: COLOR.ink, strokeWidth: 1.2 };

/* A disc with one half filled. `half` is the path of that half. */
const disc = (half: string, color: string) => (
  <>
    <path d={half} fill={color} />
    <circle cx={12} cy={12} r={10} {...inkLine} />
  </>
);

const DOTS = [
  [5.5, 5.5],
  [15.5, 4.5],
  [10, 12],
  [19.5, 13],
  [4.5, 18.5],
  [14.5, 19.5],
];

const tile = <rect x={2} y={2} width={20} height={20} {...inkLine} />;

const SYMBOLS = {
  up: { text: "up, outcome 0", shape: disc("M2 12a10 10 0 0 1 20 0Z", COLOR.zero) },
  down: { text: "down, outcome 1", shape: disc("M2 12a10 10 0 0 0 20 0Z", COLOR.one) },
  left: { text: "left", shape: disc("M12 2a10 10 0 0 0 0 20Z", COLOR.ink) },
  right: { text: "right", shape: disc("M12 2a10 10 0 0 1 0 20Z", COLOR.ink) },
  instrument: {
    text: "the instrument",
    shape: <path d="M2 2H22V9H2ZM2 15H22V22H2Z" fill={COLOR.apparatus} {...outline} />,
  },
  instrumentSideways: {
    text: "the instrument, turned sideways",
    shape: <path d="M2 2H9V22H2ZM15 2H22V22H15Z" fill={COLOR.apparatus} {...outline} />,
  },
  classical: {
    text: "the classical prediction",
    shape: <path d="M1 12L23 2V22Z" fill={COLOR.classical} {...outline} />,
  },
  classicalBall: {
    text: "a classical ball",
    shape: <circle cx={12} cy={12} r={9.5} fill={COLOR.classical} {...outline} />,
  },
  xCheck: {
    text: "X check",
    shape: (
      <>
        {tile}
        <path d="M2 2L22 22M22 2L2 22M12 2L22 12L12 22L2 12Z" {...pattern} />
      </>
    ),
  },
  zCheck: {
    text: "Z check",
    shape: (
      <>
        {tile}
        <path d="M2 7H22M2 12H22M2 17H22" {...pattern} />
      </>
    ),
  },
  positive: {
    text: "ψ positive",
    shape: DOTS.map(([cx, cy]) => <circle key={`${cx}`} cx={cx} cy={cy} r={2.6} fill={COLOR.ink} />),
  },
  negative: {
    text: "ψ negative",
    shape: DOTS.map(([cx, cy]) => (
      <circle key={`${cx}`} cx={cx} cy={cy} r={2.3} fill="none" stroke={COLOR.ink} strokeWidth={1.5} />
    )),
  },
  gate: {
    text: "the gate being discussed",
    // The caret says it without the color, as it does under a circuit.
    shape: (
      <>
        <rect x={4} y={1} width={16} height={15} fill={COLOR.apparatus} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
        <path d="M12 17.5L17.5 23.5H6.5Z" fill={COLOR.ink} />
      </>
    ),
  },
} satisfies Record<string, { text: string; shape: ReactNode }>;

export type SymbolName = keyof typeof SYMBOLS;

/**
 * An inline symbol. It is hidden from screen readers, because the sentence
 * already says it in words; give `label` when it does not.
 */
export function Sym({ name, label, className }: { name: SymbolName; label?: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("sym", className)}
      focusable="false"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {SYMBOLS[name].shape}
    </svg>
  );
}

/** The key under a lesson head. List only the symbols the lesson uses. */
export function ColorKey({ symbols, className }: { symbols: readonly SymbolName[]; className?: string }) {
  return (
    <ul
      aria-label="What the symbols mean"
      className={cn("text-t1 flex flex-wrap gap-x-8 gap-y-3 max-[700px]:gap-x-5 max-[700px]:gap-y-2.5", className)}
    >
      {symbols.map((name) => (
        <li key={name} className="flex items-center gap-2.5">
          <Sym name={name} className="size-5.5 flex-none" />
          {SYMBOLS[name].text}
        </li>
      ))}
    </ul>
  );
}
