"use client";

/*
 * Who holds which qubit before Alice does anything: the message and one half of
 * the pair with Alice, the other half with Bob, and the classical channel that
 * will carry her two bits.
 */

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ArrowHead, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const R = 18;

function Qubit({ at: [x, y], name }: { at: Point; name: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={R} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <Tex x={x} y={y + 6} anchor="middle">
        {name}
      </Tex>
    </g>
  );
}

/* A classical channel is a double line, as the classical wires of a circuit are. */
function Channel({ d, from, tip }: { d: string; from: Point; tip: Point }) {
  return (
    <g>
      <path d={d} fill="none" stroke={COLOR.ink} strokeWidth={6} />
      <path d={d} fill="none" stroke={COLOR.ground} strokeWidth={4} />
      <ArrowHead from={from} tip={tip} />
    </g>
  );
}

/*
 * Joins qubits 0 and 1, since Alice measures both and the channel carries one
 * bit from each. `x` is the upright of the bracket, `end` the side of its arms.
 */
function Bracket({ x, end, top, bottom }: { x: number; end: number; top: number; bottom: number }) {
  return <path d={`M${end} ${top}H${x}V${bottom}H${end}`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />;
}

function wide({ width }: Frame) {
  const alice = 150;
  const bob = width - 110;
  const q0: Point = [alice, 74];
  const q1: Point = [alice, 184];
  const q2: Point = [bob, 184];
  const bracket = alice + R + 14;
  const middle = (q0[1] + q1[1]) / 2;
  const tip: Point = [bob, q2[1] - R - 2];
  return {
    height: 258,
    content: (
      <>
        <Label x={alice} y={20} anchor="middle">
          <tspan fontWeight={600}>Alice</tspan>
        </Label>
        <Label x={bob} y={20} anchor="middle">
          <tspan fontWeight={600}>Bob</tspan>
        </Label>
        <Channel d={`M${bracket} ${middle}H${bob}V${tip[1] - 9}`} from={[bob, middle]} tip={tip} />
        {/* The arms meet the circles off their middles, so that the lower one
            stays clear of the line of the shared pair. */}
        <Bracket x={bracket} end={alice + R - 2} top={q0[1] + 13} bottom={q1[1] - 13} />
        <Label x={(bracket + bob) / 2} y={middle - 14} anchor="middle">
          two classical bits, sent after she measures
        </Label>
        <line x1={q1[0] + R} x2={q2[0] - R} y1={q1[1]} y2={q2[1]} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <Label x={(alice + bob) / 2} y={q1[1] - 14} anchor="middle">
          shared entangled pair
        </Label>
        <Tex x={(alice + bob) / 2} y={q1[1] + 30} anchor="middle">
          (|00⟩ + |11⟩)/√2
        </Tex>
        <Qubit at={q0} name="0" />
        <Qubit at={q1} name="1" />
        <Qubit at={q2} name="2" />
        <Label x={q0[0] - R - 10} y={q0[1] - 4} anchor="end">
          message
        </Label>
        <Tex x={q0[0] - R - 10} y={q0[1] + 20} anchor="end">
          α|0⟩ + β|1⟩
        </Tex>
        <Label x={alice} y={q1[1] + R + 24} anchor="middle" muted>
          her half
        </Label>
        <Label x={bob} y={q2[1] + R + 24} anchor="middle" muted>
          his half
        </Label>
      </>
    ),
  };
}

/* On a phone Alice is above and Bob below, and the channel runs down the left. */
function phone({ width }: Frame) {
  const x = width - 120;
  const q0: Point = [x, 72];
  const q1: Point = [x, 148];
  const q2: Point = [x, 292];
  const bracket = x - R - 14;
  const middle = (q0[1] + q1[1]) / 2;
  const channel = 16;
  const tip: Point = [x - R - 2, q2[1]];
  return {
    height: 348,
    content: (
      <>
        <Label x={0} y={20}>
          <tspan fontWeight={600}>Alice</tspan>
        </Label>
        <Label x={0} y={q2[1] + 46}>
          <tspan fontWeight={600}>Bob</tspan>
        </Label>
        <Channel d={`M${bracket} ${middle}H${channel}V${q2[1]}H${tip[0] - 9}`} from={[channel, q2[1]]} tip={tip} />
        <Bracket x={bracket} end={x - R - 4} top={q0[1]} bottom={q1[1]} />
        <Label x={channel + 14} y={middle + 36}>
          two classical
        </Label>
        <Label x={channel + 14} y={middle + 56}>
          bits, later
        </Label>
        <line x1={x} x2={x} y1={q1[1] + R} y2={q2[1] - R} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <Label x={x - 12} y={222} anchor="end">
          shared pair
        </Label>
        <Tex x={x - 12} y={248} anchor="end">
          (|00⟩ + |11⟩)/√2
        </Tex>
        <Qubit at={q0} name="0" />
        <Qubit at={q1} name="1" />
        <Qubit at={q2} name="2" />
        <Label x={bracket - 10} y={q0[1] - 4} anchor="end">
          message
        </Label>
        <Tex x={bracket - 10} y={q0[1] + 20} anchor="end">
          α|0⟩ + β|1⟩
        </Tex>
        <Label x={x + R + 10} y={q1[1] + 6} muted>
          her half
        </Label>
        <Label x={x} y={q2[1] + R + 24} anchor="middle" muted>
          his half
        </Label>
      </>
    ),
  };
}

export function TeleportSetup() {
  return (
    <Figure
      className="not-prose"
      caption="The starting position, with the qubits numbered as in the derivation below. Distance is not drawn to scale: Alice and Bob may be as far apart as you like, and the two bits still have to travel to him at ordinary speed."
    >
      <FigureCanvas
        widths={[350, 640]}
        label="Alice holds qubit 0, the message alpha ket 0 plus beta ket 1, and qubit 1. Bob holds qubit 2. Qubits 1 and 2 are a shared entangled pair, ket 00 plus ket 11 over root 2. A bracket joins qubits 0 and 1, and from it a classical channel runs to Bob that will carry two bits after she measures."
        draw={(frame) => (frame.narrow ? phone(frame) : wide(frame))}
      />
    </Figure>
  );
}
