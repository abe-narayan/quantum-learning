import { Figure } from "@/components/figure/Figure";
import { Arrow, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * Real eigenvectors of a Hermitian and of a non-Hermitian matrix, drawn with
 * their own components. Eigenvalues and angles are worked out from them.
 */
type Vector = readonly [number, number];
type Case = { title: string; said: string; matrix: readonly [Vector, Vector]; vectors: readonly [Vector, Vector] };

const CASES: readonly Case[] = [
  { title: "Hermitian", said: "Hermitian", matrix: [[2, 1], [1, 2]], vectors: [[1, 1], [1, -1]] },
  { title: "not Hermitian", said: "non-Hermitian", matrix: [[1, 1], [0, 2]], vectors: [[1, 0], [1, 1]] },
];

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1];
const eigenvalue = ([top, bottom]: Case["matrix"], v: Vector) => dot([dot(top, v), dot(bottom, v)], v) / dot(v, v);
const between = (a: Vector, b: Vector) =>
  Math.round((Math.acos(dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b))) * 180) / Math.PI);
const signed = (n: number) => String(n).replace("-", "−");
const named = (v: Vector) => `(${signed(v[0])}, ${signed(v[1])})`;
const px = (value: number) => Math.round(value * 100) / 100;

/** The length of 1 in pixels. */
const U = 110;
const PANEL = 256;
const GAP = 48;
/** The height of the origin under the top of a panel. */
const OY = 224;

function Panel({ item, x, y }: { item: Case; x: number; y: number }) {
  const { matrix, vectors, title } = item;
  const ox = 56;
  const at = ([a, b]: Vector, scale = U): Point => [px(ox + a * scale), px(OY - b * scale)];
  const degrees = between(...vectors);
  const [d1, d2] = vectors.map((v): Vector => [v[0] / Math.hypot(...v), v[1] / Math.hypot(...v)]);
  const below = vectors.some((v) => v[1] < 0);
  const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };
  const side = 15;

  const mark =
    degrees === 90 ? (
      <path
        d={`M${at(d1, side)}L${at([d1[0] + d2[0], d1[1] + d2[1]], side)}L${at(d2, side)}`}
        fill="none"
        {...axis}
      />
    ) : (
      <path d={`M${at(d1, 32)}A32 32 0 0 0 ${at(d2, 32)}`} fill="none" {...axis} />
    );
  const sum: Vector = [d1[0] + d2[0], d1[1] + d2[1]];
  const middle: Vector = [sum[0] / Math.hypot(...sum), sum[1] / Math.hypot(...sum)];
  const angleAt = at(middle, degrees === 90 ? 40 : 52);

  return (
    <g transform={`translate(${x} ${y})`}>
      <Label x={PANEL / 2} y={18} anchor="middle">
        {`${title}: ${degrees}°`}
      </Label>

      <Tex x={PANEL / 2 - 38} y={58} anchor="end">
        A =
      </Tex>
      {/* The matrix between parentheses. */}
      <path d={`M${PANEL / 2 - 22} 30Q${PANEL / 2 - 34} 53 ${PANEL / 2 - 22} 76`} fill="none" {...axis} />
      <path d={`M${PANEL / 2 + 34} 30Q${PANEL / 2 + 46} 53 ${PANEL / 2 + 34} 76`} fill="none" {...axis} />
      {matrix.map((row, i) =>
        row.map((entry, j) => (
          <Tex key={`${i}${j}`} x={PANEL / 2 - 10 + j * 32} y={47 + i * 24} anchor="middle">
            {signed(entry)}
          </Tex>
        )),
      )}

      <line x1={ox - 16} y1={OY} x2={ox + 1.5 * U} y2={OY} {...axis} opacity={0.45} />
      <line x1={ox} y1={OY - 1.15 * U} x2={ox} y2={OY + (below ? 1.15 * U : 14)} {...axis} opacity={0.45} />
      <Tex x={ox + 1.5 * U + 6} y={OY + 5}>
        x
      </Tex>
      <Tex x={ox - 8} y={OY - 1.15 * U + 8} anchor="end">
        y
      </Tex>

      {mark}
      {/* At 90° the bisector is the x axis, and a label on it reads as −90°. */}
      <Label x={angleAt[0]} y={px(angleAt[1] + (degrees === 90 ? -7 : 5.5))} anchor={degrees === 90 ? "start" : "middle"} halo="ground">
        {`${degrees}°`}
      </Label>

      {vectors.map((v) => {
        const to = at(v);
        // Above a tip that points up, below one that points down or along x.
        const dy = v[1] > 0 ? -10 : v[1] < 0 ? 24 : 28;
        return (
          <g key={named(v)}>
            <Arrow from={[ox, OY]} to={to} />
            <Label x={to[0] - 14} y={to[1] + dy} halo="ground">
              {`${named(v)}, λ = ${signed(eigenvalue(matrix, v))}`}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

const heightOf = (item: Case) => (item.vectors.some((v) => v[1] < 0) ? OY + U + 48 : OY + 42);

const SAID = CASES.map(({ said, matrix, vectors }) => {
  const rows = matrix.map((row) => row.map(signed).join(", ")).join(" and ");
  const pair = vectors.map((v) => `${named(v)} with eigenvalue ${signed(eigenvalue(matrix, v))}`).join(" and ");
  return `The ${said} matrix with rows ${rows} has eigenvectors ${pair}, at ${between(...vectors)} degrees.`;
}).join(" ");

function Drawing({ stacked, className }: { stacked: boolean; className: string }) {
  const heights = CASES.map(heightOf);
  const width = stacked ? PANEL : 2 * PANEL + GAP;
  const height = stacked ? heights[0] + heights[1] : Math.max(...heights);
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Two drawings in the real plane. ${SAID}`}
      fill={COLOR.ink}
      style={{ maxWidth: "100%", height: "auto" }}
    >
      {CASES.map((item, k) => (
        <Panel key={item.title} item={item} x={stacked ? 0 : k * (PANEL + GAP)} y={stacked ? k * heights[0] : 0} />
      ))}
    </svg>
  );
}

export function EigenvectorAngles() {
  return (
    <Figure
      className="not-prose @container"
      caption={`Eigenvectors drawn from their components. This Hermitian matrix has them at ${between(...CASES[0].vectors)}°, as the theorem requires. This non-Hermitian matrix has them at ${between(...CASES[1].vectors)}°.`}
    >
      <Drawing stacked className="mx-auto block @min-[40rem]:hidden" />
      <Drawing stacked={false} className="mx-auto hidden @min-[40rem]:block" />
    </Figure>
  );
}
