/**
 * The increase in wavelength against the scattering angle, from Compton's
 * formula, with the value he measured at 90° in 1923. Drawn on the server.
 */
import { Figure } from "@/components/figure/Figure";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { comptonShiftPm } from "@/lib/quantum/comptonScattering";

/** Molybdenum X-rays on graphite: 0.730 Å against 0.708 Å. Phys. Rev. 21, 483. */
const MEASURED = [90, 2.2] as const;

const px = (value: number) => Math.round(value * 100) / 100;

function draw({ width }: { width: number; narrow: boolean }) {
  const height = width >= 500 ? 340 : 320;
  const plot = plotFrame({
    width,
    height,
    x: { name: "angle θ of the scattered X-rays", domain: [0, 180], ticks: [0, 45, 90, 135, 180], format: (t) => `${t}°` },
    y: { name: "increase in wavelength, pm", domain: [0, 6], ticks: [0, 1, 2, 3, 4, 5, 6] },
  });
  const at = (x: number, y: number) => [px(plot.x(x)), px(plot.y(y))] as const;
  const [x, y] = at(90, comptonShiftPm(90));
  const [mx, my] = at(...MEASURED);

  return {
    height,
    content: (
      <>
        <Axes plot={plot} />
        <Curve plot={plot} data={comptonShiftPm} />
        <Dots plot={plot} points={[45, 90, 135, 180].map((angle) => [angle, comptonShiftPm(angle)])} />
        <Dots plot={plot} points={[MEASURED]} ring />
        <Label x={x - 12} y={y - 8} anchor="end" halo="ground">
          2.43 at 90°
        </Label>
        <Label x={mx + 12} y={my + 14} halo="ground">
          measured, 2.2
        </Label>
        <Label x={at(180, 0)[0] - 14} y={at(0, comptonShiftPm(180))[1] - 12} anchor="end" halo="ground">
          4.85 at 180°
        </Label>
      </>
    ),
  };
}

export function ComptonShift() {
  return (
    <Figure
      className="not-prose"
      caption="The increase in wavelength for an electron that is free and at rest, computed from Compton’s formula. The curve is the same for X-rays of every wavelength. The ring is what Compton measured at 90° with X-rays from molybdenum on graphite."
    >
      <StaticSheets
        id="compton-shift"
        label="Increase in wavelength in picometers against the scattering angle from 0 to 180 degrees. The curve starts at 0, rises slowly at first, and passes through 0.71 at 45 degrees, 2.43 at 90 degrees and 4.14 at 135 degrees. It levels off at 4.85 at 180 degrees, its largest value. A ring at 90 degrees and 2.2 picometers marks Compton's measurement, just below the curve."
        draw={draw}
      />
    </Figure>
  );
}
