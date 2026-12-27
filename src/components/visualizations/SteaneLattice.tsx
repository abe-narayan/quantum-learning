import { Figure } from "@/components/figure/Figure";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Corners are the qubits in one check, edge midpoints in two, the centre in all
   three. The numbers are the columns of H. */
const AT: Record<number, Point> = {
  4: [170, 28],
  2: [28, 270],
  1: [312, 270],
  6: [99, 149],
  5: [241, 149],
  3: [170, 270],
  7: [170, 189],
};

const FACES = [
  { qubits: [4, 6, 7, 5], checks: "g_1, g_4", at: [170, 130] as Point, fill: COLOR.fill },
  { qubits: [2, 6, 7, 3], checks: "g_2, g_5", at: [110, 234] as Point, fill: "none" },
  { qubits: [1, 5, 7, 3], checks: "g_3, g_6", at: [230, 234] as Point, fill: COLOR.fill2 },
];

/** The Steane code as a triangle: seven qubits, three faces, one X and one Z check each. */
export function SteaneLattice() {
  return (
    <Figure caption="Each face is one X check and one Z check on its four qubits: g₁ and g₄ on qubits 4 to 7, g₂ and g₅ on 2, 3, 6, 7, g₃ and g₆ on 1, 3, 5, 7. The heavy bottom edge holds X₁X₂X₃ and Z₁Z₂Z₃, the logical operators. The drawing shows which qubits share checks, not where they sit in hardware.">
      <svg
        viewBox="0 0 340 320"
        width={340}
        height={320}
        role="img"
        aria-label="A triangle of seven qubits split into three four-qubit faces. Qubits 4, 2 and 1 are the corners, 6, 5 and 3 the midpoints of the sides and 7 the centre. The top face carries g1 and g4, the lower left g2 and g5, the lower right g3 and g6. The bottom side, through qubits 2, 3 and 1, carries the logical operators."
        className="h-auto max-w-full min-[701px]:ml-37.5"
      >
        {FACES.map((face) => (
          <polygon
            key={face.checks}
            points={face.qubits.map((q) => AT[q].join(",")).join(" ")}
            fill={face.fill}
            stroke={COLOR.ink}
            strokeWidth={STROKE.outline}
          />
        ))}
        <line x1={AT[2][0]} y1={AT[2][1]} x2={AT[1][0]} y2={AT[1][1]} stroke={COLOR.ink} strokeWidth={2 * STROKE.curve} />
        {FACES.map((face) => (
          <Tex key={face.checks} x={face.at[0]} y={face.at[1]} anchor="middle">
            {face.checks}
          </Tex>
        ))}
        {Object.entries(AT).map(([q, [x, y]]) => (
          <g key={q}>
            <circle cx={x} cy={y} r={13} fill={COLOR.page} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
            <Label x={x} y={y + 5.5} anchor="middle">
              {q}
            </Label>
          </g>
        ))}
        <Label x={170} y={308} anchor="middle">
          logical operators on 1, 2, 3
        </Label>
      </svg>
    </Figure>
  );
}
