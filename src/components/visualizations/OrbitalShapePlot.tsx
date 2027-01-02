import { Figure } from "@/components/figure/Figure";
import { COLOR, STROKE } from "@/components/figure/spec";
import { sphericalHarmonic } from "@/lib/quantum/sphericalHarmonics";

const SAMPLES = 180;
const DEGREES = [0, 1, 2] as const;

/**
 * The polar curve of |Y_l^m(theta)|² about a vertical z axis, its largest
 * radius 46 units from the middle of a 100 unit square. It does not depend on
 * phi, so one half turn of theta and its mirror image are the whole section.
 */
function shape(l: 0 | 1 | 2, m: number): string {
  const values = Array.from({ length: SAMPLES + 1 }, (_, i) =>
    sphericalHarmonic({ l, m }, (i / SAMPLES) * Math.PI, 0).magnitudeSquared()
  );
  const max = Math.max(...values);
  const side = (mirror: 1 | -1) =>
    values.map((value, i) => {
      const theta = (i / SAMPLES) * Math.PI;
      const r = (46 * value) / max;
      return `${(50 + mirror * r * Math.sin(theta)).toFixed(2)} ${(50 - r * Math.cos(theta)).toFixed(2)}`;
    });
  return `M${[...side(1), ...side(-1).reverse()].join("L")}Z`;
}

/** Every angular shape up to l = 2, as a table of l against |m|. */
export function OrbitalShapePlot({ ariaLabel }: { ariaLabel: string }) {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          |<i>Y</i>
          <sub>
            <i>l</i>
          </sub>
          <sup>
            <i>m</i>
          </sup>
          |<sup>2</sup> on a plane through the <i>z</i> axis, which points up. The distance from the middle to the curve is
          the density in that direction. Every shape is scaled to the same longest reach, so compare shapes, not sizes. Spin a shape about <i>z</i> to get the
          whole surface.
        </>
      }
    >
      <div role="img" aria-label={ariaLabel} className="max-w-[36rem] font-serif text-t2">
        <table className="w-full table-fixed border-collapse text-center">
          <thead>
            <tr className="border-b border-ink">
              <td className="w-14" />
              {DEGREES.map((m) => (
                <th key={m} className="pb-1 font-normal">
                  <i>m</i> = {m === 0 ? "0" : `±${m}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DEGREES.map((l) => (
              <tr key={l} className="border-b border-rule">
                <th className="text-left font-normal whitespace-nowrap">
                  <i>l</i> = {l}
                </th>
                {DEGREES.map((m) => (
                  <td key={m} className="p-1.5">
                    {m <= l && (
                      <svg viewBox="0 0 100 100" className="mx-auto block w-full max-w-32 overflow-visible">
                        <path d={shape(l, m)} fill={COLOR.fill} />
                        <line x1={50} y1={0} x2={50} y2={100} stroke={COLOR.ink} vectorEffect="non-scaling-stroke" />
                        <path
                          d={shape(l, m)}
                          fill="none"
                          stroke={COLOR.ink}
                          strokeWidth={STROKE.curve}
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  );
}
