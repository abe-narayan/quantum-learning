"use client";

/**
 * p(x) = √(2E − x²) for the harmonic oscillator levels n = 0 to 3 (m = ω = ħ
 * = 1), with one scale on both axes, so each curve is a half circle of radius
 * √(2n + 1) and area (n + ½)π.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const RADII = [0, 1, 2, 3].map((n) => Math.sqrt(2 * n + 1));
const HALF = 3;
/* Where each curve is named, in degrees from the positive x axis. */
const NAME_AT = [40, 140, 40, 140];

function draw({ width }: Frame) {
  const axes = (height: number) =>
    plotFrame({
      width,
      height,
      x: { name: "position x, natural units", domain: [-HALF, HALF], ticks: [-3, -2, -1, 0, 1, 2, 3] },
      y: { name: "momentum p(x), natural units", domain: [0, HALF], ticks: [0, 1, 2, 3] },
    });
  // One unit is as long up as across: the frame's height follows its width.
  const trial = axes(400);
  const unit = (trial.right - trial.left) / (2 * HALF);
  const height = Math.round(400 - (trial.bottom - trial.top) + HALF * unit);
  const plot = axes(height);
  const dome = (r: number) =>
    `M${plot.x(-r)} ${plot.bottom}A${r * unit} ${r * unit} 0 0 1 ${plot.x(r)} ${plot.bottom}`;

  return {
    height,
    content: (
      <>
        <path d={`${dome(RADII[0])}Z`} fill={COLOR.fill} />
        <Axes plot={plot} />
        {RADII.map((r) => (
          <path key={r} d={dome(r)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        ))}
        {RADII.map((r, n) => {
          const angle = (NAME_AT[n] * Math.PI) / 180;
          // On its curve, except n = 0, whose name stands clear of the fill.
          const at = n ? r : r + 0.3;
          return (
            <Label key={r} x={plot.x(at * Math.cos(angle))} y={plot.y(at * Math.sin(angle)) + 5.5} anchor="middle" halo={n ? "ground" : undefined}>
              n = {n}
            </Label>
          );
        })}
        {RADII.map((r, n) => (
          // The area of the first half disc, then what each new level adds.
          <Tex key={r} x={plot.x(0)} y={plot.y(n ? (r + RADII[n - 1]) / 2 : r / 2) + 6} anchor="middle">
            {n ? "+π" : "π/2"}
          </Tex>
        ))}
      </>
    ),
  };
}

export function MomentumDomes() {
  return (
    <Figure
      className="not-prose"
      caption="Classical momentum across the allowed region for n = 0 to 3. With the same scale on both axes each curve is a half circle of radius √(2n + 1), and the area under it, the action, is (n + ½)π. Each level adds a half ring of area π."
    >
      <FigureCanvas
        label="Four nested half circles of p against x, for the levels n = 0 to 3, with radii 1, 1.73, 2.24 and 2.65. The half disc under n = 0 has area π/2, and each half ring between one level and the next has area π. The areas are therefore π/2, 3π/2, 5π/2 and 7π/2."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
