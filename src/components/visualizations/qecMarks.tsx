/**
 * The two marks of the error-correction figures: a check reading 0 or 1, and
 * an error. SVG, no hooks, pixel coordinates.
 */
import { COLOR, STROKE } from "@/components/figure/spec";

/** A parity check. A lit one is larger and red, and prints 1 (or its letter). */
export function CheckDisc({
  x,
  y,
  reads,
  letter,
  r = 13,
}: {
  x: number;
  y: number;
  reads: 0 | 1;
  /** Printed instead of the value, where the figure shows the value by size and fill. */
  letter?: string;
  r?: number;
}) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={reads ? r + 2 : r}
        fill={reads ? COLOR.one : COLOR.ground}
        stroke={reads ? COLOR.edge : COLOR.ink}
        strokeWidth={STROKE.outline}
      />
      <text x={x} y={y + 5.5} textAnchor="middle" fill={reads ? COLOR.onFill : COLOR.ink} fontWeight={reads ? 600 : undefined}>
        {letter ?? reads}
      </text>
    </g>
  );
}

/** An error: a solid ink square with its letter. */
export function ErrorSquare({ x, y, letter, size = 28 }: { x: number; y: number; letter: string; size?: number }) {
  return (
    <g>
      <rect x={x - size / 2} y={y - size / 2} width={size} height={size} fill={COLOR.ink} />
      <text x={x} y={y + 5.5} textAnchor="middle" fill={COLOR.ground} fontWeight={600}>
        {letter}
      </text>
    </g>
  );
}
