"use client";

/**
 * The lines into one readout group of a superconducting chip: a drive and a
 * flux line for each of six qubits, a flux line for each coupler between them,
 * and one readout line that all six share.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const QUBITS = 6;

/* Each kind of line has its own dash. 6 4 is left to reference levels. */
const KINDS = [
  { name: "drive, one per qubit", count: QUBITS, dash: undefined },
  { name: "flux, one per qubit", count: QUBITS, dash: "10 5" },
  { name: "coupler, one per coupler", count: QUBITS - 1, dash: "2 4" },
  { name: "readout, shared by all six", count: 1, dash: undefined, width: 4 },
];
const TOTAL = KINDS.reduce((sum, kind) => sum + kind.count, 0);

/* Each plate's name, broken in two where the column beside the chip is narrow. */
const PLATES = [
  { wide: "about 50 K", narrow: ["about 50 K"] },
  { wide: "about 4 K", narrow: ["about 4 K"] },
  { wide: "mixing chamber, 10 to 20 mK", narrow: ["mixing chamber", "10 to 20 mK"] },
];

const RADIUS = 12;
/* Drive and flux come in this far either side of a qubit's centre. */
const OFFSET = 6;

function draw({ width, narrow }: Frame) {
  /* The plates are named beside them, so no name sits on a line. */
  const names = PLATES.flatMap((plate) => (narrow ? plate.narrow : [plate.wide]));
  const left = Math.ceil(Math.max(...names.map(labelWidth))) + (narrow ? 8 : 16);
  const chip = width - left;
  const edge = narrow ? 8 : 14;
  const pitch = (chip - 2 * edge - 12) / QUBITS;
  const qubit = (i: number) => left + edge + pitch * (i + 0.5);
  const readout = left + chip - edge + 2;

  const electronics = 8;
  const plates = [100, 170, 240];
  const chipTop = 278;
  const qubitY = 312;
  const bus = 362;
  const keyTop = 416;
  const keyColumns = narrow ? 1 : 2;
  const keyRows = Math.ceil(KINDS.length / keyColumns);
  /* Where a line at OFFSET from the centre meets the circle. */
  const rim = Math.round((qubitY - Math.sqrt(RADIUS ** 2 - OFFSET ** 2)) * 100) / 100;

  const lines = [
    ...Array.from({ length: QUBITS }, (_, i) => ({ x: qubit(i) - OFFSET, to: rim, kind: 0 })),
    ...Array.from({ length: QUBITS }, (_, i) => ({ x: qubit(i) + OFFSET, to: rim, kind: 1 })),
    ...Array.from({ length: QUBITS - 1 }, (_, i) => ({ x: qubit(i) + pitch / 2, to: qubitY, kind: 2 })),
    { x: readout, to: bus, kind: 3 },
  ];
  const stroke = (kind: number) => ({
    stroke: COLOR.ink,
    strokeWidth: KINDS[kind].width ?? STROKE.outline,
    strokeDasharray: KINDS[kind].dash,
  });

  return {
    height: keyTop + keyRows * 28 + 24,
    content: (
      <>
        <rect
          x={narrow ? 1 : left}
          y={electronics}
          width={narrow ? width - 2 : chip}
          height={40}
          fill="none"
          stroke={COLOR.ink}
          strokeWidth={STROKE.outline}
        />
        <Label x={narrow ? width / 2 : left + chip / 2} y={electronics + 26} anchor="middle">
          room-temperature electronics, about 300 K
        </Label>
        {lines.map(({ x, to, kind }, i) => (
          <line key={i} x1={x} y1={electronics + 40} x2={x} y2={to} {...stroke(kind)} />
        ))}
        {plates.map((y, k) => (
          <g key={y}>
            <rect x={left} y={y} width={chip} height={6} fill={COLOR.apparatus} stroke={COLOR.edge} strokeWidth={STROKE.line} />
            {(narrow ? PLATES[k].narrow : [PLATES[k].wide]).map((name, row, rows) => (
              <Label key={name} x={0} y={y + 9 + 20 * (row - (rows.length - 1) / 2)}>
                {name}
              </Label>
            ))}
            {lines.map(({ x }, i) => (
              <rect key={i} x={x - 3} y={y - 4} width={6} height={14} fill={COLOR.ink} />
            ))}
          </g>
        ))}
        {/* The chip and its couplers, and the readout line with a resonator per
            qubit: a coupling capacitor, then a meandering waveguide. */}
        <rect x={left} y={chipTop} width={chip} height={100} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line x1={qubit(0)} y1={qubitY} x2={qubit(QUBITS - 1)} y2={qubitY} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line x1={qubit(0)} y1={bus} x2={readout} y2={bus} {...stroke(3)} />
        {Array.from({ length: QUBITS }, (_, i) => (
          <g key={i}>
            <path
              d={`M${qubit(i)} ${qubitY + RADIUS}v3m-6 0h12m-12 4h12m-6 0v3h7a3 3 0 0 1 0 6h-14a3 3 0 0 0 0 6h14a3 3 0 0 1 0 6h-7V${bus}`}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={STROKE.outline}
            />
            <circle cx={qubit(i)} cy={qubitY} r={RADIUS} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          </g>
        ))}
        <Label x={narrow ? width / 2 : left + chip / 2} y={chipTop + 122} anchor="middle" muted>
          {narrow ? "six qubits and their resonators" : "chip: six qubits (circles) and their readout resonators"}
        </Label>
        {KINDS.map((kind, k) => {
          const column = Math.floor(k / keyRows);
          const x = (narrow ? 0 : left) + column * (chip / keyColumns);
          const y = keyTop + 20 + (k % keyRows) * 28;
          return (
            <g key={kind.name}>
              <line x1={x} y1={y - 5} x2={x + 28} y2={y - 5} {...stroke(k)} />
              <Label x={x + 38} y={y}>
                <tspan fontWeight={600}>{kind.count}</tspan> {kind.name}
              </Label>
            </g>
          );
        })}
      </>
    ),
  };
}

export function ControlWiring() {
  return (
    <Figure
      className="not-prose"
      caption={`Six qubits that share one readout line need ${TOTAL} lines from room temperature, each anchored, attenuated or filtered at every cold plate (the small blocks). Schematic: a real refrigerator has more plates, different parts on each kind of line and amplifiers on the readout.`}
    >
      <FigureCanvas
        shrink
        label={`Lines running from room-temperature electronics through plates at about 50 K, about 4 K and 10 to 20 mK down to a chip of six qubits: six drive lines, six flux lines, five coupler lines and one shared readout line, ${TOTAL} in all.`}
        draw={draw}
        widths={[350, 900]}
      />
    </Figure>
  );
}
