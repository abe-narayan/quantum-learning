"use client";

/**
 * Who sends which qubit, and when. Time runs downward, Alice on the left and
 * Bob on the right; the two slanted arrows are the two shipments.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, LevelLine, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const HEIGHT = 460;

function draw({ width }: Frame) {
  const alice = 8;
  const bob = width - 8;
  const event = (x: number, y: number) => <circle cx={x} cy={y} r={5} fill={COLOR.ink} />;
  const worldline = (x: number) => (
    <line x1={x} x2={x} y1={32} y2={HEIGHT - 6} stroke={COLOR.ink} strokeWidth={STROKE.line} />
  );
  return {
    height: HEIGHT,
    content: (
      <>
        <Label x={0} y={18}>
          <tspan fontWeight={600}>Alice</tspan>
        </Label>
        <Label x={width} y={18} anchor="end">
          <tspan fontWeight={600}>Bob</tspan>
        </Label>
        {worldline(alice)}
        {worldline(bob)}

        {event(alice, 92)}
        <Label x={alice + 14} y={60}>
          makes the pair
        </Label>
        <Tex x={alice + 14} y={82}>
          |Φ^+⟩
        </Tex>
        <Arrow from={[alice, 92]} to={[bob, 176]} />
        <Label x={bob - 14} y={112} anchor="end">
          first: qubit 1, Bob’s half
        </Label>
        {event(bob, 176)}
        <Label x={bob - 14} y={200} anchor="end">
          keeps it
        </Label>

        <LevelLine x1={alice} x2={bob} y={236} />
        <Label x={width / 2} y={228} anchor="middle" halo="ground">
          Alice now has two bits to send
        </Label>

        {event(alice, 300)}
        <Label x={alice + 14} y={268}>
          applies I, X, Z or
        </Label>
        <Label x={alice + 14} y={288}>
          Z then X
        </Label>
        <Arrow from={[alice, 300]} to={[bob, 384]} />
        <Label x={bob - 14} y={320} anchor="end">
          second: qubit 0, Alice’s half
        </Label>
        {event(bob, 384)}
        <Label x={bob - 14} y={408} anchor="end">
          CNOT, then H,
        </Label>
        <Label x={bob - 14} y={428} anchor="end">
          measures both
        </Label>
        <Label x={bob - 14} y={452} anchor="end">
          <tspan fontWeight={600}>reads two bits</tspan>
        </Label>
      </>
    ),
  };
}

export function SuperdenseTimeline() {
  return (
    <Figure
      className="not-prose"
      caption="Two qubits travel, at different times, and together they deliver two classical bits. Time runs downward, and the delays and the distance are not to scale. Alice is drawn preparing the pair; had Bob prepared it, the first qubit would travel the other way."
    >
      <FigureCanvas
        widths={[350, 640]}
        draw={draw}
        label="Time line with Alice on the left and Bob on the right, time running downward. Early on, Alice makes the pair Φ+ and sends one of its qubits to Bob, who keeps it. Later she has two bits to send, applies I, X, Z, or Z then X to the qubit she kept, and sends it to Bob. Bob applies CNOT then H, measures both qubits and reads two bits."
      />
    </Figure>
  );
}
