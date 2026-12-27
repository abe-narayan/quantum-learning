"use client";

import { useState } from "react";
import { Segmented, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ArrowHead, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/*
 * Spin-1/2 atoms prepared as |0⟩, sent through a magnet whose axis n is turned
 * by θ from the vertical. The two spots lie along n, and the Born rule gives
 * cos²(θ/2) for the spot toward N and sin²(θ/2) for the one toward S.
 */

const px = (value: number) => Math.round(value * 100) / 100;
const percent = (p: number) => `${Math.round(p * 100)}%`;
const outline = { stroke: COLOR.edge, strokeWidth: STROKE.outline, strokeLinejoin: "round" as const };

export function MagnetBasis() {
  const [degrees, setDegrees] = useState(60);
  const theta = (degrees * Math.PI) / 180;
  const p0 = Math.cos(theta / 2) ** 2;
  const p1 = 1 - p0;
  const [first, second] = degrees === 0 ? ["|0⟩", "|1⟩"] : degrees === 90 ? ["|+⟩", "|−⟩"] : ["|e_0⟩", "|e_1⟩"];
  /* The same two kets for running text, which has no TeX subscripts. */
  const [one, two] = [first.replace("_0", "₀"), second.replace("_1", "₁")];

  const draw = ({ width, narrow }: Frame) => {
    const R = narrow ? 112 : 140;
    const cx = Math.round(width / 2);
    const cy = R + 50;
    const apart = R * 0.42;
    const spot = R * 0.17;
    /* Distance along n from the centre, turned θ from the vertical toward the right. */
    const along = (d: number, side = 0): Point => [
      px(cx + d * Math.sin(theta) + side * Math.cos(theta)),
      px(cy - d * Math.cos(theta) + side * Math.sin(theta)),
    ];
    const poly = (points: readonly Point[]) => `M${points.map((p) => p.join(" ")).join("L")}Z`;

    /* A pole piece outside the screen: knife-edged N above, grooved S below. */
    const north = poly([along(R + 34, -34), along(R + 34, 34), along(R + 18, 34), along(R + 4, 0), along(R + 18, -34)]);
    const south = poly([
      along(-(R + 34), -34),
      along(-(R + 34), 34),
      along(-(R + 6), 34),
      along(-(R + 6), 13),
      along(-(R + 16), 13),
      along(-(R + 16), -13),
      along(-(R + 6), -13),
      along(-(R + 6), -34),
    ]);
    const nName = along(R + 22);
    const sName = along(-(R + 25));

    const atoms = (p: number, sign: 1 | -1, color: string, ket: string) => {
      const at = along(sign * apart);
      /* Percentages stand beside the spot, clear of the axis. */
      const beside = along(sign * apart, spot + 30);
      const other = along(sign * apart, -(spot + 26));
      return (
        <g>
          {p >= 0.001 ? (
            <circle cx={at[0]} cy={at[1]} r={px(Math.max(2.5, spot * Math.sqrt(p)))} fill={color} {...outline} />
          ) : (
            <circle cx={at[0]} cy={at[1]} r={3} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          )}
          <Tex x={beside[0]} y={beside[1] + 6} anchor="middle" halo="panel">
            {percent(p)}
          </Tex>
          <Tex x={other[0]} y={other[1] + 6} anchor="middle" halo="panel">
            {ket}
          </Tex>
        </g>
      );
    };

    const radius = R * 0.72;
    const arcEnd: Point = [px(cx + radius * Math.sin(theta)), px(cy - radius * Math.cos(theta))];
    const before: Point = [px(cx + radius * Math.sin(theta - 0.16)), px(cy - radius * Math.cos(theta - 0.16))];

    return {
      height: 2 * cy,
      content: (
        <>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={cx} y1={cy} x2={cx} y2={cy - R} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.5} />
          <line
            x1={along(R + 4)[0]}
            y1={along(R + 4)[1]}
            x2={along(-(R + 16))[0]}
            y2={along(-(R + 16))[1]}
            stroke={COLOR.ink}
            strokeWidth={STROKE.line}
            strokeDasharray={LEVEL_DASH}
          />
          <path d={north} fill={COLOR.apparatus} {...outline} />
          <path d={south} fill={COLOR.apparatus} {...outline} />
          <Label x={nName[0]} y={nName[1] + 5.5} anchor="middle" color={COLOR.edge}>
            N
          </Label>
          <Label x={sName[0]} y={sName[1] + 5.5} anchor="middle" color={COLOR.edge}>
            S
          </Label>
          {degrees >= 15 && (
            <>
              <path
                d={`M${cx} ${cy - radius}A${radius} ${radius} 0 0 1 ${arcEnd[0]} ${arcEnd[1]}`}
                fill="none"
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <ArrowHead from={before} tip={arcEnd} />
              <Tex
                x={px(cx + (radius + 14) * Math.sin(theta / 2))}
                y={px(cy - (radius + 14) * Math.cos(theta / 2) + 6)}
                anchor="middle"
                halo="panel"
              >
                θ
              </Tex>
            </>
          )}
          {atoms(p0, 1, COLOR.zero, first)}
          {atoms(p1, -1, COLOR.one, second)}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The screen seen from behind the magnet, for atoms prepared as |0⟩. Turning the magnet by θ measures in another basis, with its own two answers. Spot area shows each probability; the separation of the spots is exaggerated."
    >
      <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
        <div className="min-w-0 flex-[1_1_300px]">
          <FigureCanvas
            label={`A magnet turned ${degrees} degrees from the vertical around a round screen. Along its axis are two spots: ${one} with probability ${percent(p0)} toward the north pole, and ${two} with probability ${percent(p1)} toward the south pole.`}
            widths={[320, 420]}
            draw={draw}
          />
        </div>
        <div className="w-full font-sans sm:w-72">
          <Segmented
            label="Preset magnet angle"
            value={degrees === 0 ? "z" : degrees === 90 ? "x" : "other"}
            onChange={(v) => setDegrees(v === "x" ? 90 : 0)}
            options={[
              { value: "z", label: "Z basis, 0°" },
              { value: "x", label: "X basis, 90°" },
            ]}
          />
          <Slider
            label="Magnet angle θ"
            value={degrees}
            min={0}
            max={180}
            step={5}
            unit="°"
            endLabels={["0°", "180°"]}
            onChange={setDegrees}
            className="mt-4"
          />
          <p className="small mt-4">
            {one}: cos²(θ/2) = {percent(p0)}
            <br />
            {two}: sin²(θ/2) = {percent(p1)}
          </p>
        </div>
      </div>
    </Figure>
  );
}
