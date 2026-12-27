"use client";

/**
 * The circuit the reader builds: gates on wires, a box with a plus after the
 * last gate on each wire for placing the next one, and a knob under the marked
 * column, with the step number, for dragging through the steps.
 */
import type { KeyboardEvent } from "react";
import { Circuit as CircuitDrawing, type ColumnPlace } from "@/components/figure/Circuit";
import { Handle } from "@/components/figure/controls";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { gateName } from "./narration";
import { isTwoQubit, MAX_GATES, type Circuit, type GateName } from "./model";

const BOX = 40;
const HIT = 44;

type Props = Circuit & {
  step: number;
  bits: readonly (0 | 1 | undefined)[];
  armed: GateName;
  /** The first wire of a two-qubit gate that is half placed. */
  pending: number | null;
  onPlace: (wire: number) => void;
  onCancel: () => void;
  onStep: (step: number) => void;
};

function slotName(armed: GateName, pending: number | null, q: number) {
  if (!isTwoQubit(armed)) return armed === "MEASURE" ? `Measure q${q}` : `Put ${armed} on q${q}`;
  if (pending === null) return armed === "CNOT" ? `CNOT: use q${q} as the control` : `${armed}: start on q${q}`;
  if (pending === q) return `Cancel the ${armed}`;
  return `Put ${gateName({ gate: armed, targets: [pending, q] })}`;
}

/** A box with a plus on a wire. Half way through a two-qubit gate, the first box holds its first mark. */
function Slot({
  x,
  y,
  label,
  chosen,
  onPress,
  onCancel,
}: {
  x: number;
  y: number;
  label: string;
  chosen: GateName | null;
  onPress: () => void;
  onCancel: () => void;
}) {
  const press = (event: KeyboardEvent) => {
    if (event.key === "Escape") return onCancel();
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    const box = event.currentTarget;
    const drawing = box.parentElement;
    onPress();
    // A measured wire loses its box: keep the keyboard in the circuit.
    requestAnimationFrame(() => {
      if (box.isConnected) return;
      drawing?.querySelector<SVGElement>('[aria-label^="Measure "], [role=slider]')?.focus();
    });
  };
  return (
    <g role="button" tabIndex={0} aria-label={label} className="group cursor-pointer outline-none" onClick={onPress} onKeyDown={press}>
      <rect
        x={x - HIT / 2}
        y={y - HIT / 2}
        width={HIT}
        height={HIT}
        fill="transparent"
        stroke={COLOR.ink}
        strokeWidth={3}
        className="[stroke-opacity:0] group-focus-visible:[stroke-opacity:1]"
      />
      {chosen === "SWAP" ? (
        <path d={`M${x - 6} ${y - 6}l12 12M${x - 6} ${y + 6}l12 -12`} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      ) : chosen ? (
        <circle cx={x} cy={y} r={5.5} fill={COLOR.ink} />
      ) : (
        // Lighter than a gate, so that it reads as a place for one.
        <g>
          <rect
            x={x - BOX / 2}
            y={y - BOX / 2}
            width={BOX}
            height={BOX}
            fill={COLOR.panel}
            stroke="var(--rule)"
            strokeWidth={STROKE.outline}
            className="group-hover:stroke-ink"
          />
          <path d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} stroke={COLOR.ink2} strokeWidth={STROKE.outline} />
        </g>
      )}
    </g>
  );
}

export function CircuitPicture({ qubits, gates, step, bits, armed, pending, onPlace, onCancel, onStep }: Props) {
  const wires = Array.from({ length: qubits }, (_, q) => q);
  // A measured wire carries a bit: nothing more is placed on it.
  const free = wires.filter((q) => !gates.some((g) => g.gate === "MEASURE" && g.targets[0] === q));
  const open = gates.length < MAX_GATES && free.length >= (isTwoQubit(armed) ? 2 : 1);
  const columns = open ? [...gates, []] : gates;

  const measured = gates.some((g) => g.gate === "MEASURE");
  const outcomes: Record<number, 0 | 1> = {};
  gates.slice(0, step).forEach((g, i) => {
    const bit = bits[i];
    if (bit !== undefined) outcomes[g.targets[0]] ??= bit;
  });

  /** The knob sits under the marked column, or at the start of the wires. */
  const knob = (at: (column: number) => ColumnPlace, k: number) => {
    const place = at(Math.max(0, k - 1));
    // Low enough for its focus ring to clear the gate above.
    return { x: k === 0 ? place.x - place.width / 2 : place.x, y: place.y(qubits - 1) + 48 };
  };

  return (
    <CircuitDrawing
      label="The circuit you are building."
      columns={columns}
      // The owner above each wire names it, so a wrapped circuit needs no second tag.
      wires={wires.map((q) => ({ in: "|0⟩", tag: "", name: `q${q}` }))}
      owners={wires.map((q) => ({ name: `q${q}`, from: q, to: q }))}
      length={8}
      active={step > 0 ? step - 1 : undefined}
      below={86}
      outcomes={measured ? outcomes : undefined}
      onSelect={(column) => onStep(column + 1)}
      overlay={(at) => (
        <>
          {open &&
            free.map((q) => (
              <Slot
                key={q}
                x={at(gates.length).x}
                y={at(gates.length).y(q)}
                label={slotName(armed, pending, q)}
                chosen={pending === q ? armed : null}
                onPress={() => onPlace(q)}
                onCancel={onCancel}
              />
            ))}
          {gates.length > 0 && (
            <>
              <Label x={knob(at, step).x} y={knob(at, step).y + 34} anchor="middle">
                {step ? `step ${step}` : "start"}
              </Label>
              <Handle
                {...knob(at, step)}
                axis="x"
                label="Step"
                value={step}
                valueText={step ? `after step ${step} of ${gates.length}` : "before the first gate"}
                min={0}
                max={gates.length}
                step={1}
                fromPoint={([px, py]) => {
                  const far = (k: number) => Math.hypot(knob(at, k).x - px, knob(at, k).y - py);
                  let best = 0;
                  for (let k = 1; k <= gates.length; k++) if (far(k) < far(best)) best = k;
                  return best;
                }}
                onChange={onStep}
              />
            </>
          )}
        </>
      )}
    />
  );
}
