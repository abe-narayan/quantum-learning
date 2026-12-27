import type { ReactNode } from "react";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

export const STRIP_HEIGHT = 34;

/**
 * The whole of the chance as one bar: the share of outcome 0 on the left, of
 * outcome 1 on the right. The words above start at `y - 10`. With `p0` of null
 * only the words are drawn, because an empty box reads as a text field.
 */
export function ProbabilityStrip({
  x,
  y,
  width,
  p0,
  title,
}: {
  x: number;
  y: number;
  width: number;
  p0: number | null;
  title: ReactNode;
}) {
  const zeros = p0 === null ? 0 : Math.round(p0 * 100);
  return (
    <g>
      <Label x={x + width / 2} y={y - 10} anchor="middle" muted>
        {title}
      </Label>
      {p0 !== null && (
        <>
          <Label x={x} y={y - 10} color={COLOR.zero}>
            0: {zeros}%
          </Label>
          <Label x={x + width} y={y - 10} anchor="end" color={COLOR.one}>
            1: {100 - zeros}%
          </Label>
          <rect x={x} y={y} width={width * p0} height={STRIP_HEIGHT} fill={COLOR.zero} />
          <rect x={x + width * p0} y={y} width={width * (1 - p0)} height={STRIP_HEIGHT} fill={COLOR.one} />
          <rect x={x} y={y} width={width} height={STRIP_HEIGHT} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        </>
      )}
    </g>
  );
}
