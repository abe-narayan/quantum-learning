"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, ApparatusRect, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const THETA = (38 * Math.PI) / 180;
const HALF_APERTURE = (7 * Math.PI) / 180;

const ARIA =
  "A plane wave, drawn as evenly spaced vertical wavefronts, travels to the right into a small round potential at the center. Circular wavefronts of the scattered wave spread out from the potential. A detector at angle theta from the beam direction collects the scattered wave that falls inside a small solid angle d Omega.";

function draw({ width, narrow }: Frame) {
  const height = narrow ? 370 : 400;
  const cx = width * 0.42;
  // The largest wavefront reaches 120 below the center, clear of the words under it.
  const cy = height - (narrow ? 195 : 190);
  const far = narrow ? Math.min(150, width - cx - 46) : 205;
  const polar = (r: number, a: number): Point => [
    Math.round((cx + r * Math.cos(a)) * 100) / 100,
    Math.round((cy - r * Math.sin(a)) * 100) / 100,
  ];
  // Full circles would cross the incoming fronts, so the backward part is left out.
  const arc = (r: number) => {
    const from = polar(r, (140 * Math.PI) / 180);
    const to = polar(r, (-140 * Math.PI) / 180);
    return `M${from[0]} ${from[1]}A${r} ${r} 0 1 1 ${to[0]} ${to[1]}`;
  };
  // The first front leaves room for the name of the potential inside it.
  const radii = [48, 72, 96, 120].filter((r) => r < far - 14);
  // As far apart as the circles: elastic scattering keeps the wavelength.
  const fronts = Array.from({ length: 7 }, (_, i) => cx - 36 - i * 24).filter((x) => x > 8);
  const half = narrow ? 62 : 78;
  const detector = polar(far, THETA);
  const edgeA = polar(far - 5, THETA + HALF_APERTURE);
  const edgeB = polar(far - 5, THETA - HALF_APERTURE);
  const deg = (THETA * 180) / Math.PI;

  return {
    height,
    content: (
      <>
        {fronts.map((x) => (
          <line key={x} x1={x} y1={cy - half} x2={x} y2={cy + half} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        ))}
        {radii.map((r) => (
          <path key={r} d={arc(r)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        ))}
        <line x1={cx} y1={cy} x2={cx + far + 8} y2={cy} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        <Tex x={cx + far + 12} y={cy + 6}>
          z
        </Tex>
        <path
          d={`M${cx} ${cy}L${edgeA[0]} ${edgeA[1]}M${cx} ${cy}L${edgeB[0]} ${edgeB[1]}`}
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
          fill="none"
        />
        <path
          d={`M${polar(30, 0).join(" ")}A30 30 0 0 0 ${polar(30, THETA).join(" ")}`}
          fill="none"
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
        />
        <Tex x={polar(39, THETA / 2)[0]} y={polar(39, THETA / 2)[1] + 6} anchor="middle" halo="ground">
          θ
        </Tex>
        <g transform={`rotate(${-deg} ${detector[0]} ${detector[1]})`}>
          <ApparatusRect x={detector[0] - 5} y={detector[1] - 20} width={14} height={40} />
        </g>
        <Label x={detector[0] + 6} y={detector[1] - 30} anchor="middle" halo="ground">
          detector
        </Label>
        <Tex x={polar(far - 38, THETA)[0]} y={polar(far - 38, THETA)[1] - 4} anchor="middle" halo="ground">
          dΩ
        </Tex>
        <circle cx={cx} cy={cy} r={13} fill={COLOR.apparatus} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
        <Tex x={cx} y={cy + 34} anchor="middle" halo="ground">
          V(r)
        </Tex>
        <Arrow from={[Math.max(8, cx - 150), cy - half - 16]} to={[cx - 42, cy - half - 16]} />
        <Label x={Math.max(8, cx - 150)} y={cy - half - 44}>
          plane wave
        </Label>
        <Tex x={Math.max(8, cx - 150)} y={cy - half - 24}>
          {"e^{ikz}"}
        </Tex>
        {/* Beside the outer wavefronts where there is room, under them on a phone. */}
        <Label x={narrow ? width - 6 : cx + 128} y={narrow ? height - 36 : cy + 76} anchor={narrow ? "end" : "start"} halo="ground">
          scattered spherical wave
        </Label>
        <Tex x={narrow ? width - 6 : cx + 128} y={narrow ? height - 12 : cy + 100} anchor={narrow ? "end" : "start"} halo="ground">
          {"f(θ) e^{ikr}/r"}
        </Tex>
      </>
    ),
  };
}

/** The scattering problem in one plane: what f(θ) and a cross section refer to. */
export function ScatteringSetup() {
  return (
    <Figure caption="A plane wave meets a short-range potential, and part of it leaves as a spherical wave. A detector at angle θ that covers the solid angle dΩ counts particles in proportion to dσ/dΩ = |f(θ)|². Not to scale: the detector is far away compared with the range of V. The spherical wave also goes backward, which is left out here.">
      <FigureCanvas label={ARIA} draw={draw} widths={[350, 640]} />
    </Figure>
  );
}
