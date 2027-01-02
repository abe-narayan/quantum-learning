import { Figure } from "@/components/figure/Figure";
import { Arrow, Label, Leader, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* A Gaussian beam: radius w(z) = w0 √(1 + (z/zR)²), and intensity
   I/I(focus) = (w0/w)² exp(−2r²/w²). The drawing is not to scale. */
type Geometry = {
  width: number;
  /** Beam radius at the focus. */
  waist: number;
  /** How far the atom sits from the focus, across the beam. */
  offset: number;
};

const WIDE: Geometry = { width: 640, waist: 52, offset: 40 };
const NARROW: Geometry = { width: 300, waist: 44, offset: 34 };

/* The beam radius at either end of the drawing, in units of the waist. */
const END = 2;
/* Each level adds one layer of shading where the light is at least this strong. */
const LEVELS = [0.3, 0.5, 0.7, 0.9];
const ATOM = 8;
const STEPS = 120;

const px = (value: number) => Math.round(value * 100) / 100;

function Drawing({ width, waist, offset, className }: Geometry & { className: string }) {
  const cx = width / 2;
  const half = cx - 2;
  const rayleigh = half / Math.sqrt(END ** 2 - 1);
  const radius = (z: number) => waist * Math.sqrt(1 + (z / rayleigh) ** 2);
  const cy = 36 + END * waist;
  const height = cy + END * waist + 36;

  /* The upper and lower edge of a shape symmetric about the beam's axis. */
  const edges = (reach: number, r: (z: number) => number) =>
    [-1, 1].map((side) =>
      Array.from({ length: STEPS + 1 }, (_, i): Point => {
        // Closer together toward the ends, where a contour turns sharply.
        const z = -reach * Math.cos((Math.PI * i) / STEPS);
        return [px(cx + z), px(cy + side * r(z))];
      }),
    );
  const closed = ([top, bottom]: Point[][]) => `M${top.join("L")}L${bottom.toReversed().join("L")}Z`;

  /* Where I equals `level`: r² = (w²/2) ln((w0/w)² / level). */
  const contour = (level: number) =>
    edges(Math.min(half, rayleigh * Math.sqrt(1 / level - 1)), (z) => {
      const w = radius(z);
      return w * Math.sqrt(Math.max(0, Math.log((waist / w) ** 2 / level) / 2));
    });
  const beam = edges(half, radius);

  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="A laser beam tuned below resonance narrows to a focus, where it is brightest, and widens again. An atom sits a little to one side of the focus, and an arrow shows the light pulling it toward the focus."
      fill={COLOR.ink}
      style={{ maxWidth: "100%", height: "auto" }}
    >
      <Label x={cx} y={18} anchor="middle">
        laser beam, tuned below resonance
      </Label>
      {LEVELS.map((level) => (
        <path key={level} d={closed(contour(level))} fill={COLOR.fill} />
      ))}
      {beam.map((edge, i) => (
        <polyline key={i} points={edge.join(" ")} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      ))}
      {/* On the focal plane the intensity gradient points straight at the axis. */}
      <circle cx={cx} cy={cy - offset} r={ATOM} />
      <Arrow from={[cx, cy - offset + ATOM]} to={[cx, cy - 7]} />
      <path d={`M${cx - 5} ${cy}h10M${cx} ${cy - 5}v10`} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <Label x={cx + ATOM + 8} y={cy - offset + 5}>
        atom
      </Label>
      <Leader
        points={[
          [cx + 4, cy + 5],
          [cx + 36, height - 24],
        ]}
      />
      <Label x={cx + 48} y={height - 6} anchor="middle">
        focus: brightest
      </Label>
    </svg>
  );
}

/** A red-detuned optical tweezer: the atom is pulled to the brightest point. */
export function TweezerFocus() {
  return (
    <Figure
      className="not-prose"
      caption="Light tuned below an atom's resonance pulls the atom toward where the light is strongest, the focus of the beam. The shading marks how strong the light is. The atom is drawn far too large."
    >
      <div className="@container">
        <Drawing {...NARROW} className="mx-auto block @min-[40rem]:hidden" />
        <Drawing {...WIDE} className="hidden @min-[40rem]:block" />
      </div>
    </Figure>
  );
}
