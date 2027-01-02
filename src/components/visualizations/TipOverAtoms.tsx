import { Figure } from "@/components/figure/Figure";
import { Arrow, Label, type Point } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/*
 * An STM tip over one row of surface atoms. Gaps in nm; the current goes as
 * exp(−2κa) with κ = √(2m(V₀−E))/ħ for the lesson's V₀ − E = 4 eV.
 */
const BARRIER_EV = 4;
const KAPPA_PER_NM =
  Math.sqrt(2 * 9.1093837e-31 * BARRIER_EV * 1.60217663e-19) / 1.054571817e-34 / 1e9;
const NEAR = 0.4;
const FAR = 0.5;
const RATIO = Math.exp(2 * KAPPA_PER_NM * (FAR - NEAR)).toFixed(1);

/** Pixels per nanometre, the same for the gaps and the height step. */
const NM = 200;
/** Atom radius in pixels: about 0.13 nm. */
const R = 26;
const STEP = (FAR - NEAR) * NM;

/* Tip atoms, measured from the centre of the lowest one: a close-packed patch
   turned so that the next atom along sits one height step higher. */
const TURN = Math.asin(STEP / (2 * R));
const A1: Point = [2 * R * Math.cos(TURN), -2 * R * Math.sin(TURN)];
const A2: Point = [2 * R * Math.cos(TURN + Math.PI / 3), -2 * R * Math.sin(TURN + Math.PI / 3)];
const TIP: readonly Point[] = [
  [0, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
  [2, 0],
  [-2, 2],
  [-1, 2],
  [0, 2],
].map(([i, j]) => [i * A1[0] + j * A2[0], i * A1[1] + j * A2[1]] as const);

const px = (value: number) => Math.round(value * 100) / 100;

function Drawing({ width, cx, className }: { width: number; cx: number; className: string }) {
  /* Centre of the lowest tip atom, and the line over the surface atoms. */
  const cy = 166;
  const surface = cy + R + NEAR * NM;
  const height = surface + 2 * R + 30;
  /* The outermost atom of each face of the tip. */
  const right = TIP[5];
  const left = TIP[6];
  const atoms = Math.floor((width - 4) / (2 * R));
  const first = (width - atoms * 2 * R) / 2 + R;
  const next: Point = [cx + A1[0], cy + A1[1]];
  const gaps = [
    { x: cx, y: cy + R, a: NEAR, current: RATIO, side: -1 },
    { x: next[0], y: next[1] + R, a: FAR, current: "1", side: 1 },
  ];

  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`A blunt metal tip made of round atoms above a row of surface atoms. The lowest tip atom is ${NEAR} nm above the surface and its current is ${RATIO}. The tip atom beside it is ${(FAR - NEAR).toFixed(1)} nm higher, ${FAR} nm above the surface, and its current is 1.`}
      fill={COLOR.ink}
      style={{ maxWidth: "100%", height: "auto" }}
    >
      {/* The body of the tip, behind its atoms. */}
      <path
        d={`M${cx - 116} 8H${cx + 124}L${px(cx + right[0])} ${px(cy + right[1])}L${cx} ${cy}L${px(cx + left[0])} ${px(cy + left[1])}Z`}
        fill={COLOR.apparatus}
        stroke={COLOR.edge}
        strokeWidth={STROKE.outline}
      />
      <Label x={cx + 4} y={28} anchor="middle" color={COLOR.edge}>
        metal tip
      </Label>
      {TIP.map(([x, y], i) => (
        <circle
          key={i}
          cx={px(cx + x)}
          cy={px(cy + y)}
          r={R}
          fill={COLOR.apparatus}
          stroke={COLOR.edge}
          strokeWidth={STROKE.outline}
        />
      ))}

      <line x1={0} y1={surface} x2={width} y2={surface} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
      {Array.from({ length: atoms }, (_, k) => (
        <circle
          key={k}
          cx={first + k * 2 * R}
          cy={surface + R}
          r={R}
          fill={COLOR.fill}
          stroke={COLOR.ink}
          strokeWidth={STROKE.outline}
        />
      ))}
      <Label x={width / 2} y={height - 8} anchor="middle">
        surface atoms
      </Label>

      {gaps.map(({ x, y, a, current, side }) => {
        const middle = px((y + surface) / 2);
        const tx = px(x + side * 10);
        const anchor = side < 0 ? "end" : "start";
        return (
          <g key={a}>
            <Arrow from={[px(x), px(y)]} to={[px(x), surface]} width={STROKE.line} both />
            <Label x={tx} y={middle - 4} anchor={anchor} halo="ground">
              <tspan fontStyle="italic">a</tspan>
              {` = ${a} nm`}
            </Label>
            <Label x={tx} y={middle + 18} anchor={anchor} halo="ground">
              {`current ${current}`}
            </Label>
          </g>
        );
      })}
    </svg>
  );
}

export function TipOverAtoms() {
  return (
    <Figure
      className="not-prose @container"
      caption={`The atom ${(FAR - NEAR).toFixed(1)} nm nearer carries ${RATIO} times the current of its neighbor. Currents are relative, for a ${BARRIER_EV} eV barrier. Heights are to scale; atom sizes are approximate.`}
    >
      <Drawing width={272} cx={136} className="mx-auto block @min-[40rem]:hidden" />
      <Drawing width={520} cx={260} className="mx-auto hidden @min-[40rem]:block" />
    </Figure>
  );
}
