/**
 * Where 10, 100 and 1000 electrons land behind a double slit, one dot each,
 * drawn at random from the two-slit pattern, and the count of the last 1000 in
 * narrow strips. The numbers are those of Bach and others (2013): 600 eV, slits
 * 50 nm wide and 280 nm apart. Drawn on the server.
 */
import { Figure } from "@/components/figure/Figure";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { doubleSlit, electronWavelengthNm } from "@/lib/quantum/matterWaves";
import { mulberry32 } from "@/lib/random";

const SEPARATION_NM = 280;
const WIDTH_RATIO = 50 / SEPARATION_NM;
/** Five bright bands, as in the experiment: orders −2 to 2. */
const EDGE = 2.5;
/** λ/d in units of 10⁻⁴ rad, the angle from one bright band to the next. */
const BAND = (electronWavelengthNm(600) / SEPARATION_NM) * 1e4;
const COUNTS = [10, 100, 1000] as const;
const STRIPS = 50;

/* Each picture goes on from the one before, so its first dots are the same. */
const random = mulberry32(2013);
const LANDINGS: readonly (readonly [order: number, height: number])[] = Array.from({ length: COUNTS[2] }, () => {
  for (;;) {
    const order = (2 * random() - 1) * EDGE;
    if (random() < doubleSlit(order, WIDTH_RATIO)) return [order, random()] as const;
  }
});

const STRIP = (2 * EDGE) / STRIPS;
const TALLY = Array.from({ length: STRIPS }, (_, i) => LANDINGS.filter(([order]) => Math.floor((order + EDGE) / STRIP) === i).length);

/* The number the curve expects in a strip around each angle. */
const TOTAL = Array.from({ length: 5000 }, (_, i) => doubleSlit(-EDGE + ((i + 0.5) * 2 * EDGE) / 5000, WIDTH_RATIO)).reduce((a, b) => a + b, 0) / 5000;
const expected = (angle: number) => (COUNTS[2] / STRIPS) * (doubleSlit(angle / BAND, WIDTH_RATIO) / TOTAL);

const px = (value: number) => Math.round(value * 10) / 10;

function draw({ width }: { width: number }) {
  const narrow = width < 500;
  const screen = narrow ? 76 : 84;
  const names = 24;
  const step = names + screen + 12;
  const top = COUNTS.length * step + 6;
  const plot = plotFrame({
    width,
    height: narrow ? 220 : 240,
    at: [0, top],
    x: { name: "angle, 10⁻⁴ rad", domain: [-EDGE * BAND, EDGE * BAND], ticks: [-4, -2, 0, 2, 4] },
    y: { name: "electrons in each strip", domain: [0, 50], ticks: [0, 25, 50] },
  });
  const size = narrow ? 2 : 2.4;
  let bars = `M${px(plot.left)} ${px(plot.y(0))}`;
  TALLY.forEach((n, i) => {
    bars += `V${px(plot.y(n))}H${px(plot.x((-EDGE + (i + 1) * STRIP) * BAND))}`;
  });
  return {
    height: top + (narrow ? 220 : 240),
    content: (
      <>
        {COUNTS.map((count, i) => {
          const y0 = i * step + names;
          const dots = LANDINGS.slice(0, count)
            .map(([order, height]) => `M${px(plot.x(order * BAND))} ${px(y0 + 4 + height * (screen - 8))}h0`)
            .join("");
          return (
            <g key={count}>
              <Label x={plot.left} y={y0 - 7}>
                {count} electrons
              </Label>
              <rect x={plot.left + 0.5} y={y0 + 0.5} width={px(plot.right - plot.left) - 1} height={screen} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <path d={dots} stroke={COLOR.ink} strokeWidth={count === 10 ? size + 1 : size} strokeLinecap="round" />
            </g>
          );
        })}
        <path d={`${bars}V${px(plot.y(0))}Z`} fill={COLOR.fill2} />
        <Axes plot={plot} />
        <Curve plot={plot} data={expected} />
      </>
    ),
  };
}

export function ElectronBuildup() {
  return (
    <Figure
      className="not-prose"
      caption="A computer drew each landing place at random, with the chances that λ = h/p gives for these slits. The bottom graph counts the 1000 electrons, and the line is the expected number. Only the five middle bands are drawn."
    >
      <StaticSheets
        id="electron-buildup"
        label="Three pictures of the same screen and a graph. With 10 electrons the dots look scattered at random. With 100 they begin to crowd in some places. With 1000 they form five upright bands with nearly empty gaps between them. The graph below counts the 1000 electrons in narrow strips against the angle: five peaks 1.8 times 10 to the minus 4 radians apart, following the computed curve, which is highest in the middle band and falls to zero between the bands."
        draw={draw}
      />
    </Figure>
  );
}
