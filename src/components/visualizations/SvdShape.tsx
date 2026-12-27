import { Figure } from "@/components/figure/Figure";
import { Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const CELL = 34;
const SIZE = 3 * CELL;
/** Room for "A =" before the first matrix, and the space between matrices. */
const LEAD = 36;
const GAP = 5;
const TOP = 2;
const WIDTH = LEAD + 3 * SIZE + 2 * GAP + 2;
const HEIGHT = TOP + SIZE + 28;
const LEFT = [0, 1, 2].map((k) => LEAD + k * (SIZE + GAP));
const [U, S, V] = LEFT;
const INDICES = [0, 1, 2];

/** A = UΣV† as three square matrices: columns of U, the diagonal of Σ, rows of V†. */
export function SvdShape() {
  return (
    <Figure
      className="not-prose"
      caption="The singular value decomposition A = UΣV†, drawn for a 3 × 3 matrix. QSVT with an odd polynomial P keeps U and V† and replaces each σᵢ on the shaded diagonal by P(σᵢ)."
    >
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="The matrix A written as a product of three square matrices. The columns of U are the left singular vectors u1, u2 and u3. Sigma is diagonal, with the singular values sigma 1, sigma 2 and sigma 3 and zeros elsewhere. The rows of V dagger are the bras of the right singular vectors v1, v2 and v3."
        fill={COLOR.ink}
        style={{ maxWidth: "100%", height: "auto" }}
      >
        <Tex x={0} y={TOP + SIZE / 2 + 6}>
          A =
        </Tex>
        {INDICES.map((i) => (
          <g key={i}>
            <rect x={U + i * CELL} y={TOP} width={CELL} height={SIZE} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Tex x={U + (i + 0.5) * CELL} y={TOP + SIZE / 2 + 6} anchor="middle">
              {`|u_${i + 1}⟩`}
            </Tex>
            {INDICES.map((j) => (
              <g key={j}>
                <rect
                  x={S + j * CELL}
                  y={TOP + i * CELL}
                  width={CELL}
                  height={CELL}
                  fill={i === j ? COLOR.fill : "none"}
                  stroke={COLOR.ink}
                  strokeWidth={STROKE.line}
                />
                <Tex
                  x={S + (j + 0.5) * CELL}
                  y={TOP + (i + 0.5) * CELL + 6}
                  anchor="middle"
                  color={i === j ? COLOR.ink : COLOR.ink2}
                >
                  {i === j ? `σ_${i + 1}` : "0"}
                </Tex>
              </g>
            ))}
            <rect x={V} y={TOP + i * CELL} width={SIZE} height={CELL} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Tex x={V + SIZE / 2} y={TOP + (i + 0.5) * CELL + 6} anchor="middle">
              {`⟨v_${i + 1}|`}
            </Tex>
          </g>
        ))}
        {LEFT.map((x) => (
          <rect key={x} x={x} y={TOP} width={SIZE} height={SIZE} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        ))}
        {["U", "Σ", "V^†"].map((name, k) => (
          <Tex key={name} x={LEFT[k] + SIZE / 2} y={TOP + SIZE + 22} anchor="middle">
            {name}
          </Tex>
        ))}
      </svg>
    </Figure>
  );
}
