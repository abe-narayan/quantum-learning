"use client";

import { useMemo, useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { groverDiffusion, uniformSuperposition } from "@/lib/quantum/grover";
import { applyPhaseOracle } from "@/lib/quantum/oracles";
import { SimulatorFrame, usePlayback } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { GroverPicture, MARK_ALL_UP_TO } from "./GroverPicture";
import { narrate, percent } from "./narration";

const MIN_QUBITS = 2;
const MAX_QUBITS = 6;
/* Two full swings of the chance even for 64 items. */
const LAST_ROUND = 18;
/* A round is two half steps: the oracle, then diffusion. */
const LAST_STEP = 2 * LAST_ROUND;

/* One oracle call done: a sign is flipped and nothing has been given away. */
const OPENING = { numQubits: 3, marked: 5, step: 1 };

const clampInt = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(value)));

/**
 * `?grover_n=&grover_m=&grover_i=` is qubits, marked item and full rounds, with
 * `grover_h=1` after the next oracle call. Null if one of the three is missing.
 */
function linkedState(params: { get(key: string): string | null }) {
  const [n, m, i] = ["grover_n", "grover_m", "grover_i"].map((key) => {
    const raw = params.get(key);
    return raw === null ? NaN : Number(raw);
  });
  if (![n, m, i].every(Number.isFinite)) return null;
  const numQubits = clampInt(n, MIN_QUBITS, MAX_QUBITS);
  const half = params.get("grover_h") === "1" ? 1 : 0;
  return {
    numQubits,
    marked: clampInt(m, 0, 2 ** numQubits - 1),
    step: Math.min(LAST_STEP, 2 * clampInt(i, 0, LAST_ROUND) + half),
  };
}

export function GroverExplorer() {
  const params = useUrlParams();
  const [opening] = useState(() => linkedState(params) ?? OPENING);
  const [numQubits, setNumQubits] = useState(opening.numQubits);
  const [marked, setMarked] = useState(opening.marked);
  const clock = usePlayback({ frames: LAST_STEP + 1, initial: opening.step, fps: 1.2 });
  const step = clock.frame;
  // The shared "Advance" button jumps a tenth of the run, which here would skip every diffusion.
  const reducedMotion = usePrefersReducedMotion();
  const action = reducedMotion
    ? { ...clock.action, onClick: () => clock.seek(step === LAST_STEP ? 0 : step + 1) }
    : clock.action;
  const round = Math.floor(step / 2);
  // The curve keeps what the reader has already seen when they step back.
  const [furthest, setFurthest] = useState(round);
  if (round > furthest) setFurthest(round);

  const link = useSimulatorLink("grover-explorer", {
    grover_n: String(numQubits),
    grover_m: String(marked),
    grover_i: String(round),
    grover_h: step % 2 ? "1" : null,
  });

  const run = useMemo(() => {
    let state = uniformSuperposition(numQubits);
    const labels = state.amplitudes.map((_, i) => state.basisLabel(i));
    const steps = [state];
    for (let s = 1; s <= LAST_STEP; s++) {
      state = s % 2 ? applyPhaseOracle(state, [marked]) : groverDiffusion(state);
      steps.push(state);
    }
    return { labels, values: steps.map((s) => s.amplitudes.map((a) => a.re)) };
  }, [numQubits, marked]);

  const items = 2 ** numQubits;
  const chances = Array.from({ length: Math.max(furthest, round) + 1 }, (_, k) => run.values[2 * k][marked] ** 2);
  const words = narrate({
    step,
    lastStep: LAST_STEP,
    chances: chances.slice(0, round + 1),
    ket: `|${run.labels[marked]}⟩`,
    items,
  });

  const restart = () => {
    clock.seek(0);
    setFurthest(0);
  };

  return (
    <SimulatorFrame
      label="Grover search"
      picture={
        <GroverPicture
          values={run.values[step]}
          previous={step > 0 ? run.values[step - 1] : undefined}
          labels={run.labels}
          marked={marked}
          chances={chances}
          round={round}
          lastRound={LAST_ROUND}
          onMark={setMarked}
        />
      }
      sliders={
        <Slider
          label="Items in the list"
          value={numQubits}
          min={MIN_QUBITS}
          max={MAX_QUBITS}
          step={1}
          format={(qubits) => String(2 ** qubits)}
          onChange={(qubits) => {
            setNumQubits(qubits);
            setMarked(Math.min(marked, 2 ** qubits - 1));
            restart();
          }}
        />
      }
      readouts={
        <Readouts
          items={[
            { label: "Chance of finding it", value: percent(chances[round]) },
            { label: "Oracle calls", value: Math.ceil(step / 2) },
            { label: "One blind guess", value: percent(1 / items) },
          ]}
        />
      }
      action={action}
      step={clock.step}
      time={{
        value: step,
        max: LAST_STEP,
        text: step % 2 ? `round ${round + 1}, flipped` : `round ${round}`,
        onChange: clock.seek,
      }}
      onReset={restart}
      link={link}
      playing={clock.playing}
      sentence={words.sentence}
      tryThis={words.tryThis}
      units={`In this search every amplitude is a real number, and an item's chance is its amplitude squared. A round, or iteration, is one oracle call and then diffusion. ${
        items > MARK_ALL_UP_TO
          ? "When the marked bar or the bar labeled “others” moves, a short line shows where it was."
          : "A short line shows where a bar was one half step ago."
      }`}
    />
  );
}
