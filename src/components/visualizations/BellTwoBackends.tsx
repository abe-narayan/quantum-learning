"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Bars, plotFrame, percentTick } from "@/components/figure/plot";

const percent = (share: number) => `${(100 * share).toFixed(1)}%`;

const NAMES = ["00", "01", "10", "11"] as const;

/**
 * The Bell circuit on two backends, side by side: exact probabilities and the
 * fractions from one sampled run. `sampled` is in the order of NAMES.
 */
export function BellTwoBackends({ sampled, shots }: { sampled: readonly number[]; shots: number }) {
  const exact = [0.5, 0, 0, 0.5];
  const panels = [
    { title: "Exact simulator", y: "probability", values: exact },
    { title: `${shots.toLocaleString("en-US")} shots, one run`, y: "fraction of shots", values: sampled },
  ];

  const draw = ({ width, narrow }: Frame) => {
    const gap = 24;
    const panelWidth = narrow ? width : Math.min(330, (width - gap) / 2);
    const panelHeight = 230;
    const height = narrow ? 2 * (panelHeight + 26) : panelHeight + 26;
    return {
      height,
      content: (
        <>
          {panels.map((panel, i) => {
            const at: [number, number] = narrow ? [0, i * (panelHeight + 26) + 22] : [i * (panelWidth + gap), 22];
            const plot = plotFrame({
              width: panelWidth,
              height: panelHeight,
              at,
              x: { name: "bits read" },
              y: { name: panel.y, format: percentTick, domain: [0, 0.6], ticks: [0, 0.25, 0.5] },
            });
            return (
              <g key={panel.title}>
                <Label x={at[0]} y={at[1] - 6}>
                  <tspan fontWeight={600}>{panel.title}</tspan>
                </Label>
                <LevelLine x1={plot.left} x2={plot.right} y={plot.y(0.5)} />
                <Axes plot={plot} />
                <Bars
                  plot={plot}
                  kind="register"
                  values={panel.values}
                  labels={NAMES}
                  format={(v) => (v === 0 ? "0%" : percent(v))}
                />
              </g>
            );
          })}
        </>
      ),
    };
  };

  const [a, , , d] = sampled;
  return (
    <Figure
      className="not-prose"
      caption={`The same Bell circuit on two backends. The dashed line marks 50% in both. The sampled run is one draw of ${shots.toLocaleString("en-US")} shots, made when the page was built; another draw would land a little differently.`}
    >
      <FigureCanvas
        label={`Two bar charts of the Bell circuit's four outcomes. The exact simulator gives 50% for 00 and 11 and 0% for 01 and 10. One run of ${shots} shots gives ${percent(a)} for 00 and ${percent(d)} for 11, and none for 01 and 10.`}
        widths={[350, 684]}
        draw={draw}
      />
    </Figure>
  );
}
