"use client";

import { useState, type KeyboardEvent } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckDisc, ErrorSquare } from "./qecMarks";

/* Input q (1 to 15) is read by check k when bit k of q is set, so the syndrome
   of a set of faulty inputs is the XOR of their numbers. */
const INPUTS = Array.from({ length: 15 }, (_, i) => i + 1);
const CHECKS = [0, 1, 2, 3];
const inCheck = (input: number, check: number) => ((input >> check) & 1) === 1;

const PRESETS = [
  { value: "0", label: "None", faulty: [] },
  { value: "1", label: "One", faulty: [5] },
  { value: "2", label: "Two", faulty: [3, 9] },
  { value: "3", label: "Three that pass", faulty: [1, 2, 3] },
] as const;

const SQUARE = 24;
const WIDE = 860;

/**
 * One round of 15-to-1: fifteen input copies, the four parity checks that read
 * them, and what happens to the output. The reader marks copies as faulty and
 * sees which checks read 1.
 */
export function DistillationRound() {
  const [faulty, setFaulty] = useState<readonly number[]>([5]);

  const syndrome = faulty.reduce((s, q) => s ^ q, 0);
  const reads = CHECKS.map((k) => ((syndrome >> k) & 1) as 0 | 1);
  const odd = faulty.length % 2 === 1;
  const fired = CHECKS.filter((k) => reads[k]).map((k) => k + 1);
  const named = fired.length === 1 ? `Check ${fired[0]} reads` : `Checks ${fired.slice(0, -1).join(", ")} and ${fired.at(-1)} read`;
  const verdict =
    syndrome !== 0
      ? `${named} 1, so the output is discarded.`
      : odd
        ? "All four checks read 0, so the output is kept, and it is wrong."
        : "All four checks read 0, so the output is kept, and it is good.";
  const chosen = PRESETS.find((p) => p.faulty.length === faulty.length && p.faulty.every((q) => faulty.includes(q)));

  const toggle = (q: number) => setFaulty(faulty.includes(q) ? faulty.filter((other) => other !== q) : [...faulty, q]);

  const button = (q: number) => {
    const on = faulty.includes(q);
    return {
      role: "button",
      tabIndex: 0,
      "aria-pressed": on,
      "aria-label": `Input copy ${q} is ${on ? "faulty" : "good"}`,
      className: "group cursor-pointer outline-none",
      onClick: () => toggle(q),
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        toggle(q);
      },
    };
  };

  const copy = (q: number, x: number, y: number) =>
    faulty.includes(q) ? (
      <ErrorSquare x={x} y={y} letter="Z" size={SQUARE} />
    ) : (
      <rect
        x={x - SQUARE / 2}
        y={y - SQUARE / 2}
        width={SQUARE}
        height={SQUARE}
        fill={COLOR.ground}
        stroke={COLOR.ink}
        strokeWidth={STROKE.outline}
      />
    );

  /* A check counts the faulty copies it reads: those dots are large and solid. */
  const dot = (q: number, x: number, y: number) => <circle cx={x} cy={y} r={faulty.includes(q) ? 8 : 3.5} fill={COLOR.ink} />;

  const draw = ({ width, narrow }: Frame) => {
    const line = { stroke: COLOR.ink, strokeWidth: STROKE.line };

    if (narrow) {
      // One row per copy, one column per check.
      const left = (width - 300) / 2;
      const column = (k: number) => left + 130 + k * 48;
      // 44 px rows, so each copy is a full touch target.
      const row = (q: number) => 66 + (q - 1) * 44;
      const foot = row(15) + 46;
      return {
        height: foot + 28,
        content: (
          <g>
            <Label x={left + 40} y={18} anchor="middle">
              copy
            </Label>
            <Label x={column(1.5)} y={18} anchor="middle">
              check
            </Label>
            {CHECKS.map((k) => (
              <g key={k}>
                <Label x={column(k)} y={38} anchor="middle" muted>
                  {k + 1}
                </Label>
                <line x1={column(k)} y1={46} x2={column(k)} y2={foot - 16} {...line} />
                <CheckDisc x={column(k)} y={foot} reads={reads[k]} />
              </g>
            ))}
            {INPUTS.map((q) => (
              <g key={q} {...button(q)}>
                <rect
                  x={left}
                  y={row(q) - 22}
                  width={300}
                  height={44}
                  fill="transparent"
                  strokeWidth={2}
                  className="group-focus-visible:stroke-ink"
                />
                <Label x={left + 18} y={row(q) + 5.5} anchor="end" muted>
                  {q}
                </Label>
                {copy(q, left + 40, row(q))}
                {CHECKS.filter((k) => inCheck(q, k)).map((k) => (
                  <g key={k}>{dot(q, column(k), row(q))}</g>
                ))}
              </g>
            ))}
            <Label x={left} y={foot + 5.5}>
              reads
            </Label>
          </g>
        ),
      };
    }

    const own = Math.min(width, WIDE);
    const left = (width - own) / 2;
    const pitch = (own - 98 - 66) / 14;
    const column = (q: number) => left + 98 + (q - 1) * pitch;
    const row = (k: number) => 100 + k * 34;
    const end = column(15) + 40;
    return {
      height: row(3) + 24,
      content: (
        <g>
          <Label x={left} y={18}>
            copy
          </Label>
          {CHECKS.map((k) => (
            <g key={k}>
              <Label x={left} y={row(k) + 5.5}>{`check ${k + 1}`}</Label>
              <line x1={left + 76} y1={row(k)} x2={end - 16} y2={row(k)} {...line} />
              <CheckDisc x={end} y={row(k)} reads={reads[k]} />
            </g>
          ))}
          <Label x={end} y={row(0) - 26} anchor="middle">
            reads
          </Label>
          {INPUTS.map((q) => (
            <g key={q} {...button(q)}>
              <rect
                x={column(q) - (pitch - 2) / 2}
                y={4}
                width={pitch - 2}
                height={row(3) + 14}
                fill="transparent"
                strokeWidth={2}
                className="group-focus-visible:stroke-ink"
              />
              <Label x={column(q)} y={18} anchor="middle" muted>
                {q}
              </Label>
              {copy(q, column(q), 48)}
              {CHECKS.filter((k) => inCheck(q, k)).map((k) => (
                <g key={k}>{dot(q, column(q), row(k))}</g>
              ))}
            </g>
          ))}
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The fifteen input copies and the four parity checks of the code. A square marked Z is a faulty copy, and a check reads 1 when an odd number of the copies it has dots on are faulty. Simplified: every fault is taken to act as one phase error on its copy, and the gates that carry out the checks are not drawn."
    >
      <p className="mb-2 font-sans text-t2">Faulty copies (or select any copy in the drawing)</p>
      <Segmented
        label="Which copies are faulty"
        className="mb-5 max-w-xl grid-cols-2 sm:grid-cols-4"
        options={PRESETS.map(({ value, label }) => ({ value, label }))}
        value={chosen?.value ?? ""}
        onChange={(value) => setFaulty(PRESETS.find((p) => p.value === value)!.faulty)}
      />
      <FigureCanvas
        shrink
        role="group"
        label={`Fifteen input copies read by four parity checks. ${faulty.length === 0 ? "No copy is faulty." : `Faulty: ${[...faulty].sort((a, b) => a - b).join(", ")}.`} ${verdict}`}
        widths={[350, WIDE]}
        draw={draw}
      />
      <p aria-live="polite" aria-atomic="true" className="mt-4 min-h-14">
        {verdict}
      </p>
    </Figure>
  );
}
