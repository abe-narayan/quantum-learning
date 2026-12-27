"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * Which entries of M may be nonzero if NM = MN for N = diag(1,1,2):
 * (NM − MN)_ij = (n_i − n_j) M_ij, so M_ij is free exactly where n_i = n_j.
 */

const N = [1, 1, 2];
const HEAD = 62;

export function CommutantPattern() {
  const draw = ({ width }: Frame) => {
    const cell = width >= 390 ? 84 : 70;
    const size = 3 * cell;
    const left = Math.max(HEAD, Math.round((width - size) / 2));
    const top = 32;
    return {
      height: top + size + 2,
      content: (
        <>
          {N.map((n, i) => (
            <g key={i}>
              <Tex x={left + (i + 0.5) * cell} y={top - 10} anchor="middle">
                {`n_${i} = ${n}`}
              </Tex>
              <Tex x={left - 10} y={top + (i + 0.5) * cell + 6} anchor="end">
                {`n_${i} = ${n}`}
              </Tex>
            </g>
          ))}
          {N.map((a, i) =>
            N.map((b, j) => {
              const free = a === b;
              const x = left + j * cell;
              const y = top + i * cell;
              return (
                <g key={`${i}${j}`}>
                  <rect x={x} y={y} width={cell} height={cell} fill={free ? COLOR.fill : "none"} stroke={COLOR.ink} strokeWidth={STROKE.line} />
                  <Tex x={x + cell / 2} y={y + cell / 2 + 6} anchor="middle">
                    {free ? `M_{${i}${j}}` : "0"}
                  </Tex>
                </g>
              );
            }),
          )}
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="Every matrix M that commutes with N = diag(1,1,2). Shaded entries may hold any number, because the two values of n there are equal and their difference is zero. In the four blank entries the values differ, so the entry must be 0."
    >
      <FigureCanvas
        label="A three by three matrix M, with rows and columns numbered 0, 1 and 2. The four entries M00, M01, M10 and M11, which form the block where both values of n equal 1, are shaded as free, and so is the corner M22. The other four entries, which join n equal to 1 with n equal to 2, are zero."
        widths={[300, 640]}
        draw={draw}
      />
    </Figure>
  );
}
