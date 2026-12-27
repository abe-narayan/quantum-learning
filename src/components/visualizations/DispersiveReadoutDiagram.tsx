"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ArrowHead, Label } from "@/components/figure/marks";
import { COLOR, STROKE, TEXT } from "@/components/figure/spec";

const wire = { fill: "none", stroke: COLOR.ink, strokeWidth: STROKE.outline } as const;

/** A coupling capacitor in a vertical wire (or a horizontal one with `flat`), centred on (x, y). */
export function Capacitor({ x, y, flat = false }: { x: number; y: number; flat?: boolean }) {
  return flat ? (
    <path d={`M${x - 4} ${y - 10}v20M${x + 4} ${y - 10}v20`} {...wire} strokeWidth={STROKE.curve} />
  ) : (
    <path d={`M${x - 10} ${y - 4}h20M${x - 10} ${y + 4}h20`} {...wire} strokeWidth={STROKE.curve} />
  );
}

/** A meandering resonator from (x, top) down to (x, top + 48). */
export function Meander({ x, top }: { x: number; top: number }) {
  return <path d={`M${x} ${top}v8h-18v11h36v11h-36v11h18v7`} {...wire} strokeLinejoin="round" />;
}

/* Math inside a Barlow label. */
const serif = { fontFamily: "var(--serif)", fontSize: TEXT.math } as const;

function draw({ width, narrow }: Frame) {
  const x = narrow ? 56 : Math.round(width * 0.34);
  const text = x + 36;
  const feed = 40;
  const shifted = (sign: string, ket: "0" | "1") => (
    <>
      <tspan style={serif} fontStyle="italic">
        f
      </tspan>
      <tspan style={serif} fontSize={13} dy={4}>
        r
      </tspan>
      <tspan style={serif} dy={-4}>{` ${sign} χ`}</tspan>
      {" when the qubit is "}
      <tspan style={serif} fill={ket === "0" ? COLOR.zero : COLOR.one}>{`|${ket}⟩`}</tspan>
    </>
  );

  return {
    height: 238,
    content: (
      <>
        <line x1={0} y1={feed} x2={width} y2={feed} {...wire} />
        <ArrowHead from={[0, feed]} tip={[narrow ? 30 : x / 2, feed]} />
        <ArrowHead from={[0, feed]} tip={[width - 20, feed]} />
        <Label x={0} y={feed - 16}>
          probe tone in
        </Label>
        <Label x={width} y={feed - 16} anchor="end">
          on to the amplifiers
        </Label>

        <path d={`M${x} ${feed}v14`} {...wire} />
        <Capacitor x={x} y={feed + 18} />
        <path d={`M${x} ${feed + 22}v18`} {...wire} />
        <Label x={text} y={feed + 23} muted>
          coupling capacitor
        </Label>

        <Meander x={x} top={feed + 40} />
        <text x={text} y={feed + 54} fontWeight={600}>
          readout resonator
        </text>
        <text x={text} y={feed + 77}>
          {shifted("+", "0")}
        </text>
        <text x={text} y={feed + 100}>
          {shifted("−", "1")}
        </text>

        <path d={`M${x} ${feed + 88}v24`} {...wire} />
        <Capacitor x={x} y={feed + 116} />
        <path d={`M${x} ${feed + 120}v32`} {...wire} />
        <Label x={text} y={feed + 130} muted>
          weak, far from resonance
        </Label>

        <circle cx={x} cy={feed + 172} r={20} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <path d={`M${x - 10} ${feed + 179}h20M${x - 10} ${feed + 166}h20`} {...wire} />
        <text x={text} y={feed + 172} fontWeight={600}>
          qubit
        </text>
        <Label x={text} y={feed + 194} muted>
          no wire to the signal line
        </Label>
      </>
    ),
  };
}

/**
 * Dispersive readout as a circuit: the feedline carries the probe tone past a
 * resonator, and only the resonator is coupled to the qubit.
 */
export function DispersiveReadoutDiagram() {
  return (
    <Figure
      caption="The probe tone travels along the feedline and only ever meets the resonator. The qubit sits one capacitor further on, and all it does to the signal is move the resonator's frequency. Which of the two states gets the higher frequency depends on the device, and lengths are not to scale."
    >
      <FigureCanvas
        widths={[350, 640]}
        label="A circuit: a horizontal feedline carries the probe tone in from the left and out to the amplifiers on the right. A capacitor couples a meandering readout resonator to the feedline, and a second capacitor couples the qubit to the far end of the resonator. The resonator's frequency is f_r plus chi when the qubit is in state 0 and f_r minus chi when it is in state 1."
        draw={draw}
      />
    </Figure>
  );
}
