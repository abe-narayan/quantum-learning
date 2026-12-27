"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * The stages, warm to cold. The temperatures are the ones the Cryogenic Systems
 * lesson gives. `plate` is half the plate's width in the phone drawing.
 */
const STAGES = [
  { y: 36, plate: 62, temp: "300 K", detail: "room temperature, wiring" },
  { y: 114, plate: 54, temp: "about 50 K", detail: "pulse tube: outer shield" },
  { y: 192, plate: 48, temp: "about 4 K", detail: "amplifier, attenuators" },
  { y: 286, plate: 42, temp: "0.7–1 K, still", detail: "³He is distilled here" },
  { y: 364, plate: 40, temp: "100 mK, cold plate", detail: "attenuators, filters" },
  { y: 442, plate: 40, temp: "10–20 mK", detail: "mixing chamber" },
];

const wire = { fill: "none", stroke: COLOR.ink, strokeWidth: STROKE.line } as const;
const part = { fill: COLOR.apparatus, stroke: COLOR.edge, strokeWidth: STROKE.outline } as const;
const vessel = { fill: COLOR.ground, stroke: COLOR.ink, strokeWidth: STROKE.outline } as const;

function draw({ narrow }: Frame) {
  const k = narrow ? 1 : 1.8;
  const cx = narrow ? 68 : 170;
  const labels = narrow ? 152 : 340;
  const bottom = 528;
  // A can hanging from a plate, closed underneath.
  const can = (half: number, top: number, end: number) => <path d={`M${cx - half} ${top}V${end}H${cx + half}V${top}`} {...wire} />;

  return {
    height: 548,
    content: (
      <>
        {/* Nested shields: 300 K vacuum can, then 50 K, 4 K and still. */}
        {can(STAGES[0].plate * k, STAGES[0].y, bottom + 14)}
        {can(STAGES[1].plate * k, STAGES[1].y, bottom + 4)}
        {can(STAGES[2].plate * k, STAGES[2].y, bottom - 6)}
        {can(STAGES[3].plate * k, STAGES[3].y, bottom - 16)}

        {/* Two coax lines down to the chip. */}
        <path d={`M${cx - 16} 8V478M${cx + 16} 8V478`} {...wire} />

        {STAGES.map((stage) => (
          <g key={stage.temp}>
            <rect x={cx - stage.plate * k} y={stage.y - 5} width={2 * stage.plate * k} height={10} {...part} />
            <line x1={cx + stage.plate * k + 3} y1={stage.y} x2={labels - 5} y2={stage.y} {...wire} opacity={0.6} />
            <text x={labels} y={stage.y - 4} fontWeight={600}>
              {stage.temp}
            </text>
            <Label x={labels} y={stage.y + 18}>
              {stage.detail}
            </Label>
          </g>
        ))}

        {/* 4 K: the amplifier on the way up, an attenuator on the way down. */}
        <path d={`M${cx + 16} 212L${cx + 28} 232H${cx + 4}Z`} {...part} />
        <rect x={cx - 24} y={210} width={16} height={24} {...part} />
        {/* Still: the pot that helium-3 boils out of. */}
        <rect x={cx - 26} y={300} width={52} height={28} {...vessel} />
        <line x1={cx - 26} y1={316} x2={cx + 26} y2={316} {...wire} />
        {/* Cold plate. */}
        <rect x={cx - 24} y={380} width={16} height={24} {...part} />
        {/* Mixing chamber, with the chip mounted under it. */}
        <rect x={cx - 26} y={447} width={52} height={28} {...vessel} />
        <line x1={cx - 26} y1={461} x2={cx + 26} y2={461} {...wire} />
        <rect x={cx - 20} y={478} width={40} height={20} {...vessel} fill={COLOR.fill2} />
        <line x1={cx + 20} y1={488} x2={labels - 5} y2={488} {...wire} opacity={0.6} />
        <Label x={labels} y={493}>
          qubit chip
        </Label>
      </>
    ),
  };
}

/** A cross-section of a dry dilution refrigerator: its plates, shields and what hangs on them. */
export function DilutionRefrigeratorDiagram() {
  return (
    <Figure caption="A dry dilution refrigerator from the side, warmest at the top. Each plate is colder than the one above it, and the outlines are the nested cans that keep warmer radiation away from the colder stages. Schematic: heights, widths and the number of wires are not to scale.">
      <FigureCanvas
        widths={[350, 640]}
        label="Six plates stacked from warm to cold, joined by coax lines and wrapped in nested cans: 300 K room temperature, about 50 K with the outer radiation shield, about 4 K with an amplifier and attenuators, the still at 0.7 to 1 K where helium-3 is distilled out, the cold plate at 100 mK with attenuators and filters, and the mixing chamber at 10 to 20 mK with the qubit chip mounted beneath it."
        draw={draw}
      />
    </Figure>
  );
}
