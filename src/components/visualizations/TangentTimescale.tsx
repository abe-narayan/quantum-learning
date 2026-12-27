"use client";

import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, formatValue, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/*
 * A qubit with H = (ħω/2)X starting in |0⟩, and A = Z. Then ⟨Z⟩ = cos ωt,
 * ΔZ = |sin ωt| and ΔE = ħω/2, so Δt_Z = ΔZ/|d⟨Z⟩/dt| = 1/ω at every
 * instant. Time is plotted as ωt.
 */

const MIN = 0.3;
const MAX = 2.1;
const spread = (t: number) => Math.abs(Math.sin(t));

export function TangentTimescale() {
  const [t, setT] = useState(0.9);
  const mean = Math.cos(t);
  const delta = spread(t);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 320 : 360;
    const plot = plotFrame({
      width,
      height,
      x: { name: "time t, in units of 1/ω", domain: [0, Math.PI], ticks: [0, 1, 2, 3] },
      y: { name: "value of Z", domain: [-1.5, 1.5], ticks: [-1, 0, 1] },
    });
    const samples = Array.from({ length: 121 }, (_, i) => (i / 120) * Math.PI);
    const band = [
      ...samples.map((s) => `${plot.x(s).toFixed(1)} ${plot.y(Math.cos(s) + spread(s)).toFixed(1)}`),
      ...[...samples].reverse().map((s) => `${plot.x(s).toFixed(1)} ${plot.y(Math.cos(s) - spread(s)).toFixed(1)}`),
    ];
    const x0 = plot.x(t);
    const x1 = plot.x(t + 1);
    const y0 = plot.y(mean);
    const y1 = plot.y(mean - delta);
    const tangent = (s: number) => mean - Math.sin(t) * (s - t);

    return {
      height,
      content: (
        <>
          <path d={`M${band.join("L")}Z`} fill={COLOR.fill} />
          <Axes plot={plot} />
          <Curve plot={plot} data={Math.cos} />
          <Curve plot={plot} data={tangent} from={Math.max(0, t - 0.3)} to={Math.min(Math.PI, t + 1.25)} dashed />
          <line x1={x1} x2={x1} y1={y1} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          {y1 - y0 > 24 && <Arrow from={[x0, y0]} to={[x0, y1]} width={STROKE.line} both />}
          <Arrow from={[x0, y1]} to={[x1, y1]} width={STROKE.line} both />
          <Tex x={x0 - 8} y={(y0 + y1) / 2 + 6} anchor="end" halo="panel">
            ΔZ
          </Tex>
          <Tex x={(x0 + x1) / 2} y={y1 + 22} anchor="middle" halo="panel">
            Δt = 1/ω
          </Tex>
          <Tex x={plot.x(2.75)} y={plot.y(Math.cos(2.75)) + 24} anchor="middle" halo="panel">
            ⟨Z⟩
          </Tex>
          <Label x={plot.x(1.45)} y={plot.y(1.32)} anchor="middle">
            {narrow ? "shaded: mean ± spread" : "shaded: the mean plus and minus one spread"}
          </Label>
          <Handle
            x={x0}
            y={y0}
            axis="x"
            label="Instant on the curve"
            value={t}
            min={MIN}
            max={MAX}
            step={0.05}
            valueText={`omega t = ${t.toFixed(2)}, spread of Z ${delta.toFixed(2)}`}
            fromPoint={([px]) => plot.x.invert(px)}
            onChange={setT}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Drag the point along the curve. The dashed tangent is how fast the mean is moving at that instant, and Δt is how long it would take, at that rate, to move by one current spread. The spread and the slope shrink and grow together, so Δt stays at 1/ω. A qubit precessing about one axis is the simplest case. For this state and A = Z, the energy-time bound below holds with equality."
    >
      <FigureCanvas
        label={`The mean of Z against time for a precessing qubit, a cosine falling from 1 to minus 1, inside a shaded band one spread either side. At omega t ${t.toFixed(2)} a tangent line drops by one spread, ${delta.toFixed(2)}, over a time of exactly 1 divided by omega.`}
        draw={draw}
        role="group"
      />
      <Readouts
        className="mt-4 max-w-sm font-sans"
        items={[
          { label: "Spread ΔZ", value: formatValue(delta, 2) },
          { label: "Rate |d⟨Z⟩/dt|, per 1/ω", value: formatValue(delta, 2) },
          { label: "Their ratio Δt, in 1/ω", value: "1.00" },
        ]}
      />
    </Figure>
  );
}
