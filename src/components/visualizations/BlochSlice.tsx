/**
 * The x–z slice of the Bloch ball, and the 2×2 real density matrix of a point
 * in it, for the figures of the mixture and measurement lessons.
 */
import { Ket, Label, Tex } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/** Radius and height of a slice drawing of this width. */
export function sliceLayout(width: number) {
  const r = Math.min(132, Math.floor(width / 2 - 48));
  const cy = r + 34;
  return { cx: width / 2, cy, r, matrixTop: cy + r + 40, height: cy + r + 100 };
}

/** |0⟩ at the top, |1⟩ at the bottom, |+⟩ right, |−⟩ left. */
export function BlochSlice({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <Ket label="0" halo="ground" x={cx} y={cy - r - 10} anchor="middle" />
      <Ket label="1" halo="ground" x={cx} y={cy + r + 22} anchor="middle" />
      <Ket label="+" halo="ground" x={cx + r + 8} y={cy + 6} />
      <Ket label="−" halo="ground" x={cx - r - 8} y={cy + 6} anchor="end" />
    </g>
  );
}

/** ρ = (I + xX + zZ)/2 written out, centred under the slice. */
export function SliceMatrix({ x, z, cx, top, name = "ρ" }: { x: number; z: number; cx: number; top: number; name?: string }) {
  const entries = [(1 + z) / 2, x / 2, x / 2, (1 - z) / 2];
  const half = 74;
  const bracket = (side: -1 | 1) =>
    `M${cx + side * (half - 7)} ${top}H${cx + side * half}V${top + 52}H${cx + side * (half - 7)}`;
  return (
    <g>
      <Tex x={cx - half - 10} y={top + 32} anchor="end">
        {`${name} =`}
      </Tex>
      <path d={bracket(-1)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <path d={bracket(1)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {entries.map((value, i) => (
        <Label key={i} x={cx + (i % 2 ? 34 : -34)} y={top + 21 + 24 * Math.floor(i / 2)} anchor="middle">
          {formatValue(value, 2)}
        </Label>
      ))}
    </g>
  );
}
