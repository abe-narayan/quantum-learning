"use client";

import { useState, type KeyboardEvent } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckPatterns, checkFill } from "./checkPatterns";
import { CheckDisc, ErrorSquare } from "./qecMarks";

type Pauli = "X" | "Z";
type Site = readonly [x: number, y: number];

/*
 * The distance-3 unrotated patch on a 5 by 5 grid: a data qubit where x + y is
 * even (13), a Z check where x is odd and y even (6), an X check where x is even
 * and y odd (6). A check acts on its data neighbors.
 */
const ALL: Site[] = [0, 1, 2, 3, 4].flatMap((y) => [0, 1, 2, 3, 4].map((x) => [x, y] as const));
const DATA = ALL.filter(([x, y]) => (x + y) % 2 === 0);
const CHECKS = ALL.filter(([x, y]) => (x + y) % 2 === 1).map((site) => ({
  site,
  type: (site[0] % 2 ? "Z" : "X") as Pauli,
}));

const key = ([x, y]: Site) => `${x},${y}`;
const neighbors = (a: Site, b: Site) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

/* Written for X errors; Z errors are the same shapes mirrored in the diagonal. */
const PRESETS: { name: string; qubits: Site[] }[] = [
  { name: "One error", qubits: [[2, 2]] },
  { name: "Short chain", qubits: [[2, 2], [3, 3]] },
  { name: "Edge to edge", qubits: [[0, 2], [2, 2], [4, 2]] },
  { name: "Clear", qubits: [] },
];
const mirror = ([x, y]: Site): Site => [y, x];
const keysFor = (qubits: Site[], pauli: Pauli) => qubits.map((q) => key(pauli === "X" ? q : mirror(q)));

export function SurfacePatchErrors() {
  const [pauli, setPauli] = useState<Pauli>("X");
  const [errors, setErrors] = useState<ReadonlySet<string>>(() => new Set(keysFor(PRESETS[1].qubits, "X")));

  const detecting = pauli === "X" ? "Z" : "X";
  const bad = DATA.filter((q) => errors.has(key(q)));
  const reads = (check: (typeof CHECKS)[number]) =>
    (check.type === detecting && bad.filter((q) => neighbors(q, check.site)).length % 2 ? 1 : 0) as 0 | 1;
  const lit = CHECKS.filter(reads).length;
  /* With no check lit, the errors are a product of checks or a logical
     operator: they are logical when they cross the opposite logical line. */
  const logical = lit === 0 && bad.filter((q) => q[pauli === "X" ? 0 : 1] === 2).length % 2 === 1;

  const count = `${bad.length === 1 ? "1 data qubit has" : `${bad.length} data qubits have`} a${pauli === "X" ? "n X" : " Z"} error.`;
  const verdict = !bad.length
    ? "No errors, and no check reads 1."
    : lit
      ? `${count} ${lit === 1 ? `1 ${detecting} check reads 1` : `${lit} ${detecting} checks read 1`}, marking where the chain ends. An end on an edge marked ${pauli} lights nothing.`
      : logical
        ? `${count} No check reads 1, yet the errors join one ${pauli} edge to the other. That is a logical ${pauli}, and the code cannot see it.`
        : `${count} No check reads 1: together they are a product of ${pauli} checks, so the stored qubit is unchanged.`;

  const toggle = (q: Site) =>
    setErrors((old) => {
      const next = new Set(old);
      if (!next.delete(key(q))) next.add(key(q));
      return next;
    });

  const changeType = (next: Pauli) => {
    if (next === pauli) return;
    setPauli(next);
    setErrors(new Set([...errors].map((k) => key(mirror(k.split(",").map(Number) as [number, number])))));
  };

  const draw = ({ width, id }: Frame) => {
    /* Its own break: the wide drawing is 540, under the kit's phone limit. */
    const narrow = width < 480;
    const own = narrow ? 350 : Math.min(width, 540);
    const left = Math.max(0, (width - own) / 2);
    const u = narrow ? 64 : (own - 128) / 4;
    const ox = narrow ? 47 : 64;
    const oy = narrow ? 42 : 48;
    const span = 4 * u;
    const at = ([x, y]: Site): [number, number] => [ox + x * u, oy + y * u];
    const clamp = (v: number) => Math.min(4, Math.max(0, v));
    const tile = ([x, y]: Site) =>
      `M${[
        [x, y - 1],
        [x + 1, y],
        [x, y + 1],
        [x - 1, y],
      ]
        .map(([i, j]) => at([clamp(i), clamp(j)]).join(" "))
        .join("L")}Z`;
    const edge = (text: string, x: number, y: number, type: Pauli, turn?: number) => (
      <text
        x={x}
        y={y}
        textAnchor="middle"
        fill={type === pauli ? COLOR.ink : COLOR.ink2}
        fontWeight={type === pauli ? 600 : undefined}
        transform={turn ? `rotate(${turn} ${x} ${y})` : undefined}
      >
        {text}
      </text>
    );
    const out = narrow ? 28 : 34;
    const ends = narrow ? "chains end here" : "chains can end here";

    return {
      height: oy + span + (narrow ? 42 : 48),
      content: (
        <g transform={`translate(${left} 0)`}>
          <CheckPatterns id={id} />
          {CHECKS.map(({ site, type }) => (
            <path key={key(site)} d={tile(site)} fill={checkFill(id, type)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          ))}
          {edge(`X ${ends}`, ox - out, oy + span / 2, "X", -90)}
          {edge(`X ${ends}`, ox + span + out, oy + span / 2, "X", 90)}
          {edge(`Z ${ends}`, ox + span / 2, oy - (narrow ? 20 : 24), "Z")}
          {edge(`Z ${ends}`, ox + span / 2, oy + span + (narrow ? 32 : 38), "Z")}
          {CHECKS.map((check) => {
            const [x, y] = at(check.site);
            return <CheckDisc key={key(check.site)} x={x} y={y} reads={reads(check)} letter={check.type} r={narrow ? 11 : 13} />;
          })}
          {DATA.map((q) => {
            const [x, y] = at(q);
            const on = errors.has(key(q));
            return (
              <g
                key={key(q)}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={`Data qubit in column ${q[0] + 1}, row ${q[1] + 1}${on ? `, has a ${pauli} error` : ""}`}
                className="group cursor-pointer outline-none"
                onClick={() => toggle(q)}
                onKeyDown={(event: KeyboardEvent) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  toggle(q);
                }}
              >
                <circle cx={x} cy={y} r={22} fill="transparent" strokeWidth={3} className="group-focus-visible:stroke-ink" />
                {on ? (
                  <ErrorSquare x={x} y={y} letter={pauli} size={narrow ? 24 : 28} />
                ) : (
                  <circle cx={x} cy={y} r={narrow ? 6 : 7} fill={COLOR.ink} />
                )}
              </g>
            );
          })}
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="A distance-3 unrotated patch: 13 data qubits (dots), 6 Z checks on level-lined tiles and 6 X checks on cross-hatched tiles. Click a dot to put an error on it. A filled disc is a check that reads 1. The checks are read as if every measurement were perfect."
    >
      <div className="grid items-start gap-x-10 gap-y-5 min-[701px]:grid-cols-[minmax(0,1fr)_16rem]">
        <FigureCanvas
          role="group"
          label={`A distance-3 surface-code patch. X error chains can end on the left and right edges, Z error chains on the top and bottom. ${verdict}`}
          draw={draw}
          widths={[350, 540]}
        />
        <div>
          <Segmented
            label="Error type"
            options={[
              { value: "X", label: "X errors" },
              { value: "Z", label: "Z errors" },
            ]}
            value={pauli}
            onChange={changeType}
          />
          <div role="group" aria-label="Example errors" className="seg mt-4">
            {PRESETS.map((preset) => {
              const keys = keysFor(preset.qubits, pauli);
              const on = keys.length === errors.size && keys.every((k) => errors.has(k));
              return (
                <button key={preset.name} type="button" aria-pressed={on} onClick={() => setErrors(new Set(keys))}>
                  {preset.name}
                </button>
              );
            })}
          </div>
          <p aria-live="polite" aria-atomic="true" className="mt-4">
            {verdict}
          </p>
        </div>
      </div>
    </Figure>
  );
}
