"use client";

/**
 * The hybrid loop: the quantum computer prepares the ansatz state and reads its
 * energy, the classical computer picks new angles, and round again.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, ArrowHead, Label, Meter, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const outline = { fill: "none", stroke: COLOR.ink, strokeWidth: STROKE.outline };
const wire = { stroke: COLOR.ink, strokeWidth: STROKE.line };

/* |0⟩, two rotations and a meter, starting at x with the wire at y. 236 wide. */
function ansatz(x: number, y: number) {
  return (
    <g>
      <Tex x={x + 24} y={y + 6} anchor="end">
        |0⟩
      </Tex>
      <line x1={x + 30} y1={y} x2={x + 216} y2={y} {...wire} />
      {(
        [
          [x + 46, "R_y(θ)"],
          [x + 118, "R_z(φ)"],
        ] as const
      ).map(([left, name]) => (
        <g key={name}>
          <rect x={left} y={y - 20} width={60} height={40} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Tex x={left + 30} y={y + 6} anchor="middle">
            {name}
          </Tex>
        </g>
      ))}
      <Meter x={x + 214} y={y} ground="ground" />
    </g>
  );
}

function optimizer(x: number, y: number, width: number) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={80} {...outline} />
      <Label x={x + width / 2} y={y + 35} anchor="middle">
        try a step in θ or φ,
      </Label>
      <Label x={x + width / 2} y={y + 58} anchor="middle">
        keep it if ⟨H⟩ drops
      </Label>
    </g>
  );
}

function draw({ width, narrow }: Frame) {
  if (narrow) {
    const x = Math.round((width - 236) / 2);
    const boxLeft = x + 30;
    const boxWidth = 200;
    const back = 24;
    return {
      height: 306,
      content: (
        <>
          <Label x={width / 2} y={18} anchor="middle" muted>
            quantum computer
          </Label>
          {ansatz(x, 56)}
          {/* From the meter, clear of the two feeds back into the gates. */}
          <Arrow from={[x + 214, 82]} to={[x + 214, 166]} />
          <Label x={x + 204} y={136} anchor="end">
            energy ⟨H⟩
          </Label>
          {optimizer(boxLeft, 168, boxWidth)}
          <Label x={width / 2} y={274} anchor="middle" muted>
            classical computer
          </Label>
          {/* Back to the gates, round the left side. */}
          <path d={`M${boxLeft} ${208}H${back}V${102}H${x + 148}V${86}M${x + 76} ${102}V${86}`} {...outline} />
          <ArrowHead from={[x + 76, 102]} tip={[x + 76, 78]} />
          <ArrowHead from={[x + 148, 102]} tip={[x + 148, 78]} />
          <Label x={back + 8} y={150} halo="ground">
            new θ, φ
          </Label>
        </>
      ),
    };
  }
  const x = Math.max(8, Math.round((width - 640) / 2));
  const boxLeft = x + 414;
  const boxWidth = 210;
  return {
    height: 188,
    content: (
      <>
        <Label x={x + 126} y={18} anchor="middle" muted>
          quantum computer
        </Label>
        <Label x={boxLeft + boxWidth / 2} y={18} anchor="middle" muted>
          classical computer
        </Label>
        {ansatz(x, 74)}
        <Arrow from={[x + 244, 74]} to={[boxLeft - 4, 74]} />
        <Label x={(x + 244 + boxLeft - 4) / 2} y={62} anchor="middle">
          energy ⟨H⟩
        </Label>
        {optimizer(boxLeft, 34, boxWidth)}
        <path d={`M${boxLeft + boxWidth / 2} 114V152H${x + 76}V100M${x + 148} 152V100`} {...outline} />
        <ArrowHead from={[x + 76, 140]} tip={[x + 76, 96]} />
        <ArrowHead from={[x + 148, 140]} tip={[x + 148, 96]} />
        <Label x={(x + 148 + boxLeft + boxWidth / 2) / 2} y={174} anchor="middle">
          new θ, φ, then run again
        </Label>
      </>
    ),
  };
}

export function VariationalLoop() {
  return (
    <Figure
      className="not-prose"
      caption="One turn of the loop. On hardware the energy is estimated from many runs of the circuit at the same angles. The single-qubit examples in this course compute it exactly."
    >
      <FigureCanvas
        label="The hybrid loop. The quantum computer applies Ry of theta and Rz of phi to a qubit in state zero and measures it. The energy goes to a classical optimizer, which tries a step in the angles, keeps it if the energy drops, and sends new angles back to the circuit."
        widths={[350, 720]}
        draw={draw}
      />
    </Figure>
  );
}
