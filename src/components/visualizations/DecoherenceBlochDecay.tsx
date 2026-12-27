"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { sphere } from "@/components/figure/Bloch";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Tex } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { blochStateFromAngles, densityMatrixToBlochVector } from "@/lib/quantum/bloch";
import { pureStateDensityMatrix } from "@/lib/quantum/densityMatrix";
import type { Matrix } from "@/lib/quantum/matrix";
import { amplitudeDampingChannel, applyChannelRepeatedly, dephasingChannel } from "@/lib/quantum/openSystems";

const STEP_INTERVAL_MS = 550;
/* |+⟩, on the equator, where both channels change the state most visibly. */
const PLUS = pureStateDensityMatrix(blochStateFromAngles({ theta: Math.PI / 2, phi: 0 }));

/* The Bloch vector after each number of applications, from 0 to `steps`. */
function history(kraus: Matrix[], steps: number) {
  return Array.from({ length: steps + 1 }, (_, n) => densityMatrixToBlochVector(applyChannelRepeatedly(PLUS, kraus, n)));
}

/* Steps after which a quantity that keeps `kept` of itself per step is down to 1/e. */
const timeConstant = (kept: number) => (1 / -Math.log(kept)).toFixed(1);

type ChannelProps = {
  name: string;
  vectors: { x: number; y: number; z: number }[];
  step: number;
};

/* One column of the pair of spheres: a title, the sphere and the arrow's length,
   on three rows so that the two columns stay level. */
function ChannelSphere({ name, vectors, step, strength }: ChannelProps & { strength: ReactNode }) {
  const { x, y, z } = vectors[step];
  const length = Math.hypot(x, y, z);
  // Drawn from `sphere` itself: `Bloch` is at least 280 wide, and two go side by side on a phone.
  const draw = ({ width }: Frame) => {
    const { height, drawing } = sphere({ width }, { state: [x, y, z], names: false, chances: true, maxRadius: 96 }, false);
    return { height, content: drawing };
  };

  return (
    <>
      <p>
        <span className="block font-semibold">{name}</span>
        {strength}
      </p>
      <FigureCanvas
        label={`${name}, Bloch sphere after ${step} steps: x = ${x.toFixed(2)}, z = ${z.toFixed(2)}, length ${length.toFixed(2)}, chance of reading 0 ${Math.round(50 * (1 + z))}%.`}
        widths={[130, 220, 300]}
        draw={draw}
        className="flex items-start justify-center"
      />
      <p className="flex flex-wrap justify-center gap-x-1.5">
        <span>Arrow length</span>
        <span className="font-serif whitespace-nowrap">
          |<i className="mx-0.5">r</i>| = {length.toFixed(3)}
        </span>
      </p>
    </>
  );
}

function ChannelPlot({ name, vectors, step, times }: ChannelProps & { times: ReactNode }) {
  const { x, z } = vectors[step];
  const last = vectors.length - 1;
  const xs = vectors.map((v, n) => [n, v.x] as const);
  const zs = vectors.map((v, n) => [n, v.z] as const);

  const draw = ({ width }: Frame) => {
    const plot = plotFrame({
      width,
      height: 220,
      x: { name: "channel steps", domain: [0, last] },
      y: { name: "Bloch component", domain: [0, 1], ticks: [0, 0.5, 1] },
      right: 22,
    });
    // Each curve is named past its right end, x lifted where the two would touch.
    const end = vectors[last];
    const letter = (text: string, value: number) => (
      <Tex x={plot.right + 8} y={plot.y(value) + 5}>
        {text}
      </Tex>
    );
    return {
      height: 220,
      content: (
        <>
          <Axes plot={plot} />
          <Curve plot={plot} data={zs} />
          <Curve plot={plot} data={xs} dashed />
          <Dots plot={plot} points={[zs[step], xs[step]]} />
          {letter("z", end.z)}
          {letter("x", Math.abs(end.x - end.z) < 0.12 ? end.z + 0.12 : end.x)}
        </>
      ),
    };
  };

  return (
    <div className="mx-auto w-full max-w-105 min-w-0 text-center">
      <p className="mb-2 font-semibold">{name}</p>
      <FigureCanvas
        label={`${name}: x and z of the Bloch vector over ${last} steps. After ${step} steps x is ${x.toFixed(2)} and z is ${z.toFixed(2)}.`}
        widths={[300, 420]}
        draw={draw}
        className="text-left"
      />
      <p className="text-t1 text-ink-2">{times}</p>
    </div>
  );
}

export function DecoherenceBlochDecay({
  gamma = 0.18,
  lambda = 0.18,
  maxSteps = 14,
  ariaLabel,
}: {
  /** Amplitude-damping strength per step (T1 channel), 0–1. */
  gamma?: number;
  /** Pure-dephasing strength per step (Tφ channel), 0–1. */
  lambda?: number;
  maxSteps?: number;
  ariaLabel: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  // Opens a few steps in, so the two arrows already differ.
  const [step, setStep] = useState(() => Math.min(4, maxSteps));
  const [playing, setPlaying] = useState(false);
  const running = playing && step < maxSteps;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setStep((s) => s + 1), STEP_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [running, step]);

  const damped = useMemo(() => history(amplitudeDampingChannel(gamma), maxSteps), [gamma, maxSteps]);
  const dephased = useMemo(() => history(dephasingChannel(lambda), maxSteps), [lambda, maxSteps]);

  const size = ({ x, y, z }: { x: number; y: number; z: number }) => Math.hypot(x, y, z).toFixed(2);
  // No-break spaces keep "z = 0.00" on one line.
  const at = ({ z }: { z: number }) => `z\u00a0=\u00a0${z.toFixed(2)}`;
  const sentence = `After ${step} step${step === 1 ? "" : "s"}, amplitude damping leaves an arrow of length ${size(damped[step])} at ${at(damped[step])}, on its way to |0⟩. Dephasing leaves length ${size(dephased[step])} at ${at(dephased[step])}: the coherence shrinks and the populations stay put.`;

  const goTo = (next: number) => {
    setPlaying(false);
    setStep(next);
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Both arrows start at |+⟩. Damping shrinks the coherence x at half the rate it closes the gap between z, the population difference, and 1, so T₂ = 2T₁ when nothing else acts. Pure dephasing shrinks x and leaves z at 0. The percentages are the chances of reading 0 or 1."
    >
      <div role="group" aria-label={ariaLabel} className="@container font-sans">
        <div className="grid grid-flow-col grid-cols-2 grid-rows-[auto_auto_auto] gap-x-3 gap-y-1 text-center @min-[40rem]:gap-x-10">
          <ChannelSphere
            name="Amplitude damping"
            strength={
              <>
                T<sub>1</sub>, γ = {gamma.toFixed(2)}
              </>
            }
            vectors={damped}
            step={step}
          />
          <ChannelSphere
            name="Pure dephasing"
            strength={
              <>
                T<sub>φ</sub>, λ = {lambda.toFixed(2)}
              </>
            }
            vectors={dephased}
            step={step}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-rule py-3">
          {!reducedMotion && (
            <button
              type="button"
              className="btn min-w-24"
              onClick={() => {
                if (!running && step >= maxSteps) setStep(0);
                setPlaying(!running);
              }}
            >
              {running ? "Pause" : "Play"}
            </button>
          )}
          {/* aria-disabled, so the button keeps focus at the last step. */}
          <button
            type="button"
            className="btn-text min-w-11 justify-center aria-disabled:text-ink-2 aria-disabled:no-underline"
            aria-disabled={step >= maxSteps}
            onClick={() => goTo(Math.min(maxSteps, step + 1))}
          >
            Step
          </button>
          <Slider
            label={
              <>
                Channel steps <i className="font-serif">n</i>
              </>
            }
            className="min-w-40 flex-1 max-sm:order-last max-sm:basis-full"
            value={step}
            min={0}
            max={maxSteps}
            step={1}
            onChange={goTo}
          />
          <button type="button" className="btn-text min-w-11 justify-center" onClick={() => goTo(0)}>
            Reset
          </button>
        </div>

        <div className="mt-6 grid gap-x-10 gap-y-6 @min-[40rem]:grid-cols-2">
          <ChannelPlot
            name="Amplitude damping"
            vectors={damped}
            step={step}
            times={
              <>
                T<sub>1</sub> = {timeConstant(1 - gamma)} steps, T<sub>2</sub> = {timeConstant(Math.sqrt(1 - gamma))} steps
              </>
            }
          />
          <ChannelPlot
            name="Pure dephasing"
            vectors={dephased}
            step={step}
            times={
              <>
                T<sub>φ</sub> = {timeConstant(1 - lambda)} steps
              </>
            }
          />
        </div>

        <p className="mt-4 font-serif">{sentence}</p>
        {/* Silent while playing, or each step would cut off the one before. */}
        <p aria-live="polite" aria-atomic="true" className="sr-only">
          {running ? "" : sentence}
        </p>
      </div>
    </Figure>
  );
}
