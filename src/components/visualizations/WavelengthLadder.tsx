/**
 * De Broglie wavelengths on a logarithmic scale, left, against the sizes of
 * things, right. Drawn on the server.
 */
import { Figure } from "@/components/figure/Figure";
import { Label } from "@/components/figure/marks";
import { linearScale } from "@/components/figure/scale";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { deBroglieNm, electronWavelengthNm, NEUTRON_MASS } from "@/lib/quantum/matterWaves";

/* All in meters. `lines` is for phones, `wide` for the text column. */
type Entry = { lines: readonly string[]; wide: readonly string[]; size: number };
const WAVES: readonly Entry[] = [
  { lines: ["green light"], wide: ["green light"], size: 550e-9 },
  {
    lines: ["electron", "neutron"],
    wide: ["electron after 54 V", "neutron at 2200 m/s"],
    size: Math.sqrt(electronWavelengthNm(54) * deBroglieNm(NEUTRON_MASS, 2200)) * 1e-9,
  },
  { lines: ["baseball", "at 40 m/s"], wide: ["baseball at 40 m/s"], size: deBroglieNm(0.145, 40) * 1e-9 },
];
const THINGS: readonly Entry[] = [
  { lines: ["baseball"], wide: ["baseball"], size: 0.07 },
  { lines: ["atom rows", "in nickel"], wide: ["between rows of", "atoms in nickel"], size: 0.215e-9 },
  { lines: ["atomic", "nucleus"], wide: ["atomic nucleus"], size: 1e-14 },
];
const TICKS = [
  [0, "1 m"],
  [-10, "10⁻¹⁰ m"],
  [-20, "10⁻²⁰ m"],
  [-30, "10⁻³⁰ m"],
] as const;

const LINE = 20;
const px = (value: number) => Math.round(value * 100) / 100;

function draw({ width }: { width: number }) {
  const narrow = width < 500;
  const y = linearScale([0, -35], [50, narrow ? 436 : 456]);
  /* The scale is a band: waves mark its left edge, things its right edge. */
  const half = narrow ? 38 : 56;
  const mid = width / 2;
  const reach = narrow ? 14 : 60;
  const column = (items: readonly Entry[], side: -1 | 1) =>
    items.map(({ lines: short, wide, size }) => {
      const lines = narrow ? short : wide;
      const at = px(y(Math.log10(size)));
      const edge = mid + side * half;
      return (
        <g key={short[0]}>
          <line x1={edge} x2={edge + side * reach} y1={at} y2={at} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          {lines.map((line, i) => (
            <Label key={line} x={edge + side * (reach + 6)} y={px(at + 5.5 + (i - (lines.length - 1) / 2) * LINE)} anchor={side < 0 ? "end" : "start"}>
              {line}
            </Label>
          ))}
        </g>
      );
    });
  return {
    height: narrow ? 446 : 466,
    content: (
      <>
        <Label x={mid - half} y={18} anchor="end">
          <tspan fontWeight={600}>wavelength</tspan>
        </Label>
        <Label x={mid + half} y={18}>
          <tspan fontWeight={600}>size</tspan>
        </Label>
        {[-half, half].map((dx) => (
          <line key={dx} x1={mid + dx} x2={mid + dx} y1={y(0)} y2={y(-35)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        ))}
        {Array.from({ length: 8 }, (_, i) => -5 * i).map((power) => (
          <g key={power}>
            <line x1={mid - half} x2={mid - half + TICK_LENGTH} y1={px(y(power))} y2={px(y(power))} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <line x1={mid + half - TICK_LENGTH} x2={mid + half} y1={px(y(power))} y2={px(y(power))} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          </g>
        ))}
        {TICKS.map(([power, text]) => (
          <text
            key={power}
            x={mid}
            y={px(y(power) + 5.5)}
            textAnchor="middle"
            fill={COLOR.ink}
            style={{ fontFamily: "var(--serif)", fontSize: 16 }}
          >
            {text}
          </text>
        ))}
        {column(WAVES, -1)}
        {column(THINGS, 1)}
      </>
    ),
  };
}

export function WavelengthLadder() {
  return (
    <Figure
      className="not-prose"
      caption="Wavelengths and sizes on one scale. Each tick is a factor of 100,000. The wavelengths of an electron after 54 V and of a neutron at 2200 m/s are close to the distance between rows of atoms. The baseball’s is far below everything on the right."
    >
      <StaticSheets
        id="wavelength-ladder"
        label="A vertical scale in powers of ten from 1 meter at the top to 10 to the minus 35 meters at the bottom. Wavelengths on the left: green light at 5.5 times 10 to the minus 7, an electron after 54 volts and a slow neutron both near 1.7 times 10 to the minus 10, a baseball at 40 meters per second at 1.1 times 10 to the minus 34. Sizes on the right: a baseball at 0.07, the distance between rows of atoms in nickel at 2.15 times 10 to the minus 10, level with the electron, and an atomic nucleus at 10 to the minus 14."
        draw={draw}
      />
    </Figure>
  );
}
