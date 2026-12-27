/**
 * The line patterns that tell the two checks apart without color: crossed
 * diagonals for X, level lines for Z.
 */
import { COLOR, STROKE } from "@/components/figure/spec";

export function CheckPatterns({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}-X`} width={14} height={14} patternUnits="userSpaceOnUse">
        <path d="M0 0L14 14M14 0L0 14" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.3} />
      </pattern>
      <pattern id={`${id}-Z`} width={9} height={9} patternUnits="userSpaceOnUse">
        <path d="M0 4.5H9" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.55} />
      </pattern>
    </defs>
  );
}

export const checkFill = (id: string, type: "X" | "Z") => `url(#${id}-${type})`;
