"use client";

/**
 * Circuit diagrams. Gates are ink outlines
 * filled with the ground; at most one column is yellow, the one being
 * discussed, with a caret under it. Drawn at true size: a circuit too wide for
 * its column wraps into stacked systems instead of shrinking or scrolling.
 *
 *   <Circuit wires={2} columns={[{ gate: "H", targets: [0] }, { gate: "CNOT", targets: [0, 1] }]} />
 *
 * `columns` takes a `GateInstruction[]` as it is. An entry that is itself an
 * array is one column of gates that act at the same time.
 */

import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import type { GateInstruction } from "@/lib/quantum/circuitBuilder";
import { FigureCanvas, type Frame } from "./FigureCanvas";
import { Label, Meter, StateDot, Tex, labelWidth } from "./marks";
import { formatTick } from "./scale";
import { COLOR, STROKE, TEXT } from "./spec";
import { parseTex } from "./tex";

export type CircuitOp =
  /** `if` names a measured wire: the gate acts only when that bit reads 1. */
  | (GateInstruction & { if?: number })
  | { gate: "CP"; targets: [control: number, target: number]; param: number; if?: never }
  | { gate: "CCZ" | "CCNOT"; targets: [number, number, number]; if?: never }
  /** A box with your own name on it, such as "U_f", over one wire or a run of
      neighboring wires (top first), with an optional control. */
  | { gate: "BOX"; targets: [number, ...number[]]; label: string; control?: number; if?: number };

export type CircuitColumn = CircuitOp | readonly CircuitOp[];
/** `in` and `out` are drawn at the ends of a wire, as Tex: "|0⟩", "|ψ⟩", "m_0".
    `name` is what the text equivalent calls the wire ("ancilla s4") instead of
    "qubit 3". `register` slashes a wire that stands for several qubits and
    writes their number over the slash ("" for none). `tag` names the wire where
    a wrapped circuit carries on, in place of `q_k`. */
export type Wire = { in?: string; out?: string; name?: string; register?: string; tag?: string };
/** A named run. Owners count wires, `to` included; stages count columns, `to` excluded. */
export type Span = { name: string; from: number; to: number };

export type CircuitProps = {
  columns: readonly CircuitColumn[];
  /** A count (the wires are then named q_0, q_1, …) or the names of each wire. */
  wires: number | readonly Wire[];
  owners?: readonly Span[];
  stages?: readonly Span[];
  /** The one column drawn yellow, counted from 0. */
  active?: number;
  /** Words under the caret. Any string, even "", keeps room for them. */
  note?: string;
  /** Measured bits by wire, for the branch being drawn. `{}` keeps room for them. */
  outcomes?: Readonly<Record<number, 0 | 1>>;
  /** Makes every column a button (the circuit builder). */
  onSelect?: (column: number) => void;
  /** When the circuit wraps into more systems than this, draw only the active one. */
  maxSystems?: number;
  /** Opening sentence of the accessible name; the gates are listed after it. */
  label?: string;
  /** Run the wires at least this many columns, as far as the width allows. */
  length?: number;
  /** Marks of your own, in the drawing's coordinates. `at` gives a column's place. */
  overlay?: (at: (column: number) => ColumnPlace) => ReactNode;
  /** Room to keep under the bottom wire for a marker of your own in `overlay`, which
      then stands in for the caret and its note. */
  below?: number;
};

export type ColumnPlace = { x: number; width: number; y: (wire: number) => number };

const GATE = 40;
const WIRE_GAP = 60;
/** A column is at least `min` wide and at most `max`, unless the words in it
    need more. On a phone too, or the boxes read as glued together. */
const COLUMN = { min: 52, max: 96 } as const;
/** Wire drawn past the columns on a phone, so that 8px of it shows before the
    first box and after the last. */
const LEAD = 2;
/* Wider than the space between wires, or two systems read as one circuit. */
const SYSTEM_GAP = 40;
/** The figure column at 1280, so that no desktop shrinks the drawing. */
const LARGEST = 864;
/** Containers well under 350 get their own server drawing. */
const SMALLEST = 280;
const HIT = 44;
/** Extra wire after a last meter: a short double line reads as an equals sign. */
const STUB = 14;
/** The yellow plus behind, turned into, a highlighted SWAP cross. */
const CROSS = "M-3 -10H3V-3H10V3H3V10H-3V3H-10V-3H-3Z";

const opsOf = (column: CircuitColumn): readonly CircuitOp[] => ("gate" in column ? [column] : column);

const wiresOf = (wires: CircuitProps["wires"]): readonly Wire[] =>
  typeof wires === "number" ? Array.from({ length: wires }, (_, q) => ({ in: `q_${q}` })) : wires;

/** The column of each wire's first meter. */
function meterColumns(columns: readonly CircuitColumn[]) {
  const meters: Record<number, number> = {};
  columns.forEach((column, i) => {
    for (const op of opsOf(column)) if (op.gate === "MEASURE") meters[op.targets[0]] ??= i;
  });
  return meters;
}

/** An angle as a multiple of π when it is one, else in radians to two places. */
export function formatAngle(radians: number): string {
  const text = formatTick(radians);
  if (text === "0" || text.includes("π")) return text;
  for (const q of [16, 32, 64, 128, 256, 512, 1024]) {
    const n = Math.round((radians * q) / Math.PI);
    if (n && Math.abs(radians - (n * Math.PI) / q) < 1e-9) {
      return `${n < 0 ? "−" : ""}${Math.abs(n) === 1 ? "" : Math.abs(n)}π/${q}`;
    }
  }
  return radians.toFixed(2).replace("-", "−");
}

/* ------------------------------------------------------------- in words */

const list = (items: readonly (number | string)[]) =>
  items.length < 2 ? `${items[0]}` : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** "qubits 0 and 1", or the wires' own names where they have them. */
function qubits(items: readonly number[], ends: readonly Wire[]) {
  if (items.every((q) => !ends[q]?.name)) return `${items.length > 1 ? "qubits" : "qubit"} ${list(items)}`;
  return list(items.map((q) => ends[q]?.name ?? `qubit ${q}`));
}

/* Scripts must be said, not dropped: "U^2" read as "U2" is another gate. */
const plain = (label: string) =>
  label
    .replace(/\^?\{?†\}?/g, " dagger")
    .replace(/\^(?:2(?!\d)|\{2\})/g, " squared")
    .replace(/\^/g, " to the power ")
    .replace(/[_{}]/g, "");

function gateName(op: CircuitOp): string {
  switch (op.gate) {
    case "BOX":
      return plain(op.label);
    case "MEASURE":
      return "measure";
    case "P":
      return `phase ${formatAngle(op.param)}`;
    case "RX":
    case "RY":
    case "RZ":
      return `R${op.gate[1].toLowerCase()} by ${formatAngle(op.param)}`;
    default:
      return op.gate;
  }
}

function sentence(op: CircuitOp, ends: readonly Wire[]): string {
  const [a, b, c]: number[] = op.targets;
  const on = (...items: number[]) => qubits(items, ends);
  let text: string;
  switch (op.gate) {
    case "CNOT":
      text = `CNOT from ${on(a)} to ${on(b)}`;
      break;
    case "CCNOT":
      text = `Toffoli from ${on(a, b)} to ${on(c)}`;
      break;
    case "CZ":
      text = `controlled-Z on ${on(...op.targets)}`;
      break;
    case "CCZ":
      text = `controlled-controlled-Z on ${on(...op.targets)}`;
      break;
    case "SWAP":
      text = `swap ${on(...op.targets)}`;
      break;
    case "CP":
      text = `phase ${formatAngle(op.param)} on ${on(b)}, controlled by ${on(a)}`;
      break;
    case "MEASURE":
      text = `measure ${on(a)}`;
      break;
    case "BOX":
      text = `${gateName(op)} on ${on(...op.targets)}${op.control === undefined ? "" : `, controlled by ${on(op.control)}`}`;
      break;
    default:
      text = `${gateName(op)} on ${on(a)}`;
  }
  return op.if === undefined ? text : `${text} if ${on(op.if)} read 1`;
}

/** One column in words. The same gate on several wires is one phrase. */
export function describeColumn(column: CircuitColumn, ends: readonly Wire[] = []): string {
  const same = new Map<string, number[]>();
  const rest: string[] = [];
  for (const op of opsOf(column)) {
    const alone = op.targets.length === 1 && op.if === undefined && !(op.gate === "BOX" && op.control !== undefined);
    if (!alone) rest.push(sentence(op, ends));
    else same.set(gateName(op), [...(same.get(gateName(op)) ?? []), op.targets[0]]);
  }
  const grouped = [...same].map(([name, on]) => `${name}${name === "measure" ? "" : " on"} ${qubits(on, ends)}`);
  return [...grouped, ...rest].join(" and ");
}

/** The accessible name: what the wires start as, the gates in order, the marked
    one, and which columns are drawn when not all of them are. */
export function describeCircuit(
  { columns, wires, owners, stages, active, note, outcomes, label }: CircuitProps,
  drawn?: readonly [from: number, to: number],
): string {
  const ends = wiresOf(wires);
  const numbered = ends.some((w) => w.name) ? "" : ", numbered from 0 at the top";
  const registers = ends.filter((w) => w.register !== undefined).length;
  const size = [
    [registers, "register"],
    [ends.length - registers, "qubit"],
  ].flatMap(([count, word]) => (count ? `${count} ${word}${count === 1 ? "" : "s"}` : []));
  const parts = [`Quantum circuit on ${size.join(" and ")}${numbered}.`];
  if (label) parts.unshift(/[.!?]$/.test(label) ? label : `${label}.`);
  if (typeof wires !== "number" && ends.every((w) => w.in)) {
    parts.push(`Inputs from the top: ${ends.map((w) => plain(w.in!)).join(", ")}.`);
  }
  // An owner that only repeats its one wire's name says nothing.
  const held = (owners ?? []).flatMap((o) => {
    if (o.from === o.to && ends[o.from]?.name === o.name) return [];
    const own = Array.from({ length: o.to - o.from + 1 }, (_, i) => o.from + i);
    return `${o.name}: ${qubits(own, ends)}`;
  });
  if (held.length) parts.push(`${held.join("; ")}.`);
  const gates = columns.flatMap((column, i) => {
    const stage = stages?.find((s) => s.from === i);
    const words = describeColumn(column, ends);
    return words ? `${stage ? `${stage.name}: ` : ""}${words}` : [];
  });
  parts.push(gates.length ? `In order: ${gates.join("; ")}.` : "No gates yet.");
  if (active !== undefined && columns[active]) {
    parts.push(`Marked: step ${active + 1}, ${describeColumn(columns[active], ends)}.`);
    if (note && note !== `step ${active + 1}`) parts.push(`Note: ${note}.`);
  } else if (gates.length) {
    parts.push("No gate is marked yet.");
  }
  const read = Object.entries(outcomes ?? {}).map(([q, bit]) => `${qubits([Number(q)], ends)} reads ${bit}`);
  if (read.length) parts.push(`Result: ${read.join(", ")}.`);
  if (drawn) {
    const [from, to] = drawn;
    const which = to - from === 1 ? `column ${to}` : `columns ${from + 1} to ${to}`;
    parts.push(`Drawn here: ${which} of ${columns.length}.`);
  }
  return parts.join(" ");
}

/* ------------------------------------------------------------- wrapping */

/**
 * Splits `n` columns into rows of at most `perRow`. Rows break between stages,
 * and inside a stage only when the stage alone is too wide. Among such splits:
 * the fewest rows, then the most even ones.
 */
export function splitSystems(n: number, stages: readonly Span[], perRow: number): [from: number, to: number][] {
  if (n <= perRow) return [[0, n]];
  const edges = [...new Set([0, n, ...stages.flatMap((s) => [s.from, s.to])])]
    .filter((edge) => edge >= 0 && edge <= n)
    .sort((a, b) => a - b);
  const cuts = edges.flatMap((edge, i) => {
    const next = edges[i + 1];
    if (next === undefined || next - edge <= perRow) return [edge];
    return Array.from({ length: next - edge }, (_, k) => edge + k);
  });
  // best[i]: the best way to set everything from cut i onwards.
  const best: { rows: number; widest: number; next: number }[] = [];
  best[cuts.length - 1] = { rows: 0, widest: 0, next: cuts.length };
  for (let i = cuts.length - 2; i >= 0; i -= 1) {
    for (let j = i + 1; j < cuts.length && cuts[j] - cuts[i] <= perRow; j += 1) {
      const rows = best[j].rows + 1;
      const widest = Math.max(cuts[j] - cuts[i], best[j].widest);
      const old = best[i];
      if (!old || rows < old.rows || (rows === old.rows && widest < old.widest)) best[i] = { rows, widest, next: j };
    }
  }
  const systems: [number, number][] = [];
  for (let i = 0; i < cuts.length - 1; i = best[i].next) systems.push([cuts[i], cuts[best[i].next]]);
  return systems;
}

/* -------------------------------------------------------------- drawing */

type Shape = "box" | "dot" | "target" | "meter" | "cross";
/** `to` is the last wire of a box that spans several. */
type Mark = { q: number; shape: Shape; name?: string; angle?: string; to?: number };

const dot = (q: number): Mark => ({ q, shape: "dot" });
const box = (q: number, name: string, angle?: string): Mark => ({ q, shape: "box", name, angle });

function marksOf(op: CircuitOp): Mark[] {
  const [a, b, c]: number[] = op.targets;
  switch (op.gate) {
    case "CNOT":
      return [dot(a), { q: b, shape: "target" }];
    case "CCNOT":
      return [dot(a), dot(b), { q: c, shape: "target" }];
    case "CZ":
    case "CCZ":
      return op.targets.map(dot);
    case "SWAP":
      return [
        { q: a, shape: "cross" },
        { q: b, shape: "cross" },
      ];
    case "CP":
      return [dot(a), box(b, formatAngle(op.param))];
    case "BOX":
      return [
        ...(op.control === undefined ? [] : [dot(op.control)]),
        { ...box(Math.min(...op.targets), op.label), to: Math.max(...op.targets) },
      ];
    case "MEASURE":
      return [{ q: a, shape: "meter" }];
    case "RX":
    case "RY":
    case "RZ":
      return [box(a, `R_${op.gate[1].toLowerCase()}`, formatAngle(op.param))];
    case "P":
      return [box(a, formatAngle(op.param))];
    default:
      return [box(a, op.gate)];
  }
}

/** Approximate width of a STIX 18 string. */
const texWidth = (source: string) =>
  parseTex(source).reduce(
    (width, run) =>
      width +
      run.scale *
        [...run.text].reduce(
          (w, c) => w + (c === "|" || c === " " ? 4.5 : c === "⟩" ? 6 : c === "…" ? 18 : /[A-Z]/.test(c) ? 11 : 9),
          0,
        ),
    0,
  );
const widestTex = (sources: (string | undefined)[]) => Math.max(0, ...sources.map((s) => (s ? texWidth(s) : 0)));
const outName = (wire: Wire, q: number) => wire.out ?? `m_${q}`;
/* A starting state is not the state where a wrapped circuit carries on, so a ket
   is replaced by the wire's number. */
const carried = (wire: Wire, q: number) => wire.tag ?? (wire.in?.startsWith("|") ? `q_${q}` : wire.in);
/* A later name that the input does not already show has to be printed with the
   input too, or the reader meets it undefined. */
const introduced = (wire: Wire, q: number) => {
  const name = carried(wire, q);
  return name && !wire.in?.includes(name) ? name : undefined;
};
const ketColor = (label: string) => (label === "|0⟩" ? COLOR.zero : label === "|1⟩" ? COLOR.one : COLOR.ink);

/** Room beside the wires for their names, with and without owner brackets. */
function margins({ columns, wires, owners, outcomes }: CircuitProps) {
  const ends = wiresOf(wires);
  const meters = meterColumns(columns);
  const readWidth = widestTex(ends.map((w, q) => (q in meters ? outName(w, q) : undefined)));
  // A name a wrapped circuit introduces stands under its input, or in its place.
  const inWidth = Math.ceil(widestTex(ends.flatMap((w, q) => [w.in, w.in ? undefined : introduced(w, q)])));
  const nameWidth = Math.max(0, ...(owners ?? []).map((o) => labelWidth(o.name)));
  const outWidth = widestTex(ends.map((w) => w.out));
  const bracket = Math.ceil(nameWidth) + 17;
  return {
    plainLeft: inWidth ? Math.max(36, inWidth + 12) : 22,
    inWidth,
    bracket,
    sideLeft: Math.max(104, bracket + 26 + inWidth),
    nameLeft: Math.ceil(nameWidth) + 9,
    // "m_0 = 1" and its disc take 80, a longer name more; a plain name half.
    right: outcomes
      ? Math.max(80, Math.ceil(readWidth) + 63, Math.ceil(outWidth) + 14)
      : outWidth
        ? Math.max(40, Math.ceil(outWidth) + 14)
        : 22,
  };
}

/** The narrowest column that holds every box label and stage name. */
function leastColumn({ columns, stages = [] }: CircuitProps, narrow: boolean) {
  const boxes = columns.flatMap(opsOf).flatMap(marksOf).filter((mark) => mark.shape === "box");
  return Math.max(
    COLUMN.min,
    // A box keeps 6 of padding and, on each side, 2 of air or 6 on a phone.
    ...boxes.map((mark) => Math.ceil(widestTex([mark.name, mark.angle])) + (narrow ? 24 : 16)),
    ...stages.map((s) => Math.ceil(labelWidth(s.name) / Math.max(1, s.to - s.from))),
  );
}

/** Whether a system ending at column `end` ends in a meter, which needs some wire after it. */
const endsOnMeter = ({ columns }: CircuitProps, end: number) =>
  end > 0 && opsOf(columns[end - 1]).some((op) => op.gate === "MEASURE");

/** Throws on what would draw as a wrong circuit, at the author's desk. */
function check({ columns }: CircuitProps) {
  const measured = new Set<number>();
  for (const column of columns) {
    for (const op of opsOf(column)) {
      if (op.gate === "BOX" && Math.max(...op.targets) - Math.min(...op.targets) !== new Set(op.targets).size - 1) {
        throw new Error(`A BOX covers neighboring wires, but "${op.label}" is on [${op.targets.join(", ")}].`);
      }
      if (op.if !== undefined && !measured.has(op.if)) {
        throw new Error(`A gate reads wire ${op.if}, which no earlier column has measured.`);
      }
    }
    for (const op of opsOf(column)) if (op.gate === "MEASURE") measured.add(op.targets[0]);
  }
}

/* Gate names are upright, unlike variables elsewhere in Tex. */
function GateText({ x, y, color, children }: { x: number; y: number; color: string; children: string }) {
  return (
    <g className="[&_tspan]:not-italic">
      <Tex x={x} y={y} anchor="middle" color={color}>
        {children}
      </Tex>
    </g>
  );
}

type GateProps = { x: number; y: number; tall: number; mark: Mark; hot: boolean; room: number };

function Gate({ x, y, tall, mark, hot, room }: GateProps) {
  const ink = hot ? COLOR.edge : COLOR.ink;
  const fill = hot ? COLOR.apparatus : COLOR.page;
  const outline = { stroke: ink, strokeWidth: STROKE.outline };
  const yellow = { fill: COLOR.apparatus, stroke: COLOR.edge, strokeWidth: STROKE.outline };
  switch (mark.shape) {
    case "meter":
      return <Meter x={x} y={y} ground="page" active={hot} />;
    case "dot":
      return (
        <>
          {hot && <circle cx={x} cy={y} r={10} {...yellow} />}
          {/* A dot in the edge color would, in dark, read as a hollow (control-on-0)
              ring. So it stays ink, ringed in the edge color: the same color in
              light, a dark gap between dot and yellow in dark. */}
          <circle cx={x} cy={y} r={5.5} fill={COLOR.ink} stroke={hot ? COLOR.edge : undefined} strokeWidth={STROKE.outline} />
        </>
      );
    case "cross":
      return hot ? (
        <path d={CROSS} transform={`translate(${x} ${y}) rotate(45)`} {...yellow} />
      ) : (
        <path d={`M${x - 6} ${y - 6}l12 12M${x - 6} ${y + 6}l12 -12`} fill="none" {...outline} />
      );
    case "target":
      return (
        <>
          <circle cx={x} cy={y} r={14} fill={fill} {...outline} />
          <path d={`M${x - 14} ${y}h28M${x} ${y - 14}v28`} fill="none" {...outline} />
        </>
      );
    case "box": {
      const needed = Math.ceil(widestTex([mark.name, mark.angle])) + 12;
      const width = Math.min(room, Math.max(GATE, needed));
      // A name over an angle needs a taller box.
      const half = mark.angle ? 24 : GATE / 2;
      return (
        <>
          <rect x={x - width / 2} y={y - half} width={width} height={2 * half + tall} fill={fill} {...outline} />
          <GateText x={x} y={y + tall / 2 + (mark.angle ? -4 : 6)} color={ink}>
            {mark.name!}
          </GateText>
          {mark.angle && (
            <GateText x={x} y={y + 16} color={ink}>
              {mark.angle}
            </GateText>
          )}
        </>
      );
    }
  }
}

function drawCircuit(props: CircuitProps, { width, narrow }: Frame) {
  const { columns, wires, owners, stages = [], active, note, outcomes, onSelect, maxSystems, length = 0, overlay, below } =
    props;
  const ends = wiresOf(wires);
  const n = columns.length;
  // Owners are named at the far left if all then fits in one system, else each
  // is named once, above its first wire, with a bracket beside the inputs.
  const least = leastColumn(props, narrow);
  const m = margins(props);
  const side = !!owners && !narrow && n * least <= width - m.sideLeft - m.right;
  const stacked = !!owners && !side;
  const braced = stacked && owners.some((o) => o.to > o.from);
  const left = side
    ? m.sideLeft
    : stacked
      ? Math.max(m.plainLeft, m.nameLeft, braced ? m.inWidth + 19 : 0)
      : m.plainLeft;
  const room = width - left - m.right;
  const perRow = Math.max(1, Math.floor(room / least));
  // On a phone one long box would set the width of every column and wrap the
  // circuit early. If each column at its own width fits in one row, do that.
  const own =
    narrow && n > perRow
      ? columns.map((c, i) =>
          leastColumn({ ...props, columns: [c], stages: stages.filter((s) => i >= s.from && i < s.to) }, narrow),
        )
      : undefined;
  const spare = own ? room - own.reduce((sum, w) => sum + w, 0) - (endsOnMeter(props, n) ? STUB : 0) : -1;
  const uneven = spare >= 0 ? own!.map((w) => w + Math.floor(spare / n)) : undefined;
  const all: [number, number][] = uneven ? [[0, n]] : splitSystems(n, stages, perRow);
  const wraps = all.length > 1;
  const under = wraps && ends.some((wire, q) => wire.in && introduced(wire, q));
  // An owner named between two wires needs air from the name under the one above.
  const gap = under && stacked ? WIRE_GAP + 8 : WIRE_GAP;
  const lead = narrow ? LEAD : 0;
  const span = Math.min(length, perRow);
  // An empty circuit still shows a length of wire.
  const widest = Math.max(n ? 1 : 3, span, ...all.map(([a, b]) => b - a));
  // Taken from the columns, not the row length: a phone loses 3 per column, not a row.
  const stub = all.some(([, b]) => endsOnMeter(props, b)) ? STUB : 0;
  const column = Math.min(Math.max(COLUMN.max, least), Math.floor((room - stub) / widest));
  const meters = meterColumns(columns);
  const widthOf = (i: number) => uneven?.[i] ?? column;
  /** The left edge of column i in a system that starts at column a. */
  const edge = (i: number, a: number) =>
    left + (uneven ? uneven.slice(a, i).reduce((sum, w) => sum + w, 0) : (i - a) * column);

  // The 48 box of an angle gate reaches 4 further than the others.
  const pad = columns.some((c) => opsOf(c).some((op) => marksOf(op).some((mark) => mark.angle))) ? 4 : 0;
  const top = stages.length ? 62 : stacked ? 34 : 24 + pad;
  const bottom = below ?? (note !== undefined ? 62 : active !== undefined ? 40 : under ? 32 : 24) + pad;
  const systemHeight = top + (ends.length - 1) * gap + bottom;

  let systems = all.map(([a, b], k) => ({ a, b, first: k === 0, last: k === all.length - 1 }));
  if (maxSystems && all.length > maxSystems) {
    const at = active ?? 0;
    systems = systems.filter(({ a, b }) => at >= a && at < b);
  }

  const content = systems.map(({ a, b, first, last }, row) => {
    // Half pixels keep the 1px wires sharp.
    const y = (q: number) => row * (systemHeight + SYSTEM_GAP) + top + q * gap + 0.5;
    const x0 = left;
    const x1 =
      (uneven ? edge(b, a) : left + (n ? Math.max(b - a, span) : widest) * column) + (endsOnMeter(props, b) ? stub : 0);
    const X = (i: number) => Math.round(edge(i, a) + widthOf(i) / 2) + 0.5;
    const rule = { stroke: COLOR.ink, strokeWidth: STROKE.line };
    const single = (from: number, to: number, at: number) => <line x1={from} y1={at} x2={to} y2={at} {...rule} />;

    return (
      <g key={a}>
        {row > 0 && (
          <line
            x1={0}
            y1={y(0) - top - SYSTEM_GAP / 2}
            x2={width}
            y2={y(0) - top - SYSTEM_GAP / 2}
            stroke="var(--rule)"
            strokeWidth={STROKE.line}
          />
        )}
        {stages.map((stage) => {
          const from = Math.max(stage.from, a);
          const to = Math.min(stage.to, b);
          if (to <= from) return null;
          const xa = edge(from, a) + 6;
          const xb = edge(to, a) - 6;
          const yy = y(0) - 34;
          const half = labelWidth(stage.name) / 2;
          return (
            <g key={stage.name + stage.from}>
              <path d={`M${xa} ${yy + 6}V${yy}H${xb}v6`} fill="none" {...rule} />
              <Label x={Math.min(Math.max((xa + xb) / 2, half), width - half)} y={yy - 8} anchor="middle">
                {stage.name}
              </Label>
            </g>
          );
        })}

        {ends.map((wire, q) => {
          // A wire is single while quantum and double once measured.
          const meter = meters[q];
          const xm = meter === undefined || meter >= b ? x1 : meter < a ? x0 : X(meter);
          const bit = meter !== undefined && meter < b ? outcomes?.[q] : undefined;
          const read = bit === undefined ? "" : `${outName(wire, q)} = ${bit}`;
          const name = first ? wire.in : carried(wire, q);
          const later = first && wraps ? introduced(wire, q) : undefined;
          const xa = xm === x0 ? x0 - lead : xm;
          return (
            <g key={q}>
              {xm > x0 && single(x0 - lead, xm === x1 ? x1 + lead : xm, y(q))}
              {xm < x1 && (
                <>
                  {single(xa, x1 + lead, y(q) - 2.5)}
                  {single(xa, x1 + lead, y(q) + 2.5)}
                </>
              )}
              {later && (
                <Tex x={x0 - 8} y={y(q) + (wire.in ? 25 : 6)} anchor="end">
                  {later}
                </Tex>
              )}
              {name ? (
                <Tex x={x0 - 8} y={y(q) + 6} anchor="end" color={ketColor(name)}>
                  {name}
                </Tex>
              ) : (
                !first && (
                  <Tex x={x0 - 4} y={y(q) + 5} anchor="end">
                    ⋯
                  </Tex>
                )
              )}
              {first && wire.register !== undefined && (
                <>
                  <line x1={x0 + 8} y1={y(q) + 7} x2={x0 + 18} y2={y(q) - 7} {...rule} />
                  <Tex x={x0 + 23} y={y(q) - 11} anchor="end">
                    {wire.register}
                  </Tex>
                </>
              )}
              {bit !== undefined ? (
                <>
                  <Tex x={x1 + 8} y={y(q) + 6}>
                    {read}
                  </Tex>
                  <StateDot cx={x1 + Math.max(70, Math.ceil(texWidth(read)) + 28)} cy={y(q)} r={7} outcome={bit} />
                </>
              ) : last ? (
                wire.out && (
                  <Tex x={x1 + 8} y={y(q) + 6} color={ketColor(wire.out)}>
                    {wire.out}
                  </Tex>
                )
              ) : (
                <Tex x={x1 + 4} y={y(q) + 5}>
                  ⋯
                </Tex>
              )}
            </g>
          );
        })}

        {stacked &&
          owners.map((owner) => {
            const x = x0 - m.inWidth - 18;
            return (
              <g key={owner.name}>
                {owner.to > owner.from && <path d={`M${x + 6} ${y(owner.from) - 9}h-6V${y(owner.to) + 9}h6`} fill="none" {...rule} />}
                <Label x={x0 - 8} y={y(owner.from) - 14} anchor="end">
                  {owner.name}
                </Label>
              </g>
            );
          })}

        {side &&
          first &&
          owners.map((owner) => {
            const ya = y(owner.from);
            const yb = y(owner.to);
            return (
              <g key={owner.name}>
                {yb > ya && <path d={`M${m.bracket + 6} ${ya - 6}h-6V${yb + 6}h6`} fill="none" {...rule} />}
                <Label x={m.bracket - 8} y={(ya + yb) / 2 + 5} anchor="end">
                  {owner.name}
                </Label>
              </g>
            );
          })}

        {columns.slice(a, b).map((entry, k) => {
          const i = a + k;
          const x = X(i);
          const hot = i === active;
          const gates = opsOf(entry).map((op, g) => {
            const own = marksOf(op);
            const marks = op.if === undefined ? own : [dot(op.if), ...own];
            const rows = marks.flatMap((mark) => [mark.q, mark.to ?? mark.q]);
            const from = y(Math.min(...rows));
            const to = y(Math.max(...rows));
            return (
              <g key={g}>
                {marks.length > 1 &&
                  // A classical control is a double line down to its gate.
                  (op.if === undefined ? [0] : [-2.5, 2.5]).map((dx) => (
                    <line key={dx} x1={x + dx} y1={from} x2={x + dx} y2={to} {...rule} />
                  ))}
                {marks.map((mark) => (
                  <Gate
                    key={mark.q}
                    x={x}
                    y={y(mark.q)}
                    tall={y(mark.to ?? mark.q) - y(mark.q)}
                    mark={mark}
                    hot={hot}
                    room={widthOf(i) - 4}
                  />
                ))}
              </g>
            );
          });
          if (!onSelect || !opsOf(entry).length) return <g key={i}>{gates}</g>;

          const rows = opsOf(entry).flatMap((op) => [
            ...marksOf(op).flatMap((mark) => [mark.q, mark.to ?? mark.q]),
            op.if ?? op.targets[0],
          ]);
          const from = y(Math.min(...rows)) - HIT / 2;
          const press = (event: KeyboardEvent) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            onSelect(i);
          };
          return (
            <g
              key={i}
              role="button"
              tabIndex={0}
              aria-label={`Step ${i + 1}: ${describeColumn(entry, ends)}`}
              aria-current={hot ? "step" : undefined}
              className="cursor-pointer"
              onClick={() => onSelect(i)}
              onKeyDown={press}
            >
              <rect x={x - HIT / 2} y={from} width={HIT} height={y(Math.max(...rows)) + HIT / 2 - from} fill="transparent" />
              {gates}
            </g>
          );
        })}

        {/* The caret says which column is yellow without using color. */}
        {below === undefined && active !== undefined && active >= a && active < b && (
          <g>
            <path d={`M${X(active)} ${y(ends.length - 1) + 25 + pad}l-6 11h12z`} fill={COLOR.ink} />
            {note && (
              <Label
                // Centered under the caret, but never past either edge.
                x={Math.min(Math.max(X(active), labelWidth(note) / 2), width - labelWidth(note) / 2)}
                y={y(ends.length - 1) + 56 + pad}
                anchor="middle"
              >
                {note}
              </Label>
            )}
          </g>
        )}
      </g>
    );
  });

  const at = (i: number): ColumnPlace => {
    const row = Math.max(0, systems.findIndex(({ a, b }) => i >= a && i < b));
    return {
      x: Math.round(edge(i, systems[row]?.a ?? 0) + widthOf(i) / 2) + 0.5,
      width: widthOf(i),
      y: (q) => row * (systemHeight + SYSTEM_GAP) + top + q * gap + 0.5,
    };
  };

  return {
    height: systems.length * systemHeight + (systems.length - 1) * SYSTEM_GAP,
    content: (
      <>
        {content}
        {overlay?.(at)}
      </>
    ),
    label: systems.length < all.length ? describeCircuit(props, [systems[0].a, systems[0].b]) : undefined,
  };
}

/** A circuit on its own: on the page, or on white inside a panel. */
export function Circuit(props: CircuitProps) {
  if (process.env.NODE_ENV !== "production") check(props);
  // Draw no wider than the circuit can use, so that the server's wide drawing
  // already fits narrower columns.
  const m = margins(props);
  const column = Math.max(COLUMN.max, leastColumn(props, false));
  const natural =
    (props.owners ? m.sideLeft : m.plainLeft) +
    Math.max(props.columns.length, props.length ?? 1, 1) * column +
    (endsOnMeter(props, props.columns.length) ? STUB : 0) +
    m.right;
  const largest = Math.min(LARGEST, Math.max(props.owners ? 600 : 350, natural));
  return (
    <FigureCanvas
      // Inside a panel the ground of the gates is white, not the page grey.
      className="in-[.panel]:[--page:var(--panel)]"
      label={describeCircuit(props)}
      role={props.onSelect ? "group" : "img"}
      widths={[350, largest]}
      smallest={SMALLEST}
      draw={(frame) => drawCircuit(props, frame)}
    />
  );
}

/**
 * A circuit walked one column at a time: an instrument, so it is one white
 * panel holding the drawing, the controls and what the current step did.
 * `steps[k]` describes the state after k columns, so there is one more entry
 * than there are columns. Outcomes appear once their meter has been passed.
 */
export function CircuitStepper({
  steps,
  initialStep = 0,
  ...circuit
}: Omit<CircuitProps, "active" | "note" | "onSelect" | "maxSystems" | "overlay" | "below"> & {
  steps: readonly ReactNode[];
  initialStep?: number;
}) {
  const [chosen, setStep] = useState(initialStep);
  const last = circuit.columns.length;
  const step = Math.min(chosen, last);
  const meters = meterColumns(circuit.columns);
  const outcomes =
    circuit.outcomes &&
    Object.fromEntries(Object.entries(circuit.outcomes).filter(([q]) => meters[Number(q)] < step));
  const counter = step ? `Step ${step} of ${last}` : "Start";
  const reached = step ? `${counter}: ${describeColumn(circuit.columns[step - 1], wiresOf(circuit.wires))}` : counter;

  return (
    <div className="panel">
      <div className="p-(--panel-pad) pb-4">
        <Circuit
          {...circuit}
          outcomes={outcomes}
          active={step ? step - 1 : undefined}
          note={step ? `step ${step}` : ""}
          maxSystems={2}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-rule px-(--panel-pad) py-3 font-sans">
        <button type="button" className="btn w-32" onClick={() => setStep(step === last ? 0 : step + 1)}>
          {step === last ? "Start over" : "Next step"}
        </button>
        {/* aria-disabled, so that focus is not lost on reaching the start. */}
        <button
          type="button"
          className="btn-text min-w-11 justify-center aria-disabled:cursor-default aria-disabled:text-ink-2 aria-disabled:no-underline"
          aria-disabled={step === 0}
          onClick={() => setStep(Math.max(0, step - 1))}
        >
          Back
        </button>
        <input
          type="range"
          className="min-w-32 flex-1 max-[700px]:order-last max-[700px]:basis-full"
          min={0}
          max={last}
          value={step}
          onChange={(event) => setStep(Number(event.target.value))}
          aria-label="Step"
          aria-valuetext={reached}
          style={{ "--p": `${last ? (step / last) * 100 : 0}%` } as CSSProperties}
        />
        <span className="min-w-28 text-right max-[700px]:ml-auto" style={{ fontSize: TEXT.math }}>
          {counter}
        </span>
      </div>
      {/* Every step lies unseen in the same cell, so the block is as tall as the
          tallest one and the page below does not move. */}
      <div className="grid grid-cols-[minmax(0,1fr)] border-t border-rule px-(--panel-pad) pt-4 pb-5 *:col-start-1 *:row-start-1">
        {steps.map((content, k) => (
          <div key={k} aria-hidden className="invisible">
            {content}
          </div>
        ))}
        <div aria-live="polite">{steps[step]}</div>
      </div>
    </div>
  );
}
