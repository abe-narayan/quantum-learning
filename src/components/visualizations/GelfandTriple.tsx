"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Each space, outermost first, with one member drawn as Re ψ over x.
   The wave packet is the one a box-shaped weight gives, sin(x)/x, which is
   square-integrable but decays too slowly to be a Schwartz function. */
const SPACES = [
  {
    symbol: "Φ′",
    words: "distributions",
    name: "plane wave",
    member: "e^{ipx/ħ},  δ(p − p′)",
    wave: (t: number) => Math.cos(12 * Math.PI * t),
    fill: false,
  },
  {
    symbol: "ℋ = L^2(ℝ)",
    words: "finite norm",
    name: "packet",
    member: "∫c(p)φ_p(x)dp",
    wave: (t: number) => {
      const u = 40 * (t - 0.5);
      return u === 0 ? 1 : Math.sin(u) / u;
    },
    fill: false,
  },
  {
    symbol: "Φ",
    words: "Schwartz functions",
    name: "Gaussian",
    member: "e^{−x²/2}",
    wave: (t: number) => Math.exp(-((10 * (t - 0.5)) ** 2) / 2),
    fill: true,
  },
];

const BAND = { wide: 104, narrow: 150 };
const INSET = { wide: 22, narrow: 9 };
const AMPLITUDE = 26;

function draw({ width, narrow }: Frame) {
  const band = narrow ? BAND.narrow : BAND.wide;
  const inset = narrow ? INSET.narrow : INSET.wide;
  const height = SPACES.length * band + inset * 3 + 2;

  const content = SPACES.map((space, i) => {
    const left = 1 + i * inset;
    const top = 1 + i * band;
    const boxWidth = width - 2 - 2 * i * inset;
    const boxHeight = height - 2 - top + 1 - i * inset;
    const textX = left + 14;
    /* The sketch sits beside the words when wide, under them on a phone. */
    const sketchLeft = narrow ? textX : width * 0.56;
    const sketchRight = width - 1 - 3 * inset - 10;
    const base = narrow ? top + 108 : top + band / 2 + 4;
    const points = Math.max(200, Math.round(sketchRight - sketchLeft) * 2);
    const path = Array.from({ length: points + 1 }, (_, k) => {
      const t = k / points;
      const x = sketchLeft + t * (sketchRight - sketchLeft);
      return `${k === 0 ? "M" : "L"}${x.toFixed(1)} ${(base - AMPLITUDE * space.wave(t)).toFixed(1)}`;
    }).join("");
    return (
      <g key={space.symbol}>
        <rect
          x={left}
          y={top}
          width={boxWidth}
          height={boxHeight}
          fill={space.fill ? COLOR.fill : "none"}
          stroke={COLOR.ink}
          strokeWidth={STROKE.outline}
        />
        <Tex x={textX} y={top + 28}>
          {space.symbol}
        </Tex>
        <Label x={textX + (space.symbol.length > 2 ? 92 : 30)} y={top + 28}>
          {space.words}
        </Label>
        <Label x={textX} y={top + 58}>
          {space.name}
        </Label>
        <Tex x={textX + labelWidth(space.name) + 10} y={top + 58}>
          {space.member}
        </Tex>
        <line x1={sketchLeft} y1={base} x2={sketchRight} y2={base} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <path d={path} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
      </g>
    );
  });

  return { height, content };
}

export function GelfandTriple() {
  return (
    <Figure
      className="not-prose"
      caption="The Gelfand triple Φ ⊂ ℋ ⊂ Φ′ as nested boxes. The plane wave does not fit in ℋ, and the packet, drawn for a box-shaped weight c(p), does not fit in Φ. The curves are real parts, each on its own scale."
    >
      <FigureCanvas
        label="Three nested boxes. The outer box, Phi prime, the distributions, holds the plane wave, drawn as a cosine that never decays, and the delta function. Inside it, the Hilbert space L two holds a wave packet shaped like sin x over x, which decays slowly. Innermost, Phi, the Schwartz functions, holds a Gaussian, which decays fast."
        draw={draw}
      />
    </Figure>
  );
}
