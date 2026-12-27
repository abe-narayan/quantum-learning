"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Leader, Tex } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame, type Plot } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { wellStates } from "./finiteWell";

const V0 = 5;
const REACH = Math.sqrt(2 * V0);
const circle = (k: number) => Math.sqrt(Math.max(0, 2 * V0 - k * k));
const even = (k: number) => k * Math.tan(k);
const odd = (k: number) => -k / Math.tan(k);
/* With a = 1 the crossings are the bound-state wavenumbers, lowest first. */
const CROSSINGS = wellStates(1, V0).map((s) => [s.k, s.kappa] as const);
const ZOOM = { k: [3.13, 3.17], y: [0, 0.5] } as const;

/* The two branches of the even condition, the odd one and the arc. */
function Curves({ plot }: { plot: Plot }) {
  const [from, to] = plot.xAxis.domain!;
  const within = (lo: number, hi: number, data: (k: number) => number, dashed = false) =>
    Math.max(lo, from) < Math.min(hi, to) && (
      <Curve plot={plot} data={data} from={Math.max(lo, from)} to={Math.min(hi, to)} dashed={dashed} />
    );
  return (
    <>
      {within(0, Math.PI / 2 - 0.01, even)}
      {within(Math.PI, REACH, even)}
      {within(Math.PI / 2, Math.PI - 0.01, odd, true)}
      {within(0, REACH, circle)}
    </>
  );
}

function draw({ width, narrow }: Frame) {
  const main = plotFrame({
    width: narrow ? width : 420,
    height: 340,
    x: { name: "wavenumber k, natural units", domain: [0, 3.4], ticks: [0, 1, 2, 3] },
    y: { name: "both sides of the condition", domain: [0, 4] },
  });
  const zoom = plotFrame({
    width: narrow ? width : width - 436,
    height: narrow ? 210 : 250,
    at: narrow ? [0, 356] : [436, 40],
    x: { name: "k, enlarged", domain: ZOOM.k, ticks: [3.14, 3.16] },
    y: { name: "", domain: ZOOM.y, ticks: [0, 0.25, 0.5] },
  });
  const [first, second, third] = CROSSINGS;
  const box = {
    x: main.x(ZOOM.k[0]),
    y: main.y(ZOOM.y[1]),
    width: main.x(ZOOM.k[1]) - main.x(ZOOM.k[0]),
    height: main.y(ZOOM.y[0]) - main.y(ZOOM.y[1]),
  };

  return {
    height: narrow ? 566 : 340,
    content: (
      <>
        <Axes plot={main} />
        <Curves plot={main} />
        <rect {...box} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <Dots plot={main} points={CROSSINGS} />
        <Tex x={main.x(0.06)} y={main.y(3.32)}>
          κ
        </Tex>
        <Tex x={main.x(1.12)} y={main.y(3.6)} anchor="end" halo="ground">
          k tan k
        </Tex>
        <Tex x={main.x(2.44)} y={main.y(3.45)} anchor="end" halo="ground">
          −k cot k
        </Tex>
        <Tex x={main.x(first[0]) - 8} y={main.y(first[1]) + 20} anchor="end" halo="ground">
          1.1863
        </Tex>
        <Tex x={main.x(second[0]) + 12} y={main.y(second[1]) + 4} halo="ground">
          2.3186
        </Tex>
        <Leader
          points={[
            [main.x(2.86), main.y(0.42)],
            [main.x(third[0]) - 3, main.y(third[1]) - 2],
          ]}
        />
        <Tex x={main.x(2.84)} y={main.y(0.42)} anchor="end" halo="ground">
          3.1616
        </Tex>

        <Axes plot={zoom} yName={false} />
        <Curves plot={zoom} />
        <Dots plot={zoom} points={[third]} />
        <Tex x={zoom.x(3.1345)} y={zoom.y(circle(3.1345)) - 4} halo="ground">
          κ
        </Tex>
        <Tex x={zoom.x(Math.PI) + 6} y={zoom.y(0) - 6} halo="ground">
          π
        </Tex>
        <Label x={zoom.x(third[0]) - 16} y={zoom.y(third[1]) - 10} anchor="end" halo="ground">
          third state
        </Label>
      </>
    ),
  };
}

/** The graphical solution of the a = 1, V₀ = 5 well, every crossing at once. */
export function WellCrossings() {
  return (
    <Figure
      className="not-prose"
      caption="All three crossings for a = 1 and V₀ = 5. The solid rising branches are the even condition, the dashed one is the odd condition, and the arc is κ. The small box at k near π is enlarged in the second graph. Only the positive parts are drawn, since κ is never negative."
    >
      <FigureCanvas
        label="Graph against wavenumber k of the arc kappa, falling from 3.16 to zero at k = 3.16, with k tan k rising from zero, minus k cot k rising from zero at k = pi/2, and a second branch of k tan k starting at k = pi. The arc crosses them at k = 1.1863, 2.3186 and 3.1616. An enlarged view of k from 3.13 to 3.17 shows the last crossing, just past pi, where the arc falls steeply onto the barely risen second branch."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
