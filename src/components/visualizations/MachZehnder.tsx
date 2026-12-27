"use client";

import { useState } from "react";
import { Segmented, Slider } from "@/components/figure/controls";
import { DialMark } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Beam, Label, Tex } from "@/components/figure/marks";
import { BEAM, COLOR, STROKE } from "@/components/figure/spec";

/*
 * Ideal 50/50 beamsplitters and arms of equal length. With a phase δ in one arm
 * the output that continues the input's direction gets cos²(δ/2) of the light
 * and the other sin²(δ/2). The same phase in both arms is a factor common to
 * the two paths, so the split stays 1 and 0.
 */

type Where = "one" | "both";

const percent = (p: number) => `${Math.round(p * 100)}%`;
const degrees = (radians: number) => `${Math.round((radians * 180) / Math.PI)}°`;

const outline = { fill: COLOR.apparatus, stroke: COLOR.edge, strokeWidth: STROKE.outline, strokeLinejoin: "round" as const };

/** A mirror or a beamsplitter, both at 45 degrees, rising to the right. */
function mirror(x: number, y: number, half: number) {
  return (
    <path
      d={`M${x - half} ${y + half - 4}L${x + half - 4} ${y - half}L${x + half} ${y - half + 4}L${x - half + 4} ${y + half}Z`}
      {...outline}
    />
  );
}

function splitter(x: number, y: number, half: number) {
  return (
    <g>
      <rect x={x - half} y={y - half} width={2 * half} height={2 * half} {...outline} />
      <line x1={x - half} y1={y + half} x2={x + half} y2={y - half} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
    </g>
  );
}

export function MachZehnder() {
  const [delta, setDelta] = useState(Math.PI / 3);
  const [where, setWhere] = useState<Where>("one");
  const shift = where === "one" ? delta : 0;
  const right = Math.cos(shift / 2) ** 2;
  const up = Math.sin(shift / 2) ** 2;

  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 760);
    const x0 = Math.round((width - w) / 2);
    const bs1 = x0 + (narrow ? 72 : 130);
    const bs2 = x0 + (narrow ? w - 112 : w - 210);
    const top = narrow ? 96 : 100;
    const bottom = top + (narrow ? 150 : 180);
    const end = x0 + (narrow ? w - 56 : w - 92);
    const cap = top - (narrow ? 62 : 66);
    const full = narrow ? BEAM.narrow : BEAM.wide;
    const half = narrow ? 13 : 16;
    const mid = Math.round((bs1 + bs2) / 2);

    /* An output beam as wide as its share of the light; a thin line marks an
       empty port. */
    const out = (d: string, p: number) =>
      p >= 0.005 ? (
        <path d={d} fill="none" stroke={COLOR.ink} strokeWidth={Math.max(1, full * p)} />
      ) : (
        <path d={d} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35} />
      );
    const arm = (d: string) => <path d={d} fill="none" stroke={COLOR.ink} strokeWidth={full / 2} />;
    const shifter = (y: number) => <ApparatusRect x={mid - 9} y={y - 18} width={18} height={36} />;

    return {
      height: bottom + 58,
      content: (
        <>
          <Beam d={`M${x0} ${bottom}H${bs1}`} narrow={narrow} />
          {arm(`M${bs1} ${bottom}H${bs2}V${top}`)}
          {arm(`M${bs1} ${bottom}V${top}H${bs2}`)}
          {out(`M${bs2} ${top}H${end}`, right)}
          {out(`M${bs2} ${top}V${cap}`, up)}

          {splitter(bs1, bottom, half)}
          {splitter(bs2, top, half)}
          {mirror(bs2, bottom, half + 2)}
          {mirror(bs1, top, half + 2)}
          {shifter(top)}
          {where === "both" && shifter(bottom)}

          {/* The two detectors, one on each output. */}
          <path d={`M${end} ${top - 20}a20 20 0 0 1 0 40Z`} {...outline} />
          <path d={`M${bs2 - 20} ${cap}a20 20 0 0 1 40 0Z`} {...outline} />

          <Label x={x0} y={bottom - 14}>
            light in
          </Label>
          <Label x={bs1} y={bottom + half + 24} anchor="middle">
            {narrow ? "splitter 1" : "beamsplitter 1"}
          </Label>
          <Label x={bs2} y={bottom + half + 24} anchor="middle">
            mirror
          </Label>
          <Label x={bs1 - half - 8} y={top - 8} anchor="end">
            mirror
          </Label>
          <Label x={bs2 - 8} y={top + half + 22} anchor="end">
            {narrow ? "splitter 2" : "beamsplitter 2"}
          </Label>
          <Label x={mid} y={top - 28} anchor="middle">
            {where === "one" ? "phase shifter" : "two shifters"}
          </Label>

          <DialMark cx={mid} cy={Math.round((top + bottom) / 2) - 8} r={narrow ? 24 : 32} amplitude={{ re: Math.cos(delta), im: Math.sin(delta) }} />
          <Tex x={mid} y={Math.round((top + bottom) / 2) + (narrow ? 38 : 48)} anchor="middle">
            {`δ = ${degrees(delta)}`}
          </Tex>

          {/* On a phone both stand under the detector, clear of the upper labels. */}
          <Tex x={narrow ? end + 10 : end + 24} y={narrow ? top + 44 : top - 28} anchor="middle">
            {percent(right)}
          </Tex>
          <Tex x={end + 10} y={narrow ? top + 68 : top + 44} anchor="middle">
            {where === "one" ? "cos^2(δ/2)" : "all"}
          </Tex>
          {/* Beside the upper detector: to its right on a phone, where the left is taken. */}
          <Tex x={narrow ? bs2 + 26 : bs2 - 28} y={cap - 2} anchor={narrow ? "start" : "end"}>
            {percent(up)}
          </Tex>
          <Tex x={narrow ? bs2 + 26 : bs2 - 28} y={cap + 20} anchor={narrow ? "start" : "end"}>
            {where === "one" ? "sin^2(δ/2)" : "none"}
          </Tex>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The two arms play the part of |0⟩ and |1⟩, and the second beamsplitter changes the basis. A shifter in one arm makes δ a relative phase, and the light moves between the two outputs. The same shifter in both arms makes it a global phase, and nothing moves. Drawn for ideal 50/50 beamsplitters and arms of equal length; beam widths show the share of the light."
    >
      <FigureCanvas
        label={`A Mach-Zehnder interferometer. Light meets a first beamsplitter, travels two arms, each with one mirror, and recombines at a second beamsplitter with two detectors. ${
          where === "one" ? "A phase shifter in the upper arm" : "Equal phase shifters in both arms"
        } set δ = ${degrees(delta)}. The detector straight ahead gets ${percent(right)} of the light and the upper detector ${percent(up)}.`}
        draw={draw}
      />
      <div className="mt-3 flex flex-wrap items-end gap-x-10 gap-y-4 font-sans">
        <Segmented
          label="Where the phase shifter is"
          value={where}
          onChange={setWhere}
          options={[
            { value: "one", label: "In one arm" },
            { value: "both", label: "In both arms" },
          ]}
          className="w-full max-w-72"
        />
        <Slider
          label="Phase δ"
          value={delta}
          min={0}
          max={2 * Math.PI}
          step={Math.PI / 36}
          format={degrees}
          endLabels={["0°", "360°"]}
          onChange={setDelta}
          className="min-w-0 flex-[1_1_16rem]"
        />
      </div>
    </Figure>
  );
}
