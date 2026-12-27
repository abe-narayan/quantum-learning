"use client";

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Ket, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { QuantumCircuit, runCircuit } from "@/lib/quantum/circuitBuilder";

const QUBITS = 3;
const SLOTS = 2 ** QUBITS;
const ROW = 36;
const TOP = 40;

const bits = (slot: number) => slot.toString(2).padStart(QUBITS, "0");
/* Qubit 0 is the leftmost bit of the label. */
const strideOf = (qubit: number) => 2 ** (QUBITS - 1 - qubit);

/* The amplitudes after one Hadamard on |000⟩, from the simulator itself. */
const AFTER = Array.from({ length: QUBITS }, (_, qubit) =>
  runCircuit(new QuantumCircuit(QUBITS).h(qubit)).amplitudes.map((a) => a.re),
);

/* Only 0, 1 and 1/√2 occur here. */
const amplitude = (value: number) => (Math.abs(value) < 1e-9 ? "0" : Math.abs(value - 1) < 1e-9 ? "1" : "1/√2");

function pairsOf(qubit: number): [number, number][] {
  const stride = strideOf(qubit);
  return Array.from({ length: SLOTS }, (_, i) => i)
    .filter((i) => (i & stride) === 0)
    .map((i) => [i, i + stride]);
}

function draw(qubit: number, { width, narrow }: Frame) {
  const pairs = pairsOf(qubit);
  const y = (slot: number) => TOP + ROW * slot + ROW / 2;

  const slotX = 12;
  const ketX = narrow ? 30 : 56;
  const beforeX = narrow ? 92 : 148;
  /* The after column ends at the right edge; the brackets fill what is between. */
  const afterX = width - (narrow ? 58 : 76);
  const from = beforeX + (narrow ? 40 : 56);
  const gap = (afterX - 14 - from) / (pairs.length + 1);

  const cell = (x: number, slot: number, value: number) => {
    const size = Math.abs(value);
    const full = narrow ? 30 : 44;
    return (
      <g>
        {size > 1e-9 && <rect x={x} y={y(slot) + 9} width={full * size} height={5} fill={COLOR.ink} />}
        <Tex x={x} y={y(slot) + 5} color={size > 1e-9 ? COLOR.ink : COLOR.ink2}>
          {amplitude(value)}
        </Tex>
      </g>
    );
  };

  return {
    height: TOP + ROW * SLOTS + 6,
    content: (
      <>
        <Label x={slotX} y={20} anchor="middle">
          slot
        </Label>
        <Label x={beforeX} y={20}>
          before
        </Label>
        <Label x={afterX} y={20}>
          after H
        </Label>
        {Array.from({ length: SLOTS }, (_, slot) => (
          <g key={slot}>
            <Label x={slotX} y={y(slot) + 5} anchor="middle" muted>
              {slot}
            </Label>
            <Ket label={bits(slot)} x={ketX} y={y(slot) + 5} />
            {cell(beforeX, slot, slot === 0 ? 1 : 0)}
            {cell(afterX, slot, AFTER[qubit][slot])}
          </g>
        ))}
        {pairs.map(([a, b], i) => {
          /* Pair (0, stride) holds the only nonzero amplitude: drawn last and heavy. */
          const x = from + gap * (i + 1);
          const live = a === 0;
          return (
            <g key={`${a}-${b}`} stroke={live ? COLOR.ink : COLOR.ink2} strokeWidth={live ? STROKE.curve : STROKE.line} fill="none">
              <path d={`M${from} ${y(a)}H${x}V${y(b)}H${from}`} />
              <path d={`M${x} ${y(a)}H${afterX - 10}M${x} ${y(b)}H${afterX - 10}`} />
              <circle cx={x} cy={y(a)} r={3} fill={live ? COLOR.ink : COLOR.ink2} stroke="none" />
              <circle cx={x} cy={y(b)} r={3} fill={live ? COLOR.ink : COLOR.ink2} stroke="none" />
            </g>
          );
        }).reverse()}
      </>
    ),
  };
}

/**
 * The eight amplitudes of a three-qubit register before and after a Hadamard on
 * |000⟩, with a bracket for each pair of slots the gate mixes. The reader picks
 * the qubit, and the distance between partners changes with it.
 */
export function HadamardPairs() {
  const [choice, setChoice] = useState("0");
  const qubit = Number(choice);
  const stride = strideOf(qubit);
  const listed = pairsOf(qubit)
    .map(([a, b]) => `${a} and ${b}`)
    .join(", ");
  const filled = AFTER[qubit].flatMap((value, slot) => (Math.abs(value) > 1e-9 ? [slot] : []));

  return (
    <Figure
      panel
      className="not-prose max-w-[640px]"
      caption={
        <>
          A Hadamard on one qubit of <span className="font-serif">|000⟩</span>. Each bracket joins two slots whose labels differ
          only in that qubit&apos;s bit; the gate mixes the two and writes both back. The heavy bracket is the one pair that
          holds anything nonzero. The short bars are the sizes of the amplitudes.
        </>
      }
    >
      <Segmented
        label="Qubit the Hadamard acts on"
        className="mb-3 max-w-md font-sans"
        options={[0, 1, 2].map((q) => ({ value: String(q), label: `H on qubit ${q}` }))}
        value={choice}
        onChange={setChoice}
      />
      <FigureCanvas
        label={`Hadamard on qubit ${qubit} of |000⟩: the gate mixes slots ${listed}, ${stride} apart. Before, slot 0 holds 1 and the rest 0. After, slots ${filled.join(" and ")} hold 1 over root 2 and the other six hold 0.`}
        widths={[300, 560]}
        draw={(frame) => draw(qubit, frame)}
      />
    </Figure>
  );
}
