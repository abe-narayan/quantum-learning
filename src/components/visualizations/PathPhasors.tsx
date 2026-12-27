"use client";

/**
 * Two path amplitudes of length 0.5 added tip to tail, as in the lesson's table.
 * The reader turns the second one and compares |ψ₁+ψ₂|² with |ψ₁|² + |ψ₂|².
 */
import { useState } from "react";
import { Handle, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const SIZE = 0.5;
const CLASSICAL = 2 * SIZE * SIZE;
/* |0.5 + 0.5 e^{iθ}|² = cos²(θ/2). */
const quantumAt = (radians: number) => Math.cos(radians / 2) ** 2;
const px = (value: number) => Math.round(value * 100) / 100;

export function PathPhasors() {
  const [degrees, setDegrees] = useState(90);
  const t = (degrees * Math.PI) / 180;
  const quantum = quantumAt(t);
  const words = `θ = ${degrees} degrees, quantum probability ${quantum.toFixed(2)}, classical ${CLASSICAL.toFixed(2)}`;

  const turn = (value: number) => setDegrees(((Math.round(value) % 360) + 360) % 360);

  const draw = ({ width, narrow }: Frame) => {
    /* The plane holds every end of ψ₂: x from −0.15 to 1.15, y from −0.62 to 0.62. */
    const planeWidth = narrow ? width : Math.min(width - 360, 480);
    const s = Math.min((planeWidth - 40) / 1.3, 250);
    const planeHeight = Math.round(1.24 * s) + 20;
    const height = narrow ? planeHeight + 140 : planeHeight;
    const o: Point = [px((planeWidth - 1.3 * s) / 2 + 0.15 * s), px(10 + 0.62 * s)];
    const at = (x: number, y: number): Point => [px(o[0] + x * s), px(o[1] - y * s)];

    const first = at(SIZE, 0);
    const end = at(SIZE + SIZE * Math.cos(t), SIZE * Math.sin(t));
    /* Which side of the real axis the triangle is on: 1 above, −1 below. */
    const side = Math.sin(t) >= -1e-9 ? 1 : -1;
    const flat = Math.abs(Math.sin(t)) < 0.12;
    /* When the arrows lie along one line, ψ₂ and the sum are drawn a little off it. */
    const shift2 = flat && Math.cos(t) < 0 ? -9 : 0;
    const shiftSum = flat ? 11 : 0;
    const off = (p: Point, dy: number): Point => [p[0], px(p[1] + dy)];
    const long = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 4;

    const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line, opacity: 0.35 };
    const arc = 30;
    const arcEnd: Point = [px(first[0] + arc * Math.cos(t)), px(first[1] - arc * Math.sin(t))];
    const [nx, ny] = [Math.sin(t), Math.cos(t)];
    const mid2: Point = [(first[0] + end[0]) / 2, (first[1] + end[1]) / 2];

    const bar = narrow
      ? { x: 10, y: planeHeight + 8, width: width - 20 }
      : { x: planeWidth + 20, y: o[1] - 64, width: width - planeWidth - 30 };
    const bars = [
      { name: "Classical", math: "|ψ_1|^2 + |ψ_2|^2", value: CLASSICAL, fill: COLOR.classical },
      { name: "Quantum", math: "|ψ_1 + ψ_2|^2", value: quantum, fill: COLOR.ink },
    ];

    return {
      height,
      content: (
        <g>
          <line x1={at(-0.15, 0)[0]} y1={o[1]} x2={at(1.15, 0)[0]} y2={o[1]} {...axis} />
          <line x1={o[0]} y1={at(0, 0.62)[1]} x2={o[0]} y2={at(0, -0.62)[1]} {...axis} />
          <Label x={at(1.15, 0)[0]} y={o[1] + 21} anchor="end" muted>
            Re
          </Label>
          <Label x={o[0] - 8} y={at(0, 0.62)[1] + 12} anchor="end" muted>
            Im
          </Label>
          {/* Every place the end of ψ₂ can reach. */}
          <circle cx={first[0]} cy={first[1]} r={px(SIZE * s)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35} />
          {degrees > 8 && degrees < 352 && (
            <path
              d={`M${first[0] + arc} ${first[1]}A${arc} ${arc} 0 ${degrees > 180 ? 1 : 0} 0 ${arcEnd[0]} ${arcEnd[1]}`}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
            />
          )}
          {degrees >= 30 && degrees <= 330 && (
            <Tex x={px(first[0] + (arc + 12) * Math.cos(t / 2))} y={px(first[1] - (arc + 12) * Math.sin(t / 2) + 6)} anchor="middle" halo="panel">
              θ
            </Tex>
          )}
          <Arrow from={o} to={first} color={COLOR.ink2} />
          {long(first, end) && <Arrow from={off(first, shift2)} to={off(end, shift2)} color={COLOR.ink2} />}
          {long(o, end) && <Arrow from={off(o, shiftSum)} to={off(end, shiftSum)} />}
          <circle cx={o[0]} cy={o[1]} r={3} fill={COLOR.ink} />

          <Tex x={px((o[0] + first[0]) / 2)} y={px(o[1] + (side > 0 && !flat ? 22 : -10))} anchor="middle" halo="panel">
            ψ_1
          </Tex>
          {/* Outside the triangle, a quarter turn from ψ₂. */}
          {flat ? (
            <Tex x={px(mid2[0])} y={px(mid2[1] + shift2 - 10)} anchor="middle" halo="panel">
              ψ_2
            </Tex>
          ) : (
            <Tex
              x={px(mid2[0] + nx * side * 18)}
              y={px(mid2[1] + ny * side * 18 + 6)}
              anchor={nx * side > 0.35 ? "start" : nx * side < -0.35 ? "end" : "middle"}
              halo="panel"
            >
              ψ_2
            </Tex>
          )}
          {long(o, end) && Math.hypot(end[0] - o[0], end[1] - o[1]) > 60 && (
            <Tex
              x={px((o[0] + end[0]) / 2 - (flat ? 0 : 8))}
              y={px((o[1] + end[1]) / 2 + (flat ? shiftSum + 22 : side > 0 ? -12 : 24))}
              anchor={flat ? "middle" : "end"}
              halo="panel"
            >
              ψ_1+ψ_2
            </Tex>
          )}
          <Handle
            axis="both"
            x={end[0]}
            y={end[1]}
            label="Relative phase of the second path"
            valueText={words}
            onMove={([x, y]) => turn((Math.atan2(first[1] - y, x - first[0]) * 180) / Math.PI)}
            onNudge={(dx, dy, fine) => turn(degrees + (dx - dy) * (fine ? 1 : 5))}
          />

          {bars.map((b, i) => {
            const y = bar.y + i * 62;
            return (
              <g key={b.name}>
                <Label x={bar.x} y={y + 16}>
                  {b.name}
                </Label>
                <Tex x={bar.x + 84} y={y + 16}>
                  {b.math}
                </Tex>
                <Label x={bar.x + bar.width} y={y + 16} anchor="end">
                  <tspan fontWeight={600}>{b.value.toFixed(2)}</tspan>
                </Label>
                <rect x={bar.x} y={y + 26} width={px(bar.width * b.value)} height={16} fill={b.fill} />
                <rect x={bar.x} y={y + 26} width={bar.width} height={16} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
              </g>
            );
          })}
          <Label x={bar.x} y={bar.y + 122} muted>
            0
          </Label>
          <Label x={bar.x + bar.width} y={bar.y + 122} anchor="end" muted>
            1
          </Label>
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The two path amplitudes of the table, each 0.5 long, added tip to tail. Drag the end of the second one, or use the slider. The length of the sum, squared, is the quantum probability, and the classical sum of squares never moves."
    >
      <FigureCanvas
        role="group"
        label={`Two arrows of length 0.5 added tip to tail in the complex plane. ${words}.`}
        draw={draw}
      />
      <Slider
        label="Relative phase θ"
        className="mt-4 max-w-md font-sans"
        value={degrees}
        min={0}
        max={360}
        step={5}
        unit="°"
        endLabels={["0°", "360°"]}
        onChange={setDegrees}
      />
    </Figure>
  );
}
