import { Figure } from "@/components/figure/Figure";
import { COLOR } from "@/components/figure/spec";
import { mulberry32 } from "@/lib/random";
import { orbitalById, radialR, realHarmonic } from "@/components/simulators/hydrogen-orbital-explorer/hydrogen";

/** Half the width of each square, in Bohr radii: the same for all three. */
const HALF = 11;
const VIEW = 220;
const DOTS = 900;
const BAR = 5;
const PANELS = [
  { id: "1s", name: <>1s</> },
  { id: "2s", name: <>2s</> },
  {
    id: "2pz",
    name: (
      <>
        2p<sub>0</sub>
      </>
    ),
  },
];

/** A path of round dots: |psi|^2 sampled on the plane y = 0, z up and x right. */
function slice(id: string): string {
  const { n, l, kind } = orbitalById(id);
  const reach = HALF * Math.SQRT2;
  // Drawn in polar coordinates, so the weight carries the area factor r.
  const weight = (r: number, angle: number) => r * (radialR(n, l, r) * realHarmonic(kind, Math.cos(angle), 0, Math.sin(angle))) ** 2;
  let max = 0;
  for (let i = 1; i <= 1000; i++) max = Math.max(max, weight((reach * i) / 1000, Math.PI / 2));

  const random = mulberry32(n * 10 + l + 1);
  let d = "";
  for (let drawn = 0; drawn < DOTS; ) {
    const r = random() * reach;
    const angle = random() * 2 * Math.PI;
    if (random() * max * 1.01 > weight(r, angle)) continue;
    const x = r * Math.cos(angle);
    const z = r * Math.sin(angle);
    if (Math.abs(x) > HALF || Math.abs(z) > HALF) continue;
    d += `M${((x / HALF + 1) * (VIEW / 2)).toFixed(1)} ${((1 - z / HALF) * (VIEW / 2)).toFixed(1)}h0`;
    drawn++;
  }
  return d;
}

/**
 * Where the electron is found in 1s, 2s and 2p with m = 0, as dots on a flat
 * slice through the nucleus. A density has no sign, so every dot is a disc.
 */
export function OrbitalDensityCloud({ ariaLabel }: { ariaLabel: string }) {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          A dot is one possible position of the electron, drawn from |<i>ψ</i>|<sup>2</sup> on a flat slice through the
          nucleus, with <i>z</i> up. All three are at the same scale. The gap in 2s is its node at{" "}
          <span className="whitespace-nowrap">
            <i>r</i> = 2 <i>a</i>
            <sub>0</sub>
          </span>
          , and the empty band across 2p<sub>0</sub> is its nodal plane.
        </>
      }
    >
      <div role="img" aria-label={ariaLabel} className="@container">
        <div className="grid max-w-[46rem] grid-cols-2 gap-x-4 gap-y-6 @min-[34rem]:grid-cols-3 @min-[34rem]:gap-x-8">
          {PANELS.map(({ id, name }) => (
            <div key={id} className="w-full max-w-55 font-serif text-t2">
              <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className="block w-full">
                <path d={slice(id)} stroke={COLOR.ink} strokeWidth={2.9} strokeLinecap="round" />
              </svg>
              <div className="mt-1 text-center">{name}</div>
              <div className="mt-1 flex items-center justify-center gap-2 font-sans text-t1">
                {/* The bar is as long on screen as 5 Bohr radii in the drawing above it. */}
                <span className="h-2.5 border-x border-b-2 border-ink" style={{ width: `${(100 * BAR) / (2 * HALF)}%` }} />
                <span className="whitespace-nowrap">{BAR} a₀</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Figure>
  );
}
