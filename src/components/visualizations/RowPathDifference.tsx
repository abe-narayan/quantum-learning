import { Figure } from "@/components/figure/Figure";
import { Arrow, ArrowHead, Label, Leader, Tex, type Point } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/*
 * Davisson and Germer: the beam meets two neighboring rows of surface atoms
 * head-on, and the wave leaves at the angle of the 54 V peak.
 */
const SPACING_NM = 0.215;
const PEAK_DEG = 50;
const THETA = (PEAK_DEG * Math.PI) / 180;
const EXTRA_NM = (SPACING_NM * Math.sin(THETA)).toFixed(3);

/** Direction of the outgoing wave, in screen coordinates. */
const OUT: Point = [Math.sin(THETA), -Math.cos(THETA)];

const px = (value: number) => Math.round(value * 100) / 100;

function Drawing({
  width,
  left,
  spacing,
  beam,
  out,
  arc,
  className,
}: {
  width: number;
  /** x of the left row. */
  left: number;
  /** Pixels between the rows. */
  spacing: number;
  /** Length drawn of the incoming beam. */
  beam: number;
  /** Length drawn of each outgoing ray after the dashed line. */
  out: number;
  /** Radius of the angle marks. */
  arc: number;
  className: string;
}) {
  const y = beam + 8;
  const height = y + 78;
  const right = left + spacing;
  const along = (from: Point, length: number): Point => [
    px(from[0] + OUT[0] * length),
    px(from[1] + OUT[1] * length),
  ];
  const a: Point = [left, y];
  const b: Point = [right, y];
  const extra = spacing * Math.sin(THETA);
  /* Where the line from the right row meets the left ray at a right angle. */
  const foot = along(a, extra);
  const middle = along(a, extra / 2);
  const tipA = along(a, extra + out);
  const tipB = along(b, out);
  /* A point at `radius` from the right row, `degrees` above the surface. */
  const polar = (radius: number, degrees: number): Point => [
    px(right + radius * Math.cos((degrees * Math.PI) / 180)),
    px(y - radius * Math.sin((degrees * Math.PI) / 180)),
  ];
  const inner = polar(arc + 13, 180 - PEAK_DEG / 2);
  const corner = 9;
  const back = along(foot, -corner);
  const toB: Point = [Math.cos(THETA) * corner, Math.sin(THETA) * corner];
  const narrow = width < 400;

  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`An electron beam comes straight down onto two neighboring rows of atoms, d = ${SPACING_NM} nm apart. From each row a wave leaves for the detector at the angle θ = ${PEAK_DEG}° from the beam. A dashed line from the right row meets the left ray at a right angle. It makes a right triangle with longest side d and the angle θ at the right row. The side opposite θ is the extra distance from the left row, d sin θ = ${EXTRA_NM} nm.`}
      fill={COLOR.ink}
      style={{ maxWidth: "100%", height: "auto" }}
    >
      {[a, b].map(([x]) => (
        <g key={x}>
          <line x1={x} y1={8} x2={x} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <ArrowHead from={[x, 8]} tip={[x, 46]} />
        </g>
      ))}
      <Label x={left + spacing / 2} y={24} anchor="middle">
        {narrow ? "electron" : "electron beam"}
      </Label>
      {narrow && (
        <Label x={left + spacing / 2} y={42} anchor="middle">
          beam
        </Label>
      )}

      <Arrow from={a} to={tipA} width={STROKE.line} />
      <Arrow from={b} to={tipB} width={STROKE.line} />
      {narrow ? (
        <>
          <Label x={width} y={tipA[1] - 28} anchor="end">
            to the
          </Label>
          <Label x={width} y={tipA[1] - 10} anchor="end">
            detector
          </Label>
        </>
      ) : (
        <Label x={px((tipA[0] + tipB[0]) / 2 + 12)} y={px((tipA[1] + tipB[1]) / 2)}>
          to the detector
        </Label>
      )}

      {/* The right triangle. */}
      <line x1={left} y1={y} x2={right} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <line x1={right} y1={y} x2={foot[0]} y2={foot[1]} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
      <path
        d={`M${back}l${px(toB[0])} ${px(toB[1])}L${px(foot[0] + toB[0])} ${px(foot[1] + toB[1])}`}
        fill="none"
        stroke={COLOR.ink}
        strokeWidth={STROKE.line}
      />
      <line x1={left} y1={y} x2={foot[0]} y2={foot[1]} stroke={COLOR.ink} strokeWidth={STROKE.curve} />

      {/* The same angle twice: beam to outgoing ray, and in the triangle. */}
      {[90 - PEAK_DEG, 180 - PEAK_DEG].map((start) => (
        <path
          key={start}
          d={`M${polar(arc, start)}A${arc} ${arc} 0 0 0 ${polar(arc, start + PEAK_DEG)}`}
          fill="none"
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
        />
      ))}
      <Tex x={right + 9} y={y - 66}>{`θ = ${PEAK_DEG}°`}</Tex>
      <Tex x={inner[0]} y={inner[1] + 6} anchor="middle">
        θ
      </Tex>

      {[a, b].map(([x]) => (
        <circle key={x} cx={x} cy={y} r={7} fill={COLOR.fill2} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      ))}

      <Leader points={[[left - 10, middle[1]], middle]} />
      <Label x={left - 16} y={middle[1] - 14} anchor="end">
        {narrow ? "extra" : "extra distance"}
      </Label>
      <Tex x={left - 16} y={middle[1] + 6} anchor="end">
        d sin θ
      </Tex>
      <Label x={left - 16} y={middle[1] + 26} anchor="end">
        {`= ${EXTRA_NM} nm`}
      </Label>

      <Arrow from={[left, y + 22]} to={[right, y + 22]} width={STROKE.line} both />
      <Label x={left + spacing / 2} y={y + 44} anchor="middle">
        <tspan fontStyle="italic">d</tspan>
        {` = ${SPACING_NM} nm`}
      </Label>
      <Label x={left + spacing / 2} y={y + 68} anchor="middle">
        two rows of atoms, seen end on
      </Label>
    </svg>
  );
}

export function RowPathDifference() {
  return (
    <Figure
      className="not-prose @container"
      caption={`The ${PEAK_DEG}° peak, with distances and angles to scale and the atoms as dots. Past the dashed line both waves have equally far to go. The two angles θ are equal: one is the other turned by 90°.`}
    >
      <Drawing width={288} left={95} spacing={104} beam={186} out={98} arc={28} className="mx-auto block @min-[40rem]:hidden" />
      <Drawing width={560} left={160} spacing={200} beam={220} out={130} arc={42} className="mx-auto hidden @min-[40rem]:block" />
    </Figure>
  );
}
