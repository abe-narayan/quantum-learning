import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Label, Leader, Tex } from "@/components/figure/marks";
import { COLOR, DOT_RADIUS, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { Complex } from "@/lib/quantum/complex";

/*
 * Two slits treated as point sources of equal strength. Each sends the field
 * A e^{ikr} to the screen, slit 2 with an extra phase φ, and the intensity is
 * |ψ₁ + ψ₂|². At the centre r₁ = r₂, so it is exactly 4A² cos²(φ/2). Without
 * interference it would be |ψ₁|² + |ψ₂|² = 2A² everywhere. One length unit of
 * the model is one pixel up the screen.
 */
const AMPLITUDE = 1;
export const MAX_INTENSITY = 4 * AMPLITUDE * AMPLITUDE;
export const CLASSICAL_SUM = 2 * AMPLITUDE * AMPLITUDE;

const WAVELENGTH = 8;
const K = (2 * Math.PI) / WAVELENGTH;
const SEPARATION = 70;
const HALF_SCREEN = 120;
/* The path lengths use this distance. The drawing puts the screen much closer. */
const DISTANCE = 430;

const CY = 176;
const HEIGHT = CY + 174;
const SAMPLES = 241;

/** Intensity at `y` below the middle of the screen, in units of A². */
export function intensityAtScreenOffset(y: number, phase: number): number {
  const r1 = Math.hypot(DISTANCE, y + SEPARATION / 2);
  const r2 = Math.hypot(DISTANCE, y - SEPARATION / 2);
  return Complex.fromPolar(AMPLITUDE, K * r1)
    .add(Complex.fromPolar(AMPLITUDE, K * r2 + phase))
    .magnitudeSquared();
}

export function centerIntensity(phase: number): number {
  return intensityAtScreenOffset(0, phase);
}

/* Fixed random numbers (mulberry32), so each hit keeps its place in the queue
   and the pattern moves smoothly as φ changes. */
function uniforms(seed: number, count: number) {
  let a = seed;
  return Array.from({ length: count }, () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  });
}
const HIT_HEIGHTS = uniforms(1, 700);
const HIT_SPREAD = uniforms(2, 700);

/* One hit per random number, drawn from |ψ₁ + ψ₂|² by inverting its running sum. */
function hitsAt(intensity: number[], count: number) {
  const running = [0];
  for (let i = 1; i < intensity.length; i++) running.push(running[i - 1] + (intensity[i - 1] + intensity[i]) / 2);
  const total = running[running.length - 1];
  return HIT_HEIGHTS.slice(0, count).map((u) => {
    const target = u * total;
    let i = 1;
    while (running[i] < target) i++;
    const share = (target - running[i - 1]) / (running[i] - running[i - 1] || 1);
    return ((i - 1 + share) / (intensity.length - 1)) * 2 * HALF_SCREEN - HALF_SCREEN;
  });
}

function draw(phase: number, { width, narrow }: Frame) {
  // The apparatus takes a share of the width, so a tablet keeps room for the plot.
  const barrier = narrow ? 40 : Math.round(width * 0.13);
  // On a phone "center" has to fit between the wavefronts and the screen.
  const screen = narrow ? 120 : Math.round(width * 0.47);
  const hitsLeft = screen + 10;
  const hitsWidth = narrow ? 40 : 84;
  const left = hitsLeft + hitsWidth + (narrow ? 10 : 26);
  const right = width - 10;
  const x = (intensity: number) => left + (intensity / MAX_INTENSITY) * (right - left);
  const top = CY - HALF_SCREEN;
  const bottom = CY + HALF_SCREEN;
  const slits = [CY - SEPARATION / 2, CY + SEPARATION / 2];

  const ys = Array.from({ length: SAMPLES }, (_, i) => -HALF_SCREEN + (i / (SAMPLES - 1)) * 2 * HALF_SCREEN);
  const intensity = ys.map((y) => intensityAtScreenOffset(y, phase));
  const curve = intensity.map((value, i) => `${i ? "L" : "M"}${x(value).toFixed(2)} ${(CY + ys[i]).toFixed(2)}`).join("");
  const center = centerIntensity(phase);
  const band = narrow ? 8 : 12;
  // The topmost crest, where the curve's name points.
  const crest = intensity.findIndex((v, i) => i > 0 && v >= intensity[i - 1] && v >= intensity[i + 1]);
  // Under this much room past the band, the two names need a line each.
  const nameY = top - (right - x(CLASSICAL_SUM) < 140 ? 36 : 12);

  // Crests of each wave: kr + φ = 2πm, so slit 2's are smaller by φ/2π of a wavelength.
  const crests = (cy: number, shift: number) =>
    Array.from({ length: narrow ? 4 : 11 }, (_, m) => (m + 1 - shift / (2 * Math.PI)) * WAVELENGTH).map((r) => (
      <path key={r} d={`M${barrier} ${cy - r}A${r} ${r} 0 0 1 ${barrier} ${cy + r}`} />
    ));

  return {
    height: HEIGHT,
    content: (
      <>
        {/* The incoming plane wave and the two circular waves it starts. */}
        <g stroke={COLOR.ink} strokeWidth={STROKE.line} fill="none" opacity={0.45}>
          {Array.from({ length: narrow ? 2 : 8 }, (_, i) => barrier - WAVELENGTH * (i + 1)).map((at) => (
            <line key={at} x1={at} y1={CY - 80} x2={at} y2={CY + 80} />
          ))}
          {crests(slits[0], 0)}
          {crests(slits[1], phase % (2 * Math.PI))}
        </g>

        {[
          [top - 10, slits[0] - 4],
          [slits[0] + 4, slits[1] - 4],
          [slits[1] + 4, bottom + 10],
        ].map(([from, to]) => (
          <ApparatusRect key={from} x={barrier - 4} y={from} width={8} height={to - from} />
        ))}
        {slits.map((y, i) => (
          <Tex key={y} x={barrier - 8} y={y + (i ? 22 : -10)} anchor="end" halo="panel">
            {`S_${i + 1}`}
          </Tex>
        ))}
        <Tex x={barrier - 8} y={slits[1] + 44} anchor="end" halo="panel">
          +φ
        </Tex>
        <ApparatusRect x={screen - 4} y={top} width={8} height={2 * HALF_SCREEN} />
        <Label x={screen} y={bottom + 24} anchor="middle">
          screen
        </Label>

        {hitsAt(intensity, narrow ? 350 : 700).map((y, i) => (
          <circle
            key={i}
            cx={(hitsLeft + HIT_SPREAD[i] * hitsWidth).toFixed(1)}
            cy={(CY + y).toFixed(1)}
            r={narrow ? DOT_RADIUS.narrow : DOT_RADIUS.wide}
          />
        ))}
        <Label x={hitsLeft + hitsWidth / 2} y={top - 12} anchor="middle">
          hits
        </Label>

        {/* What particles would give: the two single-slit intensities added. */}
        <rect
          x={x(CLASSICAL_SUM) - band / 2}
          y={top}
          width={band}
          height={2 * HALF_SCREEN}
          fill={COLOR.classical}
          stroke={COLOR.edge}
          strokeWidth={STROKE.outline}
        />
        <path d={curve} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
        {/* Stops short of the leader at the right on the narrowest phones. */}
        <Tex x={Math.min(x(CLASSICAL_SUM), right - 52)} y={top - 12} anchor="middle">
          {"|ψ_1|^2 + |ψ_2|^2"}
        </Tex>
        {crest > 0 && (
          <Leader
            points={[
              [right, nameY + 8],
              [right, CY + ys[crest] - 2],
            ]}
          />
        )}
        <Tex x={right} y={nameY} anchor="end">
          {"|ψ_1 + ψ_2|^2"}
        </Tex>

        {/* The centre, where the two paths are equally long. */}
        <line x1={hitsLeft} y1={CY} x2={right} y2={CY} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.5} />
        <Label x={screen - 9} y={CY + 5.5} anchor="end" halo="panel">
          center
        </Label>
        <circle cx={x(center)} cy={CY} r={3.5} />

        <line x1={left} y1={bottom + 6} x2={right} y2={bottom + 6} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {(narrow ? [0, 2, 4] : [0, 1, 2, 3, 4]).map((t) => (
          <g key={t}>
            <line x1={x(t)} y1={bottom + 6} x2={x(t)} y2={bottom + 6 + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Label x={x(t)} y={bottom + 30} anchor="middle" muted>
              {t}
            </Label>
          </g>
        ))}
        <Label x={(left + right) / 2} y={bottom + 50} anchor="middle" muted>
          intensity, in A²
        </Label>
      </>
    ),
  };
}

export function WaveInterferenceCanvas({ phase }: { phase: number }) {
  const center = centerIntensity(phase);
  const label =
    `Two slits, S1 and S2, send waves to a screen, the wave from S2 with an extra phase of ${Math.round((phase * 180) / Math.PI)} degrees. ` +
    `The curve of the combined intensity has bright and dark fringes and reads ${center.toFixed(2)} A squared at the centre, out of at most ${MAX_INTENSITY}. ` +
    `Dots are single hits drawn from that curve. A flat band marks the classical sum, ${CLASSICAL_SUM} A squared everywhere.`;
  return <FigureCanvas label={label} draw={(frame) => draw(phase, frame)} />;
}
