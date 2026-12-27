import { Circuit } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";
import { Arrow } from "@/components/figure/marks";
import { runInstructions, type GateInstruction } from "@/lib/quantum/circuitBuilder";

const BEFORE: GateInstruction[] = [
  { gate: "H", targets: [0] },
  { gate: "Z", targets: [0] },
  { gate: "H", targets: [0] },
];
const AFTER: GateInstruction[] = [{ gate: "X", targets: [0] }];

/** An instruction list, its circuit, and what running it from |0⟩ gives. */
function Version({ name, code, gates }: { name: string; code: string; gates: GateInstruction[] }) {
  const one = runInstructions(1, gates).probabilities()[1];
  return (
    <div className="min-w-0 font-sans">
      <p className="font-semibold">{name}</p>
      <p className="mt-1">
        <code>{code}</code>
      </p>
      <div className="mt-2">
        <Circuit wires={[{ in: "|0⟩" }]} columns={gates} label={`${name}, run from |0⟩`} />
      </div>
      <p className="mt-2">Reads 1 with probability {Number(one.toFixed(3))}</p>
    </div>
  );
}

/** The list H, Z, H and the single instruction X that a compiler pass makes of it. */
export function CompilerPass() {
  return (
    <Figure
      className="not-prose"
      caption="A compiler pass replaces the three instructions H, Z, H with the single instruction X before anything runs, and the outcome probabilities stay the same. A real compiler applies many rules like this one; only the one is shown."
    >
      {/* One above the other: a circuit in a column under 280 px would shrink its type. */}
      <div className="grid max-w-[22rem] gap-y-3">
        <Version name="As written" code="h(0).z(0).h(0)" gates={BEFORE} />
        <div className="flex items-center gap-3 font-sans">
          <svg width={12} height={36} aria-hidden>
            <Arrow from={[6, 0]} to={[6, 36]} />
          </svg>
          <span>compiler pass</span>
        </div>
        <Version name="What runs" code="x(0)" gates={AFTER} />
      </div>
    </Figure>
  );
}
