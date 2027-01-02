"use client";

import { useState, type KeyboardEvent } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckPatterns, checkFill } from "./checkPatterns";
import { ErrorSquare } from "./qecMarks";
import { CHECKS, DATA, support, tile, type Site } from "./surfacePatch";

/*
 * The logical X of the middle row, multiplied by whichever X stabilizers the
 * reader picks. A qubit keeps its X when an even number of the picked
 * stabilizers contain it (middle row) or an odd number (elsewhere).
 */

const X_CHECKS = CHECKS.filter((c) => c.type === "X");
const MIDDLE = [6, 7, 8];
const Z_BAR = [2, 7, 12];

const PRESETS = [
  { name: "Middle row", checks: [] as string[] },
  { name: "Top row", checks: ["x_A", "x_B", "x_C"] },
  { name: "Bottom row", checks: ["x_D", "x_E", "x_F"] },
];

const sameSet = (a: ReadonlySet<string>, b: readonly string[]) => a.size === b.length && b.every((n) => a.has(n));

export function LogicalStringDeformer() {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set<string>());

  const flips = DATA.map(
    ({ q }) => (MIDDLE.includes(q) ? 1 : 0) + X_CHECKS.filter((c) => picked.has(c.name) && support(c.site).includes(q)).length,
  );
  const on = DATA.filter((_, i) => flips[i] % 2 === 1).map((d) => d.q);
  const shared = on.filter((q) => Z_BAR.includes(q)).length;
  const names = X_CHECKS.filter((c) => picked.has(c.name)).map((c) => c.name.replace("_", ""));

  const verdict =
    `${names.length ? `Middle row times ${names.join(" ")}` : "The middle row"}: X on ${on.map((q) => `q${q}`).join(", ")}, ` +
    `weight ${on.length}. It overlaps every Z stabilizer in an even number of qubits, and Z̄ in ${shared}, ` +
    `an odd number, so it is still a logical X̄.`;

  const toggle = (name: string) =>
    setPicked((old) => {
      const next = new Set(old);
      if (!next.delete(name)) next.add(name);
      return next;
    });

  const draw = ({ width, narrow, id }: Frame) => {
    const u = narrow ? 68 : 96;
    const span = 4 * u;
    const ox = (width - span) / 2;
    const oy = 46;
    const at = ([x, y]: Site): [number, number] => [ox + x * u, oy + y * u];
    return {
      height: oy + span + 26,
      content: (
        <>
          <CheckPatterns id={id} />
          {CHECKS.map((c) => {
            const selected = picked.has(c.name);
            return (
              <g key={c.name}>
                {selected && <path d={tile(c.site, at)} fill={COLOR.fill2} />}
                <path d={tile(c.site, at)} fill={checkFill(id, c.type)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              </g>
            );
          })}
          {X_CHECKS.filter((c) => picked.has(c.name)).map((c) => (
            <path key={c.name} d={tile(c.site, at)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          ))}
          <Label x={at([2, 0])[0]} y={16} anchor="middle">
            Z̄ runs down the ringed qubits
          </Label>
          {X_CHECKS.map((c) => {
            const [x, y] = at(c.site);
            const selected = picked.has(c.name);
            return (
              <g
                key={c.name}
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                aria-label={`Multiply by the X stabilizer ${c.name.replace("_", "")}, on ${support(c.site)
                  .map((q) => `q${q}`)
                  .join(", ")}`}
                className="group cursor-pointer outline-none"
                onClick={() => toggle(c.name)}
                onKeyDown={(event: KeyboardEvent) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  toggle(c.name);
                }}
              >
                <circle cx={x} cy={y} r={22} fill="transparent" strokeWidth={3} className="group-focus-visible:stroke-ink" />
                <circle cx={x} cy={y} r={17} fill={selected ? COLOR.ink : COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
                <Tex x={x} y={y + 4} anchor="middle" color={selected ? COLOR.ground : COLOR.ink}>
                  {c.name}
                </Tex>
              </g>
            );
          })}
          {DATA.map(({ site, q }) => {
            const [x, y] = at(site);
            const hasX = on.includes(q);
            const size = narrow ? 24 : 28;
            return (
              <g key={q} aria-hidden="true">
                {Z_BAR.includes(q) && (
                  <circle cx={x} cy={y} r={hasX ? size / 2 + 8 : 13} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
                )}
                {hasX ? <ErrorSquare x={x} y={y} letter="X" size={size} /> : <circle cx={x} cy={y} r={6} fill={COLOR.ink} />}
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Squares are the X operators of one logical X̄. Press an X stabilizer to multiply the string by it: an X already on one of its qubits cancels, and the others gain one. Every result acts on the code space in the same way."
    >
      <FigureCanvas
        shrink
        className="mx-auto max-w-[520px]"
        role="group"
        label={`The distance-3 patch with a logical X string on it. ${verdict}`}
        draw={draw}
        widths={[350, 520]}
      />
      <div role="group" aria-label="Example strings" className="seg mx-auto mt-3 max-w-md !grid-cols-3">
        {PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            aria-pressed={sameSet(picked, preset.checks)}
            onClick={() => setPicked(new Set(preset.checks))}
          >
            {preset.name}
          </button>
        ))}
      </div>
      <p aria-live="polite" aria-atomic="true" className="mt-4">
        {/* q6 and xA are set as q and x with subscripts, as in the text. */}
        {verdict.split(/\b([qx](?:\d+|[A-F]))\b/).map((part, i) =>
          i % 2 ? (
            <span key={i}>
              <i>{part[0]}</i>
              <sub className={part[0] === "x" ? "italic" : undefined}>{part.slice(1)}</sub>
            </span>
          ) : (
            part
          ),
        )}
      </p>
    </Figure>
  );
}
