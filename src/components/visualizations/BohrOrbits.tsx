/**
 * The first three orbits of Bohr's hydrogen atom, with their radii in true
 * proportion, 1 : 4 : 9. Drawn on the server.
 */
import { Figure } from "@/components/figure/Figure";
import { Label, Leader, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { bohrRadiusNm } from "@/lib/quantum/bohrModel";

/* Room right of the largest orbit for the names and radii. */
const WORDS = 92;
const px = (value: number) => Math.round(value * 100) / 100;

function draw({ width }: { width: number }) {
  const largest = Math.min(150, (width - WORDS) / 2 - 2);
  const scale = largest / bohrRadiusNm(3);
  const cx = largest + 2;
  const cy = largest + 2;
  const wordsX = 2 * largest + 20;
  /* Where each leader leaves its orbit, in degrees above the horizontal. */
  const orbits = [
    { n: 3, angle: 42, radius: "0.476 nm" },
    { n: 2, angle: 0, radius: "0.212 nm" },
    { n: 1, angle: -42, radius: "0.0529 nm" },
  ];
  return {
    height: px(2 * largest + 4),
    content: (
      <>
        {orbits.map(({ n, angle, radius }) => {
          const r = bohrRadiusNm(n) * scale;
          const a = (angle * Math.PI) / 180;
          const from = [px(cx + r * Math.cos(a)), px(cy - r * Math.sin(a))] as const;
          const wordsY = px(cy - (n - 2) * largest * 0.67);
          return (
            <g key={n}>
              <circle cx={cx} cy={cy} r={px(r)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
              <Leader points={[from, [wordsX - 6, wordsY]]} />
              <Tex x={wordsX} y={wordsY - 3}>{`n = ${n}`}</Tex>
              <Label x={wordsX} y={wordsY + 17}>
                {radius}
              </Label>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={2.5} fill={COLOR.ink} />
      </>
    ),
  };
}

export function BohrOrbits() {
  return (
    <Figure
      className="not-prose"
      caption="The first three orbits in Bohr’s model of hydrogen, with their radii to scale. The dot marks the nucleus and is drawn far too large. This is a picture of the model. In a real atom the electron does not follow these circles."
    >
      <StaticSheets
        id="bohr-orbits"
        label="Three circles around one nucleus. The orbit n = 1 has a radius of 0.0529 nanometers, n = 2 has 0.212 nanometers, four times as much, and n = 3 has 0.476 nanometers, nine times as much. The gaps between the circles grow outward."
        draw={draw}
      />
    </Figure>
  );
}
