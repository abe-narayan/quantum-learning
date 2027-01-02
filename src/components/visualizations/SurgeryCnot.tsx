"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Meter, Tex } from "@/components/figure/marks";
import { greek } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * The lattice-surgery CNOT in time order: a Z Z merge and split of C and A
 * (m1), an X X merge and split of A and T (m2), a Z measurement of A (m3), then
 * Z on C if m2 = −1 and X on T if m1 m3 = −1. Each line is a logical patch.
 */

function draw({ width, narrow }: Frame) {
  const own = narrow ? Math.min(width, 350) : 640;
  const left = (width - own) / 2;
  const wires = [62, 142, 222];
  /* Columns: the two joint measurements, the meter, the corrections. */
  const x = narrow ? [100, 164, 226, 300] : [180, 300, 410, 520];
  const start = narrow ? 34 : 78;
  const end = own - (narrow ? 2 : 34);
  const wire = (from: number, to: number, y: number) => (
    <line x1={from} y1={y} x2={to} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
  );
  const box = (cx: number, top: number, height: number) => (
    <rect x={cx - 22} y={top} width={44} height={height} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
  );
  const gate = (cx: number, y: number, name: string) => (
    <g>
      {box(cx, y - 20, 40)}
      <g className="[&_tspan]:not-italic">
        <Tex x={cx} y={y + 6} anchor="middle">
          {name}
        </Tex>
      </g>
    </g>
  );
  const joint = (cx: number, from: number, to: number, pair: string, outcome: string) => (
    <g>
      {box(cx, from - 20, to - from + 40)}
      <g className="[&_tspan]:not-italic">
        <Tex x={cx} y={(from + to) / 2 - 4} anchor="middle">
          {pair}
        </Tex>
      </g>
      <Tex x={cx} y={(from + to) / 2 + 22} anchor="middle">
        {outcome}
      </Tex>
    </g>
  );

  return {
    height: 290,
    content: (
      <g transform={`translate(${left} 0)`}>
        {wire(start, end, wires[0])}
        {wire(start, x[2], wires[1])}
        {wire(start, end, wires[2])}
        <Tex x={start - 8} y={wires[0] + 6} anchor="end">
          C
        </Tex>
        <Tex x={start - 8} y={wires[1] + 6} anchor="end">
          |+⟩
        </Tex>
        <Tex x={start - 8} y={wires[2] + 6} anchor="end">
          T
        </Tex>
        {!narrow && (
          <>
            <Label x={0} y={wires[0] + 6} muted>
              control
            </Label>
            <Label x={0} y={wires[1] + 6} muted>
              A
            </Label>
            <Label x={0} y={wires[2] + 6} muted>
              target
            </Label>
          </>
        )}
        {joint(x[0], wires[0], wires[1], "ZZ", "m_1")}
        {joint(x[1], wires[1], wires[2], "XX", "m_2")}
        <Meter x={x[2]} y={wires[1]} ground="page" />
        <Label x={x[2]} y={wires[1] + 40} anchor="middle" halo="ground">
          Z basis
        </Label>
        <Tex x={x[2] + 26} y={wires[1] + 6}>
          m_3
        </Tex>
        {gate(x[3], wires[0], "Z")}
        {gate(x[3], wires[2], "X")}
        <Label x={Math.min(own, x[3] + 56)} y={wires[0] - 30} anchor="end">
          {greek("if m₂ = −1")}
        </Label>
        <Label x={Math.min(own, x[3] + 56)} y={wires[2] + 44} anchor="end">
          {greek("if m₁m₃ = −1")}
        </Label>
        <Label x={own / 2} y={284} anchor="middle" muted>
          time →
        </Label>
      </g>
    ),
  };
}

/** The measurements and corrections of the lattice-surgery CNOT. */
export function SurgeryCnot() {
  return (
    <Figure
      className="not-prose"
      caption="The CNOT in time order. Each line is a whole logical patch, each tall box a merge followed by a split, and the dial the single-patch Z measurement that consumes the ancilla A. The corrections are Paulis, so in practice they are tracked in software."
    >
      <FigureCanvas
        shrink
        label="Three horizontal lines for the control patch C, the ancilla A prepared in the plus state, and the target patch T. First a Z Z measurement joins C and A with outcome m1, then an X X measurement joins A and T with outcome m2, then A is measured in the Z basis with outcome m3 and ends. Finally Z is applied to C if m2 is minus 1, and X to T if m1 times m3 is minus 1."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
