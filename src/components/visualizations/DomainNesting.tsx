"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const HEIGHT = 228;
const TOP = 28;

/* One function of a domain, as a dot with its name under it. */
function Member({ x, y, name, note }: { x: number; y: number; name: string; note?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={4} fill={COLOR.ink} />
      <Tex x={x} y={y + 26} anchor="middle">
        {name}
      </Tex>
      {note && (
        <Tex x={x} y={y + 48} anchor="middle">
          {note}
        </Tex>
      )}
    </g>
  );
}

const box = (x: number, y: number, width: number, height: number, filled: boolean) => (
  <rect x={x} y={y} width={width} height={height} fill={filled ? COLOR.fill : "none"} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
);

function draw({ width, narrow }: Frame) {
  const gap = 24;
  const panel = narrow ? width : (width - gap) / 2;
  const inner = width < 340 ? panel * 0.38 : panel * 0.42;
  const line = (x: number, y: number) => (
    <g>
      <Label x={x} y={y + 16}>
        Momentum on the whole line
      </Label>
      {box(x + 1, y + TOP, panel - 2, HEIGHT - TOP - 2, true)}
      <Tex x={x + panel / 2} y={y + TOP + 30} anchor="middle">
        {"D(p̂) = D(p̂^†) = H^1(ℝ)"}
      </Tex>
      <Member x={x + panel / 2} y={y + TOP + 90} name="e^{−x²/2}" />
      <Label x={x + panel / 2} y={y + HEIGHT - 18} anchor="middle">
        one set, nothing left over
      </Label>
    </g>
  );
  const half = (x: number, y: number) => (
    <g>
      <Label x={x} y={y + 16}>
        Momentum on the half-line x &gt; 0
      </Label>
      {box(x + 1, y + TOP, panel - 2, HEIGHT - TOP - 2, false)}
      <Tex x={x + 12} y={y + TOP + 30}>
        {"D(p̂^†) = H^1(0, ∞)"}
      </Tex>
      {box(x + inner, y + TOP + 48, panel - inner - 12, HEIGHT - TOP - 62, true)}
      <Tex x={x + inner + (panel - inner - 12) / 2} y={y + TOP + 76} anchor="middle">
        D(p̂): ψ(0) = 0
      </Tex>
      <Member x={x + inner + (panel - inner - 12) / 2} y={y + TOP + 112} name="x e^{−x}" />
      <Member x={x + inner / 2} y={y + TOP + 112} name="e^{−x}" note="ψ(0) = 1" />
    </g>
  );
  const height = narrow ? 2 * HEIGHT + 20 : HEIGHT;
  return {
    height,
    content: (
      <>
        {line(0, 0)}
        {narrow ? half(0, HEIGHT + 20) : half(panel + gap, 0)}
      </>
    ),
  };
}

export function DomainNesting() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          Domains drawn as regions; their sizes mean nothing. On the half-line the function <i>e</i>
          <sup>
            −<i>x</i>
          </sup>{" "}
          can be acted on by the adjoint but not by the momentum operator, and no choice of domain closes that gap.
        </>
      }
    >
      <FigureCanvas
        label="Two set diagrams. For momentum on the whole line, the domain of p-hat and the domain of its adjoint are one set, H one of the real line, containing for example the Gaussian e to the minus x squared over two. For momentum on the half-line, the domain of p-hat, the functions that vanish at zero such as x e to the minus x, sits inside the larger domain of the adjoint, which also holds e to the minus x, a function equal to one at zero."
        draw={draw}
        widths={[350, 900]}
      />
    </Figure>
  );
}
