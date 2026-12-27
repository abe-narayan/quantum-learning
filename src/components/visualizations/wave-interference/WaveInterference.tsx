"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { centerIntensity, CLASSICAL_SUM, MAX_INTENSITY, WaveInterferenceCanvas } from "./WaveInterferenceCanvas";

const TWO_PI = 2 * Math.PI;
const PLAY_INTERVAL_MS = 50;
/** A full 0 to 2π sweep takes about 6.5 s, slow enough to follow the fringes. */
const PHASE_STEP_PER_TICK = TWO_PI / 130;
/** The slider step nearest 2π/3. A lesson whose hint quotes another phase passes `initialPhase`. */
const INITIAL_PHASE = 2.09;

/* The symbols in the math face: a sans capital I reads as a bar. */
const A2 = (
  <span className="font-serif">
    <i>A</i>
    <sup>2</sup>
  </span>
);

export function WaveInterference({ tryThisHint, initialPhase = INITIAL_PHASE }: { tryThisHint: string; initialPhase?: number }) {
  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState(initialPhase);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    // One full sweep, then stop.
    let swept = 0;
    const timer = setInterval(() => {
      swept += PHASE_STEP_PER_TICK;
      if (swept >= TWO_PI) setPlaying(false);
      else setPhase((p) => (p + PHASE_STEP_PER_TICK) % TWO_PI);
    }, PLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [playing]);

  const goTo = (next: number) => {
    setPlaying(false);
    setPhase(next);
  };

  const center = centerIntensity(phase);
  const share = (center / MAX_INTENSITY).toFixed(3); // (1 + cos φ) / 2

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The curve adds the two amplitudes and then squares, and the dots are single hits drawn at random from it. The
          green band squares each amplitude first and then adds. That’s the classical sum, the same all over the screen.
          The screen is drawn much closer to the slits than the distance the fringes are computed with.
          <span className="mt-2 block">{tryThisHint}</span>
        </>
      }
    >
      <WaveInterferenceCanvas phase={phase} />

      <Readouts
        className="mt-4 max-w-md font-sans"
        items={[
          {
            label: (
              <>
                At the center
                <span className="block font-serif whitespace-nowrap">
                  <i>I</i> = 4<i>A</i>
                  <sup>2</sup> cos<sup>2</sup>(<i>φ</i>/2)
                </span>
              </>
            ),
            value: (
              <>
                {center.toFixed(3)} {A2}
              </>
            ),
          },
          {
            label: (
              <span className="font-serif">
                <i>I</i>/4<i>A</i>
                <sup>2</sup>
              </span>
            ),
            value: share,
          },
          {
            label: "Classical sum",
            value: (
              <>
                {CLASSICAL_SUM.toFixed(3)} {A2}
              </>
            ),
          },
        ]}
      />

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-rule pt-4 font-sans">
        {!reducedMotion && (
          <button type="button" className="btn min-w-24" onClick={() => setPlaying(!playing)}>
            {playing ? "Pause" : "Play"}
          </button>
        )}
        <Slider
          label="Phase φ"
          className="min-w-40 flex-1 max-sm:order-last max-sm:basis-full"
          value={phase}
          min={0}
          max={TWO_PI}
          step={0.01}
          format={(value) => `${value.toFixed(2)} rad`}
          endLabels={["0", "2π"]}
          onChange={goTo}
        />
        <button type="button" className="btn-text min-w-11 justify-center" onClick={() => goTo(initialPhase)}>
          Reset
        </button>
      </div>

      {/* The slider says only φ, so the result is announced here, once play stops. */}
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {playing ? "" : `Center intensity over its maximum, I over 4 A squared: ${share}.`}
      </p>
    </Figure>
  );
}
