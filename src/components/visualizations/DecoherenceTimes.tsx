"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { greek } from "@/components/figure/plot";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/*
 * Collisional decoherence times in seconds, for a spatial superposition as wide
 * as the object: M. Schlosshauer, "Quantum Decoherence", Phys. Rep. 831, 1
 * (2019), arXiv:1911.06282, Table 1. Exponents of ten: [dust grain, molecule].
 */
const ENVIRONMENTS = [
  { name: "Air at normal pressure", grain: -31, molecule: -19 },
  { name: "Photons at room temperature", grain: -18, molecule: 6 },
  { name: "Best laboratory vacuum", grain: -14, molecule: -2 },
  { name: "Cosmic background radiation", grain: 0, molecule: 24 },
] as const;

const RAISED = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
/* The unit is named on the axis, so the values stay short enough for a phone. */
const power = (exponent: number) =>
  exponent === 0
    ? "1"
    : `10${exponent < 0 ? "⁻" : ""}${[...String(Math.abs(exponent))].map((d) => RAISED[Number(d)]).join("")}`;

const [FROM, TO] = [-37, 30];
const ROW = 62;
const TOP = 8;
const HEIGHT = TOP + ENVIRONMENTS.length * ROW + 58;

function draw({ width }: Frame) {
  const x = (exponent: number) => 6 + ((exponent - FROM) / (TO - FROM)) * (width - 12);
  const axis = TOP + ENVIRONMENTS.length * ROW + 10;
  return {
    height: HEIGHT,
    content: (
      <>
        {ENVIRONMENTS.map(({ name, grain, molecule }, row) => {
          const top = TOP + row * ROW;
          const y = top + 48;
          return (
            <g key={name}>
              <Label x={6} y={top + 14}>
                {name}
              </Label>
              <line x1={6} x2={width - 6} y1={y} y2={y} stroke="var(--rule)" strokeWidth={STROKE.line} />
              <circle cx={x(grain)} cy={y} r={5.5} fill={COLOR.ink} />
              <circle cx={x(molecule)} cy={y} r={4.75} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
              {[grain, molecule].map((e) => (
                // No halo: nothing crosses these, and a halo on a raised digit paints over the 0 before it.
                <Label key={e} x={x(e)} y={y - 11} anchor="middle">
                  {greek(power(e))}
                </Label>
              ))}
            </g>
          );
        })}
        <line x1={6} x2={width - 6} y1={axis} y2={axis} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {[-30, -20, -10, 0, 10, 20].map((e) => (
          <g key={e}>
            <line x1={x(e)} x2={x(e)} y1={axis} y2={axis + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Label x={x(e)} y={axis + 24} anchor="middle" muted>
              {greek(power(e))}
            </Label>
          </g>
        ))}
        <Label x={width / 2} y={axis + 44} anchor="middle" muted>
          decoherence time in seconds, logarithmic
        </Label>
      </>
    ),
  };
}

export function DecoherenceTimes() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          Filled dots: a dust grain 10 μm across. Rings: a large molecule 10 nm across. Each is in a superposition of two
          places separated by its own size. Order-of-magnitude estimates of collisional decoherence from Table 1 of M.
          Schlosshauer, “Quantum Decoherence”, <i>Phys. Rep.</i> 831, 1 (2019).
        </>
      }
    >
      <FigureCanvas
        shrink
        label={`Estimated decoherence times on a logarithmic axis. ${ENVIRONMENTS.map(
          (e) => `${e.name}: dust grain 10^${e.grain} seconds, large molecule 10^${e.molecule} seconds.`,
        ).join(" ")}`}
        widths={[300, 640]}
        draw={draw}
      />
    </Figure>
  );
}
