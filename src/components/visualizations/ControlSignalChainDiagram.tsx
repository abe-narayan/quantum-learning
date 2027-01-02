"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ArrowHead, Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { Capacitor, Meander } from "./DispersiveReadoutDiagram";

const wire = { fill: "none", stroke: COLOR.ink, strokeWidth: STROKE.outline } as const;
/* Instruments are yellow with their outline. */
const part = { fill: COLOR.apparatus, stroke: COLOR.edge, strokeWidth: STROKE.outline } as const;

/* The temperature stages that carry something in these lines, top to bottom. */
const STAGES = [
  { top: 0, temp: "300 K", name: "room temperature", labelY: 118 },
  { top: 150, temp: "4 K", name: "pulse-tube stage" },
  { top: 250, temp: "0.1 K", name: "cold plate" },
  { top: 340, temp: "15 mK", name: "mixing chamber" },
];

function Box({ x, y, lines }: { x: number; y: number; lines: string[] }) {
  return (
    <g>
      <rect x={x - 49} y={y} width={98} height={48} {...part} />
      {lines.map((line, i) => (
        <Label key={line} x={x} y={y + (lines.length === 1 ? 29 : 20 + i * 20)} anchor="middle" color={COLOR.edge}>
          {line}
        </Label>
      ))}
    </g>
  );
}

/** A resistor in a box: it weakens whatever passes. */
function Attenuator({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 10} y={y - 15} width={20} height={30} {...part} />
      <path d={`M${x} ${y - 12}l5 3-10 5 10 5-10 5 10 5-5 1`} fill="none" stroke={COLOR.edge} strokeWidth={1.4} />
    </g>
  );
}

/** A triangle pointing the way the signal goes (here, up). */
function Amplifier({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y - 16}L${x + 16} ${y + 12}H${x - 16}Z`} {...part} strokeLinejoin="round" />;
}

/** A one-way valve for microwaves. */
function Isolator({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={15} {...part} />
      <path d={`M${x} ${y + 9}V${y - 8}M${x - 5} ${y - 3}L${x} ${y - 9}L${x + 5} ${y - 3}`} fill="none" stroke={COLOR.edge} strokeWidth={STROKE.outline} />
    </g>
  );
}

function draw({ width, narrow }: Frame) {
  // The drive line, the probe line and the line back.
  const drive = narrow ? 52 : 210;
  const probe = narrow ? 154 : 360;
  const back = narrow ? 290 : 540;
  const resonator = Math.round((probe + back) / 2);
  const feed = 462;
  const qubit = 560;

  return {
    height: 620,
    content: (
      <>
        {STAGES.map((stage, i) => (
          <g key={stage.temp}>
            {i > 0 && <line x1={0} y1={stage.top} x2={width} y2={stage.top} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35} />}
            <text x={0} y={stage.labelY ?? stage.top + 22} fontWeight={600}>
              {stage.temp}
            </text>
            {!narrow && (
              <Label x={0} y={(stage.labelY ?? stage.top + 22) + 22} muted>
                {stage.name}
              </Label>
            )}
          </g>
        ))}

        {/* The chip, then the lines, then the instruments on them. */}
        <rect x={drive + 26} y={440} width={back + (narrow ? 34 : 60) - drive - 26} height={158} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <Label x={drive + 34} y={462} muted>
          chip
        </Label>

        <path d={`M${drive} 56V${qubit}H${resonator - 42}M${resonator - 34} ${qubit}H${resonator - 18}`} {...wire} />
        <Capacitor x={resonator - 38} y={qubit} flat />
        <path d={`M${probe} 56V${feed}H${back}V56`} {...wire} />
        <path d={`M${resonator} ${feed}v8`} {...wire} />
        <Capacitor x={resonator} y={feed + 12} />
        <path d={`M${resonator} ${feed + 16}v6`} {...wire} />
        <Meander x={resonator} top={feed + 22} />
        <path d={`M${resonator} ${feed + 70}v6M${resonator} ${feed + 84}V${qubit - 18}`} {...wire} />
        <Capacitor x={resonator} y={feed + 80} />
        <circle cx={resonator} cy={qubit} r={18} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <Label x={resonator + 26} y={qubit + 6}>
          qubit
        </Label>
        <Label x={resonator - 26} y={feed + 52} anchor="end">
          resonator
        </Label>

        {[drive, probe].map((x) => (
          <g key={x}>
            <ArrowHead from={[x, 60]} tip={[x, 124]} />
            <ArrowHead from={[x, 60]} tip={[x, 418]} />
            <Attenuator x={x} y={200} />
            <Attenuator x={x} y={296} />
            <Attenuator x={x} y={390} />
          </g>
        ))}
        <ArrowHead from={[back, 450]} tip={[back, 418]} />
        <ArrowHead from={[back, 250]} tip={[back, 236]} />
        <ArrowHead from={[back, 90]} tip={[back, 66]} />
        <Isolator x={back} y={386} />
        <Amplifier x={back} y={202} />
        <Amplifier x={back} y={112} />

        <Box x={drive} y={8} lines={["AWG and", "mixer"]} />
        <Box x={probe} y={8} lines={["probe tone", "source"]} />
        <Box x={back} y={8} lines={["digitizer"]} />

        <Label x={drive + 8} y={84}>
          drive
        </Label>
        <Label x={probe + 8} y={84}>
          probe
        </Label>
        <Label x={back - 8} y={84} anchor="end">
          {narrow ? "return" : "signal back"}
        </Label>
        <Label x={drive + (narrow ? 8 : 16)} y={narrow ? 236 : 205}>
          attenuator
        </Label>
        <Label x={back - 24} y={116} anchor="end">
          amplifier
        </Label>
        <Label x={back - 24} y={206} anchor="end">
          HEMT amp
        </Label>
        <Label x={back - 24} y={382} anchor="end">
          isolator,
        </Label>
        <Label x={back - 24} y={402} anchor="end">
          one way
        </Label>
      </>
    ),
  };
}

/**
 * The drive and readout lines from the room-temperature electronics down to the
 * chip and back, at the stage each part sits on.
 */
export function ControlSignalChainDiagram() {
  return (
    <Figure caption="Pulses go down the left line to the qubit. The probe tone goes down the middle line, passes the readout resonator, and what comes back goes up the right line through a one-way isolator and two amplifiers, the first of them a low-noise HEMT (high-electron-mobility transistor) at 4 K. Schematic: stages with no part shown here (50 K and the still) are left out, and real lines carry more filters and isolators.">
      <FigureCanvas
        shrink
        widths={[350, 640]}
        label="Three lines through a fridge, warmest at the top. The drive line runs from an arbitrary waveform generator and mixer through attenuators at 4 K, the cold plate and the mixing chamber to the qubit. The probe line runs from a source through the same kinds of attenuator to the chip's feedline. The signal comes back from the feedline up through an isolator at the mixing chamber, a HEMT amplifier at 4 K and a room-temperature amplifier to a digitizer. On the chip, the readout resonator sits between the feedline and the qubit."
        draw={draw}
      />
    </Figure>
  );
}
