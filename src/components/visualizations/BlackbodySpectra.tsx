/**
 * The light of a black body at 3000, 4500 and 6000 K, from Planck's law, with
 * the classical law of Rayleigh and Jeans for 6000 K. Drawn on the server.
 */
import { Figure } from "@/components/figure/Figure";
import { Dimension, Label } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { blackbodyPower, classicalBlackbodyPower } from "@/lib/quantum/lightQuanta";

/** Visible light, about 750 nm to 400 nm, in units of 10¹⁴ Hz. */
const VISIBLE = [4, 7.5] as const;

/* x in 10¹⁴ Hz, power in nW per m² per Hz. */
const planck = (T: number) => (x: number) => blackbodyPower(x * 1e14, T) * 1e9;
const classical = (x: number) => classicalBlackbodyPower(x * 1e14, 6000) * 1e9;

const px = (value: number) => Math.round(value * 100) / 100;

function draw({ width, narrow }: { width: number; narrow: boolean }) {
  const height = narrow ? 330 : 380;
  const plot = plotFrame({
    width,
    height,
    x: { name: "frequency f, 10¹⁴ Hz", domain: [0, 12], ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { name: "power, nW per m² per Hz", domain: [0, 195], ticks: [0, 50, 100, 150] },
  });
  const at = (x: number, y: number) => [px(plot.x(x)), px(plot.y(y))] as const;

  /* The classical curve, a parabola, leaves the frame at the top. */
  const exit = Math.sqrt(plot.yAxis.domain[1] / classical(1));
  const points = Array.from({ length: 101 }, (_, i) => (i / 100) * exit);
  const line = points.map((x, i) => `${i ? "L" : "M"}${at(x, classical(x)).join(" ")}`).join("");

  return {
    height,
    content: (
      <>
        {VISIBLE.map((x) => (
          <line
            key={x}
            x1={at(x, 0)[0]}
            x2={at(x, 0)[0]}
            y1={plot.top}
            y2={plot.bottom}
            stroke={COLOR.ink}
            strokeWidth={STROKE.line}
            strokeDasharray={LEVEL_DASH}
          />
        ))}
        <Dimension from={at(VISIBLE[0], 184)} to={at(VISIBLE[1], 184)} value="visible" />
        <Axes plot={plot} />
        {[3000, 4500, 6000].map((T) => (
          <Curve key={T} plot={plot} data={planck(T)} />
        ))}
        <path d={line} fill="none" stroke={COLOR.classical} strokeWidth={STROKE.curve} />
        <Label x={at(1.95, 0)[0]} y={at(0, 148)[1]} halo="ground">
          classical
        </Label>
        <Label x={at(7.9, 0)[0]} y={at(0, 52)[1]} halo="ground">
          6000 K
        </Label>
        <Label x={at(5.75, 0)[0]} y={at(0, 42)[1]} anchor="middle" halo="ground">
          4500 K
        </Label>
        <Label x={at(2.6, 0)[0]} y={at(0, 21)[1]} anchor="middle" halo="ground">
          3000 K
        </Label>
      </>
    ),
  };
}

export function BlackbodySpectra() {
  return (
    <Figure
      className="not-prose"
      caption="The light given off by each square meter of a black body at three temperatures, computed from Planck’s law. The hotter body gives off more at every frequency, and its peak lies at a higher frequency. The green curve is the classical law, drawn for 6000 K. It follows Planck’s curve only at the far left, and it keeps rising after it leaves the picture."
    >
      <StaticSheets
        id="blackbody-spectra"
        label="Power per square meter and per hertz against frequency from 0 to 12 times 10 to the 14 hertz. At 3000 kelvin the curve peaks at 16 near 1.8, in the infrared. At 4500 kelvin it peaks at 54 near 2.6. At 6000 kelvin it peaks at 129 near 3.5, and much of it lies in the visible band from 4 to 7.5. All three fall toward zero at high frequency. The classical curve for 6000 kelvin starts along the 6000 kelvin curve, rises above it, and leaves the top of the picture near 1.8."
        draw={draw}
      />
    </Figure>
  );
}
