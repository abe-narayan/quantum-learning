/**
 * Four spectra on one wavelength axis: continuous, the emission lines of
 * hydrogen and helium, and hydrogen's absorption lines. Drawn on the server.
 */
import { Figure } from "@/components/figure/Figure";
import { Label, Leader } from "@/components/figure/marks";
import { linearScale } from "@/components/figure/scale";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { jumpWavelengthNm } from "@/lib/quantum/bohrModel";

const HYDROGEN = [6, 5, 4, 3].map((n) => jumpWavelengthNm(n, 2));
/* The six strongest lines of neutral helium from 400 to 710 nm, wavelengths in
   air from the NIST Atomic Spectra Database. */
const HELIUM = [402.6, 447.1, 501.6, 587.6, 667.8, 706.5];

/* Hydrogen and helium both have further strong lines just below 398 nm. */
const FROM = 398;
const TO = 715;
const STRIP = 36;
const LINE_WIDTH = 2.5;

const px = (value: number) => Math.round(value * 100) / 100;

/** A screen color for light of this wavelength, dimmed where the eye is weak. */
function spectralColor(nm: number) {
  const stops: [number, number, number, number][] = [
    [380, 110, 0, 160], [420, 110, 40, 255], [450, 50, 70, 255], [485, 0, 190, 255], [505, 0, 230, 150],
    [530, 60, 235, 40], [575, 245, 235, 0], [600, 255, 165, 0], [630, 255, 60, 20], [680, 235, 20, 20], [720, 165, 0, 0],
  ];
  const i = Math.max(1, stops.findIndex(([at]) => at >= nm));
  const [a, b] = [stops[i - 1], stops[i]];
  const t = (nm - a[0]) / (b[0] - a[0]);
  return `rgb(${[1, 2, 3].map((k) => Math.round(a[k] + t * (b[k] - a[k]))).join(" ")})`;
}

function draw({ width, id }: { width: number; id: string }) {
  const x = linearScale([FROM, TO], [1, width - 1]);
  const rainbow = `url(#${id}-rainbow)`;
  const rows = [
    { name: "Continuous: a hot, dense body", fill: rainbow, lines: [], numbers: false },
    { name: "Emission: glowing hydrogen", fill: "black", lines: HYDROGEN, numbers: true },
    { name: "Emission: glowing helium", fill: "black", lines: HELIUM, numbers: false },
    { name: "Absorption: light through hydrogen", fill: rainbow, lines: HYDROGEN, numbers: false },
  ];
  let y = 0;
  const drawn = rows.map(({ name, fill, lines, numbers }) => {
    const top = y + 24;
    const bottom = top + STRIP;
    y = bottom + (numbers ? 40 : 14);
    /* On a phone the first number would pass the left edge, and the two violet
       numbers are wider than the gap between their lines. */
    const at = lines.map((nm) => x(nm));
    const words = at.map((value) => Math.max(value, 15));
    for (let i = 1; i < words.length; i++) words[i] = Math.max(words[i], words[i - 1] + 36);
    return (
      <g key={name}>
        <Label x={0} y={top - 8}>
          {name}
        </Label>
        <rect x={1} y={top} width={width - 2} height={STRIP} fill={fill} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {lines.map((nm, i) => (
          <line
            key={nm}
            x1={px(at[i])}
            x2={px(at[i])}
            y1={top + 0.5}
            y2={bottom - 0.5}
            stroke={fill === "black" ? spectralColor(nm) : "black"}
            strokeWidth={LINE_WIDTH}
          />
        ))}
        {numbers &&
          lines.map((nm, i) => (
            <g key={nm}>
              <Leader points={[[px(at[i]), bottom + 2], [px(words[i]), bottom + 11]]} />
              <Label x={px(words[i])} y={bottom + 26} anchor="middle">
                {Math.round(nm)}
              </Label>
            </g>
          ))}
      </g>
    );
  });
  const axis = y - 2;
  return {
    height: axis + 52,
    content: (
      <>
        <defs>
          <linearGradient id={`${id}-rainbow`}>
            {Array.from({ length: 36 }, (_, i) => FROM + (i * (TO - FROM)) / 35).map((nm) => (
              <stop key={nm} offset={px((nm - FROM) / (TO - FROM))} stopColor={spectralColor(nm)} />
            ))}
          </linearGradient>
        </defs>
        {drawn}
        <line x1={1} x2={width - 1} y1={axis} y2={axis} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {[400, 500, 600, 700].map((nm) => (
          <g key={nm}>
            <line x1={px(x(nm))} x2={px(x(nm))} y1={axis} y2={axis + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Label x={px(Math.max(14, Math.min(x(nm), width - 14)))} y={axis + 22} anchor="middle" muted>
              {nm}
            </Label>
          </g>
        ))}
        <Label x={width} y={axis + 44} anchor="end" muted>
          wavelength, nm
        </Label>
      </>
    ),
  };
}

export function SpectrumStrips() {
  return (
    <Figure
      className="not-prose"
      caption="Four spectra on one scale. Hydrogen’s lines are computed from the formula below, helium’s are measured (NIST), and only its six strongest in this range are drawn. Every line is drawn equally bright and wider than it is. The last strip needs hydrogen that is already in its second level, as in hot stars."
    >
      <StaticSheets
        id="spectrum-strips"
        label="Four strips of light against wavelength from 398 to 715 nanometers. The continuous strip runs through all colors from violet to red. Glowing hydrogen shows four lines on black, at 410, 434, 486 and 656 nanometers. Glowing helium shows six lines at other places, at 403, 447, 502, 588, 668 and 707 nanometers. White light that has passed through hydrogen shows all colors with four dark lines, at the same four wavelengths as the bright lines of hydrogen."
        draw={draw}
      />
    </Figure>
  );
}
