"use client";

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Tex, Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const DEGREES = ["1", "2", "3", "4"] as const;
type Degree = (typeof DEGREES)[number];

const BOX = { width: 38, height: 34 };
const INPUT_LANE = 62;
const OUTPUT_LANE = 162;

/* The gates in time order: a phase, then U and U† in turn with a phase after
   each. The last factor of the product is applied first. */
const draw =
  (degree: number) =>
  ({ width }: Frame) => {
    const left = 4;
    // Spacing is fixed by the longest sequence, so the gates do not move.
    const step = (width - left - BOX.width - 6) / 4;
    const centre = (j: number) => left + BOX.width / 2 + j * step;
    const lane = (j: number) => (j % 2 === 0 ? INPUT_LANE : OUTPUT_LANE);
    const phases = Array.from({ length: degree + 1 }, (_, j) => j);
    return {
      height: 214,
      content: (
        <>
          {[INPUT_LANE, OUTPUT_LANE].map((y) => (
            <line key={y} x1={left} x2={width - 4} y1={y} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          ))}
          <Label x={left} y={18}>
            input plane
          </Label>
          <Tex x={left + 94} y={18}>
            ℋ_i
          </Tex>
          <Label x={left} y={208}>
            output plane
          </Label>
          <Tex x={left + 105} y={208}>
            ℋ̃_i
          </Tex>
          {phases.slice(1).map((j) => {
            const down = j % 2 === 1;
            const from = [centre(j - 1) + BOX.width / 2 - 6, lane(j - 1) + ((down ? 1 : -1) * BOX.height) / 2] as const;
            const to = [centre(j) - BOX.width / 2 + 6, lane(j) - ((down ? 1 : -1) * BOX.height) / 2] as const;
            return (
              <g key={j}>
                <Arrow from={from} to={to} />
                <Tex x={(from[0] + to[0]) / 2 + 8} y={(INPUT_LANE + OUTPUT_LANE) / 2 + 6} halo="ground">
                  {down ? "U" : "U^†"}
                </Tex>
              </g>
            );
          })}
          {phases.map((j) => (
            <g key={j}>
              <rect
                x={centre(j) - BOX.width / 2}
                y={lane(j) - BOX.height / 2}
                width={BOX.width}
                height={BOX.height}
                fill={COLOR.ground}
                stroke={COLOR.ink}
                strokeWidth={STROKE.outline}
              />
              <Tex x={centre(j)} y={lane(j) + 6} anchor="middle">
                {`θ_${degree - j}`}
              </Tex>
            </g>
          ))}
        </>
      ),
    };
  };

/** The path of one singular value's state through a QSVT sequence of degree 1 to 4. */
export function QsvtPlanePath() {
  const [degree, setDegree] = useState<Degree>("4");
  const d = Number(degree);
  const even = d % 2 === 0;
  return (
    <Figure
      panel
      className="not-prose"
      caption="One singular value's pair of planes, with time running to the right. Each box is a projector-controlled phase. Every other singular value has its own pair and follows the same path at the same time, through the same gates. The planes are drawn as lines; the state inside each plane is not shown."
    >
      <Segmented
        label="Degree d of the sequence"
        className="mb-4 max-w-sm grid-cols-4"
        options={DEGREES.map((value) => ({ value, label: `d = ${value}` }))}
        value={degree}
        onChange={setDegree}
      />
      <FigureCanvas
        label={`A degree ${d} sequence between an input plane and an output plane. It starts with a phase in the input plane, then ${d} crossings, alternately by U down to the output plane and by U dagger back up, each followed by a phase. It ends in the ${even ? "input" : "output"} plane.`}
        widths={[310, 900]}
        draw={draw(d)}
      />
      <p className="mt-3 font-serif text-t2" aria-live="polite">
        {even ? "Even d ends back in the input plane, so the block is " : "Odd d ends in the output plane, so the block is "}
        <span className="whitespace-nowrap">
          Σ<sub>i</sub> <i>P</i>(<i>σ</i>
          <sub>i</sub>) |{even ? <i>v</i> : <i>u</i>}
          <sub>i</sub>⟩⟨<i>v</i>
          <sub>i</sub>|.
        </span>
      </p>
    </Figure>
  );
}
