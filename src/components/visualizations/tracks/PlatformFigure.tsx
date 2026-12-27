import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowHead } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { cn } from "@/lib/utils";
import { PLATFORMS, duration, type Platform } from "./platforms";

/**
 * The five platforms on one log time axis, a row each. Marks only: the values
 * are not all the same kind of quantity, so nothing joins or ranks them.
 *
 * Positions are percentages of the drawing, so one server-rendered SVG is at
 * true size at every width. Under 1000px of panel the rows stack and the values
 * move from beside the marks to under them.
 */

const DECADES = Array.from({ length: 12 }, (_, i) => 10 ** (i - 9));
const NAMED = new Map([
  [0, "1\u00a0ns"],
  [3, "1\u00a0μs"],
  [6, "1\u00a0ms"],
  [9, "1\u00a0s"],
]);

/** Where a time falls between 1 ns and 100 s. */
const at = (seconds: number) => `${(((Math.log10(seconds) + 9) / 11) * 100).toFixed(3)}%`;

const ROW =
  "@min-[62.5625rem]/plat:grid @min-[62.5625rem]/plat:grid-cols-[286px_minmax(0,1fr)_232px] @min-[62.5625rem]/plat:items-center @min-[62.5625rem]/plat:gap-x-6";
/** Room at both ends of the axis for the values printed there. */
const INSET = "px-[22px]";
/* Wide enough to close the word spaces, so no gridline splits a label. */
const HALO = { stroke: COLOR.panel, fill: COLOR.panel, strokeWidth: 8, strokeLinejoin: "round" } as const;
const OUTLINE = { stroke: COLOR.ink, strokeWidth: STROKE.outline } as const;

const square = <rect x={-7} y={-7} width={14} height={14} fill={COLOR.apparatus} stroke={COLOR.edge} strokeWidth={STROKE.outline} />;
const disc = <circle r={7} fill={COLOR.ink} />;
const joined = (
  <g fill={COLOR.ink} stroke={COLOR.ink}>
    <path d="M-5 0H5" />
    <circle cx={-5} r={2.5} />
    <circle cx={5} r={2.5} />
  </g>
);

function Gridlines() {
  return DECADES.filter((_, i) => NAMED.has(i)).map((s) => (
    <line key={s} x1={at(s)} x2={at(s)} y1="0" y2="100%" stroke="var(--rule)" />
  ));
}

/* The halo is a copy underneath: stroked in one element, each letter's halo
   would be painted over the letter before it. */
function Value(props: ComponentProps<"text">) {
  return (
    <>
      <text {...props} {...HALO} />
      <text {...props} />
    </>
  );
}

function Times({ name, times }: { name: string; times: NonNullable<Platform["times"]> }) {
  const { gate, twoQubit, coherence, record } = times;
  const kind = twoQubit ? "two-qubit" : "one-qubit";
  const label =
    `${name}: a ${kind} gate takes about ${duration(gate)}. The state lasts about ${duration(coherence)}.` +
    (record ? ` One 2025 experiment reached ${duration(record)}.` : "");
  return (
    <div
      className={cn(
        "relative mt-1.5 mb-1 @min-[62.5625rem]/plat:my-0 @min-[62.5625rem]/plat:min-h-19 @min-[62.5625rem]/plat:self-stretch",
        record ? "h-[74px]" : "h-[58px]",
        "@min-[62.5625rem]/plat:h-auto",
        INSET,
      )}
    >
      <div className="relative h-full @min-[62.5625rem]/plat:absolute @min-[62.5625rem]/plat:inset-x-[22px] @min-[62.5625rem]/plat:inset-y-0">
        {/* Stacked, the gridlines stop above the values printed under the marks. */}
        <svg
          width="100%"
          className="absolute top-0 left-0 h-[calc(100%-28px)] @min-[62.5625rem]/plat:h-full"
          aria-hidden="true"
        >
          <Gridlines />
        </svg>
        <svg width="100%" height="100%" className="relative block overflow-visible" fill={COLOR.ink} role="img" aria-label={label}>
          {/* The marks sit at mid height, raised when the values go under them. */}
          <g
            className={cn(
              record ? "[transform:translateY(-1px)]" : "[transform:translateY(-11px)]",
              "@min-[62.5625rem]/plat:[transform:none]",
            )}
          >
            <svg x={at(gate)} y="50%" overflow="visible">
              {square}
              <Value className="[text-anchor:middle] [transform:translate(0,29px)] @min-[62.5625rem]/plat:[text-anchor:end] @min-[62.5625rem]/plat:[transform:translate(-13px,5.5px)]">
                {duration(gate)}
                {twoQubit ? ", two-qubit" : ""}
              </Value>
            </svg>
            <svg x={at(coherence)} y="50%" overflow="visible">
              {disc}
              <Value className="[text-anchor:middle] [transform:translate(0,29px)] @min-[62.5625rem]/plat:[text-anchor:start] @min-[62.5625rem]/plat:[transform:translate(11px,5.5px)]">
                {duration(coherence)}
              </Value>
            </svg>
            {record && (
              <svg x={at(record)} y="50%" overflow="visible">
                <circle r={6} fill={COLOR.panel} {...OUTLINE} />
                <Value x={8} y={-16} textAnchor="end">
                  {duration(record)}, one 2025 experiment
                </Value>
              </svg>
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}

/** The time axis, with ticks below the line, or above it at the head of stacked rows. */
function Axis({ above = false }: { above?: boolean }) {
  const y = above ? 33 : 1;
  const away = above ? -1 : 1;
  return (
    <div className={INSET} aria-hidden="true">
      <svg width="100%" height={34} className="block overflow-visible" fill={COLOR.ink}>
        <line x1="0" x2="100%" y1={y} y2={y} stroke={COLOR.ink} />
        {DECADES.map((s, i) => (
          <g key={s}>
            <line x1={at(s)} x2={at(s)} y1={y} y2={y + away * (NAMED.has(i) ? 6 : 3)} stroke={COLOR.ink} />
            {NAMED.has(i) && (
              <text x={at(s)} y={above ? y - 12 : y + 23} textAnchor="middle">
                {NAMED.get(i)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

const ATOMS = [
  [4, 8], [20, 8], [20, 24], [20, 40], [4, 40],
  [66, 24], [66, 6], [48, 24], [84, 24], [66, 42],
] as const;
const PENTAGON = [0, 1, 2, 3, 4].map((i) => {
  const angle = (2 * Math.PI * i) / 5;
  return [Math.round((44 + 21 * Math.sin(angle)) * 10) / 10, Math.round((25 - 21 * Math.cos(angle)) * 10) / 10] as const;
});

type Graph = {
  dots: readonly (readonly [number, number])[];
  edges: readonly (readonly [number, number])[];
};

const GRAPHS: Record<Platform["graph"], Graph> = {
  grid: {
    dots: [[18, 10], [44, 10], [70, 10], [18, 38], [44, 38], [70, 38]],
    edges: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]],
  },
  chain: { dots: [[8, 24], [26, 24], [44, 24], [62, 24], [80, 24]], edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  // Five atoms in a bent chain, then the same five as a star.
  move: { dots: ATOMS, edges: [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [5, 7], [5, 8], [5, 9]] },
  all: {
    dots: PENTAGON,
    edges: PENTAGON.flatMap((_, i) => PENTAGON.slice(i + 1).map((__, k) => [i, i + 1 + k] as const)),
  },
  network: { dots: [[6, 24], [82, 24]], edges: [] },
};

/** The words beside it say what the drawing shows, so it is hidden from readers. */
function Wiring({ kind }: { kind: Platform["graph"] }) {
  const { dots, edges } = GRAPHS[kind];
  return (
    <svg width={88} height={48} viewBox="0 0 88 48" className="shrink-0" aria-hidden="true">
      {edges.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={dots[a][0]} y1={dots[a][1]} x2={dots[b][0]} y2={dots[b][1]} stroke={COLOR.ink} />
      ))}
      {dots.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={3} fill={COLOR.ink} />
      ))}
      {kind === "move" && (
        <>
          <line x1={25} y1={24} x2={33} y2={24} stroke={COLOR.ink} />
          <ArrowHead from={[25, 24]} tip={[43, 24]} />
        </>
      )}
      {kind === "network" && (
        <>
          <line x1={24} y1={24} x2={64} y2={24} stroke={COLOR.ink} />
          <ArrowHead from={[64, 24]} tip={[14, 24]} />
          <ArrowHead from={[24, 24]} tip={[74, 24]} />
        </>
      )}
    </svg>
  );
}

function Key({ children, mark }: { children: string; mark: ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      <svg width={16} height={16} viewBox="-8 -8 16 16" className="shrink-0" aria-hidden="true">
        {mark}
      </svg>
      {children}
    </span>
  );
}

const SCALE = "Time: gray lines are 1,000 times apart, small ticks 10 times";

export function PlatformFigure({ capstone }: { capstone: { href: string; title: string } }) {
  const times = (lesson: string) => PLATFORMS.find((p) => p.lesson === lesson)!.times!;
  const circuits = times("superconducting-qubits");
  const ions = times("trapped-ions");
  const atoms = times("neutral-atoms");
  const budget = (t: { gate: number; coherence: number }) => Math.round(t.coherence / t.gate).toLocaleString("en-US");

  return (
    <figure className="mt-8 max-[700px]:mt-7">
      <div className="panel px-5 pt-[18px] pb-3 min-[701px]:px-9 min-[701px]:pt-5 min-[701px]:pb-4">
        <div className="@container/plat">
          <div className={cn("small border-b border-rule pb-2.5 leading-[1.3] @min-[62.5625rem]/plat:items-end!", ROW)}>
            <div className="hidden @min-[62.5625rem]/plat:block">Platform, and what holds the qubit</div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-ink @min-[62.5625rem]/plat:justify-start">
              <Key mark={square}>time for one gate</Key>
              <Key mark={disc}>how long the state lasts (coherence time)</Key>
              {/* Stacked, the column head that names the drawings is gone. */}
              <span className="@min-[62.5625rem]/plat:hidden">
                <Key mark={joined}>connectivity: which qubits can act on each other</Key>
              </span>
              <span className="text-ink-2 @min-[62.5625rem]/plat:hidden">{SCALE}</span>
            </div>
            <div className="hidden @min-[62.5625rem]/plat:block">Connectivity</div>
          </div>
          <div className="@min-[62.5625rem]/plat:hidden">
            <Axis above />
          </div>

          <ul>
            {PLATFORMS.map((platform) => (
              <li key={platform.lesson} className={cn("border-b border-rule py-3.5 last:border-b-0 @min-[62.5625rem]/plat:py-0", ROW)}>
                <div className="leading-[1.3] @min-[62.5625rem]/plat:py-2">
                  <Link
                    href={`/lessons/quantum-hardware/physical-qubit-platforms/${platform.lesson}`}
                    className="-my-3 inline-block py-3 text-t3 font-semibold underline"
                  >
                    {platform.name}
                  </Link>
                  <p className="mt-1 text-t1">{platform.store}</p>
                  {platform.note && <p className="mt-1 text-t1">{platform.note}</p>}
                </div>
                {platform.times ? (
                  <Times name={platform.name} times={platform.times} />
                ) : (
                  <p className="my-2.5 max-w-measure font-serif text-t2 leading-[1.42] @min-[62.5625rem]/plat:my-0 @min-[62.5625rem]/plat:py-2 @min-[62.5625rem]/plat:pl-[22px]">
                    Very little decay in flight; photons get lost instead. A two-photon gate only sometimes succeeds.
                  </p>
                )}
                <div className="flex items-center gap-3.5 text-t1 leading-[1.3]">
                  <Wiring kind={platform.graph} />
                  <span>{platform.wiring}</span>
                </div>
              </li>
            ))}
          </ul>

          {/* Aligned at the top, so the note's hairline runs on into the axis. */}
          <div className={cn(ROW, "@min-[62.5625rem]/plat:items-start!")}>
            <p className="small hidden border-t border-rule pt-2 leading-[1.3] @min-[62.5625rem]/plat:block">{SCALE}</p>
            <Axis />
          </div>
        </div>
      </div>

      <figcaption className="mt-3.5 gap-14 min-[701px]:columns-2">
        <p className="cap max-w-none break-inside-avoid">
          Counting only the loss of the state over time, about {budget(circuits)} gate times fit into the{" "}
          {duration(circuits.coherence)} of superconducting circuits and about {budget(ions)} into the{" "}
          {duration(ions.coherence)} of trapped ions. Errors made by the gates themselves usually end a calculation much
          sooner. Trapped ions show a two-qubit gate, the others a one-qubit gate; a superconducting two-qubit gate takes
          tens to a few hundred nanoseconds, and spin-qubit gates run from 10 to 100&nbsp;ns. Rows are in order of the
          gate times shown.
        </p>
        <p className="cap max-w-none break-inside-avoid max-[700px]:mt-2.5">
          The {duration(circuits.coherence)} for superconducting circuits is a cautious round number; good transmons now
          reach about 100&nbsp;μs. The open circle, {duration(atoms.record!)}, is a single 2025 experiment, so it is not a
          fair comparison with the {duration(ions.coherence)} for ions. The {duration(ions.gate)} ion gate is a round
          value too, with published gates from about 1&nbsp;μs to several hundred. The other values are order-of-magnitude figures from
          results published through late 2025, not the specification of any device. Gate fidelity and scaling are compared in{" "}
          <Link href={capstone.href} className="underline">
            {capstone.title}
          </Link>
          .
        </p>
      </figcaption>
    </figure>
  );
}
