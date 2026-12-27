"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { formatTick, linearScale } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

type Level = { label: string; energy: number; highlight?: boolean };

const TOP = 86;
const FLOOR = 466;
const LOW = -0.32;

/**
 * Hydrogen's n = 3 and 4 levels on the left, what an outer electron would see
 * behind complete screening, and those of a many-electron atom on the right,
 * each level joined to what it becomes.
 */
export function ScreeningShift({ before, after, ariaLabel }: { before: Level[]; after: Level[]; ariaLabel: string }) {
  function draw({ width }: Frame) {
    const y = linearScale([LOW, 0], [FLOOR, TOP]);
    const axisX = 40;
    const column = Math.min(150, (width - axisX) * 0.3);
    const leftStart = axisX + 12;
    const leftEnd = leftStart + column;
    const rightEnd = width - 30;
    const rightStart = rightEnd - column;

    /* Levels of equal energy on the left share one line and one name. */
    const degenerate = [...new Set(before.map((l) => l.energy))].map((energy) => ({
      energy,
      name: before
        .filter((l) => l.energy === energy)
        .map((l) => l.label)
        .join(", "),
    }));

    const level = (x1: number, x2: number, energy: number, highlight?: boolean) => (
      <line
        x1={x1}
        y1={y(energy)}
        x2={x2}
        y2={y(energy)}
        stroke={COLOR.ink}
        strokeWidth={highlight ? STROKE.curve : STROKE.line}
        strokeDasharray={LEVEL_DASH}
      />
    );

    return {
      height: FLOOR + 10,
      content: (
        <>
          <Label x={0} y={16} muted>
            energy, arbitrary units
          </Label>
          <Label x={leftStart} y={44}>
            <tspan fontWeight={600}>Hydrogen</tspan>
          </Label>
          <Label x={leftStart} y={64}>
            charge +1
          </Label>
          <Label x={rightEnd + 24} y={44} anchor="end">
            <tspan fontWeight={600}>Many-electron</tspan>
          </Label>
          <Label x={rightEnd + 24} y={64} anchor="end">
            <tspan fontWeight={600}>atom</tspan>
          </Label>
          <line x1={axisX} y1={TOP} x2={axisX} y2={FLOOR} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {[-0.3, -0.2, -0.1, 0].map((t) => (
            <g key={t}>
              <line x1={axisX - TICK_LENGTH} y1={y(t)} x2={axisX} y2={y(t)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={axisX - TICK_LENGTH - 2} y={y(t) + 5.5} anchor="end" muted>
                {formatTick(t)}
              </Label>
            </g>
          ))}
          {after.map((to) => {
            const from = before.find((l) => l.label === to.label)!;
            return (
              <line
                key={to.label}
                x1={leftEnd}
                y1={y(from.energy)}
                x2={rightStart}
                y2={y(to.energy)}
                stroke={COLOR.ink}
                strokeWidth={to.highlight ? STROKE.curve : STROKE.line}
              />
            );
          })}
          {degenerate.map(({ energy, name }) => (
            <g key={name}>
              {level(leftStart, leftEnd, energy)}
              <Label x={leftStart} y={y(energy) - 8}>
                {name}
              </Label>
            </g>
          ))}
          {after.map(({ label, energy, highlight }) => (
            <g key={label}>
              {level(rightStart, rightEnd, energy, highlight)}
              <Label x={rightEnd + 6} y={y(energy) + 5.5}>
                <tspan fontWeight={highlight ? 600 : undefined}>{label}</tspan>
              </Label>
            </g>
          ))}
        </>
      ),
    };
  }

  return (
    <Figure
      className="not-prose"
      caption="On the left is hydrogen, which is what an outer electron would see if the inner electrons screened the nucleus completely. Their screening is incomplete. An electron that reaches inside them feels more than one unit of charge, so its level lies lower, 3s the most and 3d the least, and 4s ends below 3d. This is a schematic: read the order of the levels and the direction of each shift, because the energies on the right are not computed for any particular atom."
    >
      <FigureCanvas label={ariaLabel} draw={draw} widths={[350, 640]} />
    </Figure>
  );
}
