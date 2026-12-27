import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import type { Vec3 } from "@/components/figure/blochGeometry";
import type { Gate } from "./gateDefinitions";
import {
  pressGate,
  prepare,
  sameVector,
  stateAt,
  stateFromVector,
  stepForward,
  vectorOf,
  type Qubit,
} from "./qubit";

const TURN_MS = 900;

/** The qubit of one simulator, with its turns played out over time. */
export function useQubit(initial: () => Qubit) {
  const [qubit, setQubit] = useState(initial);
  const [speed, setSpeed] = useState(1);
  const reducedMotion = usePrefersReducedMotion();
  const turning = qubit.pos < qubit.target;

  useEffect(() => {
    if (!turning) return;
    let before = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      // The first frame can be stamped before the effect ran.
      const passed = Math.max(0, now - before);
      before = Math.max(before, now);
      setQubit((q) => ({ ...q, pos: Math.min(q.target, q.pos + (passed * speed) / TURN_MS) }));
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [turning, speed]);

  /** Under reduced motion a gate lands at once. */
  const update = (next: Qubit) => setQubit(reducedMotion ? { ...next, pos: next.target } : next);

  return {
    qubit,
    turning,
    speed: reducedMotion ? undefined : { value: speed, onChange: setSpeed },
    set: update,
    gate: (gate: Gate) => update(pressGate(qubit, gate)),
    step: () => update(stepForward(qubit)),
    /** The reader moved the arrow or pressed a named state: a new circuit. */
    place: (v: Vec3) => {
      if (sameVector(v, vectorOf(stateAt(qubit, qubit.target)))) return;
      // At a pole φ keeps the value it last had.
      const onPole = Math.hypot(v[0], v[1]) < 0.02;
      update(prepare(stateFromVector(v), { setup: -1, phi: onPole ? qubit.phi : undefined }));
    },
  };
}
