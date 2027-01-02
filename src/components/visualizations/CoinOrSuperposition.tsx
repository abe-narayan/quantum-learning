/**
 * Electrons at two slits, if each takes one slit or the other (like a coin
 * under a cup) and if each is in a superposition of both. Drawn on the server.
 */
import { Figure } from "@/components/figure/Figure";
import { Label } from "@/components/figure/marks";
import { Area, Axes, Curve, plotFrame } from "@/components/figure/plot";
import { StaticSheets } from "@/components/figure/StaticSheets";

/** Distance between the slits, in slit widths. */
const SEPARATION = 4;

/* `u` is the position on a distant screen in fringe spacings. 1 is the middle
   of the pattern that two slits give without interference. */
const oneOrTheOther = (u: number) => {
  const a = (Math.PI * u) / SEPARATION;
  return a === 0 ? 1 : (Math.sin(a) / a) ** 2;
};
const bothSlits = (u: number) => oneOrTheOther(u) * (1 + Math.cos(2 * Math.PI * u));

const PANELS = [
  { title: "Like a coin: one or the other", data: oneOrTheOther },
  { title: "Superposition of both slits", data: bothSlits },
] as const;

const HEAD = 26;
const GAP = 24;

function draw({ width }: { width: number }) {
  const beside = width >= 500;
  const panelWidth = beside ? (width - GAP) / 2 : width;
  const panelHeight = 220;
  return {
    height: beside ? HEAD + panelHeight : 2 * (HEAD + panelHeight) + GAP,
    content: PANELS.map(({ title, data }, i) => {
      const x = beside ? i * (panelWidth + GAP) : 0;
      const y = beside ? 0 : i * (HEAD + panelHeight + GAP);
      const plot = plotFrame({
        width: panelWidth,
        height: panelHeight,
        at: [x, y + HEAD],
        x: { name: "place on the screen, fringes", domain: [-3, 3], ticks: [-2, -1, 0, 1, 2] },
        y: { name: "electrons, relative", domain: [0, 2], ticks: [0, 1, 2] },
      });
      return (
        <g key={title}>
          <Label x={x} y={y + 16}>
            <tspan fontWeight={600}>{title}</tspan>
          </Label>
          <Area plot={plot} data={data} />
          <Axes plot={plot} />
          <Curve plot={plot} data={data} />
        </g>
      );
    }),
  };
}

export function CoinOrSuperposition() {
  return (
    <Figure
      className="not-prose"
      caption="Where electrons arrive behind two slits, computed for slits four widths apart. If each took one slit and the other slit played no part, the two patterns would add to a smooth hill. A superposition of both gives bands, with places no electron reaches."
    >
      <StaticSheets
        id="coin-or-superposition"
        label="Two graphs of how many electrons arrive at each place on a screen behind two slits. In the first, each electron goes through one slit and the other plays no part: a smooth hill of height 1 in the middle that falls to about 0.1 three fringes out. In the second, each electron is in a superposition of both slits: bands of height up to 2, with zero halfway between neighboring bands. The same number of electrons arrives in both."
        draw={draw}
      />
    </Figure>
  );
}
