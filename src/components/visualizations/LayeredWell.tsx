"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex } from "@/components/figure/marks";
import { COLOR, EXTENSION_OPACITY, STROKE } from "@/components/figure/spec";

function draw({ width }: Frame) {
  const left = 6;
  const right = width - 6;
  const half = width * 0.15;
  const wallLeft = width / 2 - half;
  const wallRight = width / 2 + half;
  const layers = [
    { from: left, to: wallLeft, name: "AlGaAs", fill: COLOR.fill },
    { from: wallLeft, to: wallRight, name: "GaAs", fill: "none" },
    { from: wallRight, to: right, name: "AlGaAs", fill: COLOR.fill },
  ];
  const top = 8;
  const bottom = 80;
  const high = 144;
  const low = 222;
  const depthAt = wallRight + (right - wallRight) * 0.3;

  return {
    height: 290,
    content: (
      <>
        {layers.map((l) => (
          <g key={l.from}>
            <rect
              x={l.from}
              y={top}
              width={l.to - l.from}
              height={bottom - top}
              fill={l.fill}
              stroke={COLOR.ink}
              strokeWidth={STROKE.outline}
            />
            <Label x={(l.from + l.to) / 2} y={(top + bottom) / 2 + 5.5} anchor="middle">
              {l.name}
            </Label>
          </g>
        ))}
        {[wallLeft, wallRight].map((x) => (
          <line key={x} x1={x} y1={bottom} x2={x} y2={high} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
        ))}
        {/* On a phone the name reaches the wall's guide line, so it breaks the line. */}
        <Label x={left} y={high - 30} muted halo="ground">
          conduction-band edge
        </Label>
        <path
          d={`M${left} ${high}H${wallLeft}V${low}H${wallRight}V${high}H${right}`}
          fill="none"
          stroke={COLOR.ink}
          strokeWidth={STROKE.curve}
        />
        <Tex x={left} y={high - 9}>
          V = 0
        </Tex>
        <line x1={wallRight} y1={low} x2={depthAt + 10} y2={low} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
        <Arrow from={[depthAt, high]} to={[depthAt, low]} width={STROKE.line} both />
        <Tex x={depthAt + 8} y={(high + low) / 2 + 6}>
          V_0
        </Tex>
        <Tex x={wallLeft} y={low + 24} anchor="middle">
          −a
        </Tex>
        <Tex x={wallRight} y={low + 24} anchor="middle">
          a
        </Tex>
        <Arrow from={[width / 2 - 40, 262]} to={[width / 2 + 40, 262]} width={STROKE.line} />
        <Tex x={width / 2 + 48} y={268}>
          x
        </Tex>
        <Label x={width / 2} y={284} anchor="middle" muted>
          across the layers
        </Label>
      </>
    ),
  };
}

/** A GaAs layer between AlGaAs layers, and the well a conduction electron meets. */
export function LayeredWell() {
  return (
    <Figure
      className="not-prose"
      caption="Above, a thin layer of gallium arsenide between two layers of aluminum gallium arsenide, in cross-section. Below, the potential a conduction electron meets along x. Schematic: the layers are not to scale, the interfaces are drawn perfectly sharp, and the change in the electron's effective mass between the two materials is left out."
    >
      <FigureCanvas
        label="Three layers side by side, AlGaAs, GaAs and AlGaAs, above a graph of the conduction-band edge. The edge is at zero in both AlGaAs layers and drops by V0 across the GaAs layer, from x = −a to x = a, forming a square well."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
