"use client";

/*
 * The two dial figures of the quantum Fourier transform lesson: the four output
 * amplitudes for every two-qubit input, and the three output qubits of the
 * three-qubit transform as the input steps.
 */

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { amplitudeText, angleText, DialMark, type Amplitude } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR } from "@/components/figure/spec";

const bits = (value: number, width: number) => value.toString(2).padStart(width, "0");

/**
 * `rows[j][k]` is the amplitude of output |k⟩ for input |j⟩, two qubits. Every
 * one has size 1/2, so the dials are drawn with their rim at 1/2. `marked` is
 * the row the text works out by hand.
 */
export function QftPhaseGrid({ rows, marked }: { rows: readonly (readonly Amplitude[])[]; marked: number }) {
  const draw = ({ width, narrow }: Frame) => {
    const side = narrow ? 52 : 110;
    const cell = (width - side) / 4;
    const r = Math.min(40, Math.floor(cell / 2) - 7);
    const head = 58;
    const row = 2 * r + 36;
    return {
      height: head + rows.length * row,
      content: (
        <>
          <rect x={0} y={head + marked * row} width={width} height={row - 4} fill={COLOR.fill} />
          <Label x={side + 2 * cell} y={16} anchor="middle" muted>
            output
          </Label>
          <Label x={0} y={head - 12} muted>
            input
          </Label>
          {rows.map((_, k) => (
            <Tex key={k} x={side + cell * (k + 0.5)} y={head - 12} anchor="middle">
              {`|${bits(k, 2)}⟩`}
            </Tex>
          ))}
          {rows.map((amplitudes, j) => {
            const cy = head + j * row + r + 6;
            return (
              <g key={j}>
                <Tex x={narrow ? 2 : 12} y={cy + 6}>{`|${bits(j, 2)}⟩`}</Tex>
                {amplitudes.map((a, k) => {
                  const cx = side + cell * (k + 0.5);
                  return (
                    <g key={k}>
                      <DialMark cx={cx} cy={cy} r={r} amplitude={{ re: 2 * a.re, im: 2 * a.im }} />
                      <Tex x={cx} y={cy + r + 20} anchor="middle">
                        {amplitudeText(a)}
                      </Tex>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption={
        <>
          The transform of each two-qubit basis state, one row per input and one dial per output. An arrow to the right is a
          positive real amplitude and an arrow straight up is a positive imaginary one. The shaded row is the input |
          {bits(marked, 2)}⟩ worked out above. Every amplitude has size 1/2, so the rim of each dial is drawn at 1/2.
        </>
      }
    >
      <FigureCanvas
        widths={[350, 640]}
        label={`Sixteen dials in four rows, one row per input state. ${rows
          .map((amplitudes, j) => `Input ${bits(j, 2)}: ${amplitudes.map(amplitudeText).join(", ")}.`)
          .join(" ")}`}
        draw={draw}
      />
    </Figure>
  );
}

const QUBITS = [1, 2, 3];

/** Qubit l of QFT|j⟩ on three qubits carries the phase 2πj/2^l on its |1⟩. */
export function QftQubitDials() {
  const [j, setJ] = useState(1);
  const half = Math.SQRT1_2;
  const qubits = QUBITS.map((l) => {
    const rest = j % 2 ** l;
    const angle = (2 * Math.PI * rest) / 2 ** l;
    return { l, angle, turn: `0.${bits(rest, l)}` };
  });

  const draw = ({ width, narrow }: Frame) => {
    const cell = width / 3;
    const r = narrow ? Math.floor(cell / 2) - 10 : 76;
    const cy = 34 + r;
    return {
      height: cy + r + 62,
      content: qubits.map(({ l, angle, turn }, i) => {
        const cx = cell * (i + 0.5);
        return (
          <g key={l}>
            <Label x={cx} y={18} anchor="middle">
              {`qubit ${l}`}
            </Label>
            <DialMark
              cx={cx}
              cy={cy}
              r={r}
              amplitude={{ re: half * Math.cos(angle), im: half * Math.sin(angle) }}
              ket="1"
              reference={{ amplitude: { re: half, im: 0 }, ket: "0" }}
            />
            <Tex x={cx} y={cy + r + 28} anchor="middle">
              {angleText(angle)}
            </Tex>
            {/* The subscript 2 keeps 0.001 from reading as a decimal. */}
            <Label x={cx} y={cy + r + 52} anchor="middle" muted>
              {turn}
              <tspan dy={4} fontSize={13}>
                2
              </tspan>
              <tspan dy={-4}> turn</tspan>
            </Label>
          </g>
        );
      }),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The three qubits of QFT|j⟩ for n = 3, qubit 1 the most significant. On each dial the arrow of{" "}
          <span className="zero">|0⟩</span> stays at angle 0 and the arrow of <span className="one">|1⟩</span> turns, both of
          length 1/√2. Each step of j turns qubit 1 by half a turn, qubit 2 by a quarter and qubit 3 by an eighth. The
          number under a dial is its angle as a binary fraction of a turn. The full output is the product of the three.
        </>
      }
    >
      <FigureCanvas
        widths={[350, 640]}
        label={`Three dials, one per output qubit, for input j = ${j}. ${qubits
          .map(({ l, angle }) => `Qubit ${l} has relative phase ${angleText(angle)}.`)
          .join(" ")}`}
        draw={draw}
      />
      <Slider
        className="mt-4 max-w-md"
        label="Input j"
        value={j}
        min={0}
        max={7}
        step={1}
        format={(v) => `${v}, binary ${bits(v, 3)}`}
        endLabels={["0", "7"]}
        onChange={setJ}
      />
    </Figure>
  );
}
