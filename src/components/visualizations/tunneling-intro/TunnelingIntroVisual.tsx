"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { Button } from "@/components/ui/Button";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { buildTunnelingTrajectory, TOTAL_FRAMES } from "./tunnelingTrajectory";
import { TunnelingIntroCanvas } from "./TunnelingIntroCanvas";

/** Milliseconds between displayed frames during autoplay — 90 frames at this rate is a ~4s pass, long enough to read as the packet actually crossing the barrier, short enough to stay a brief companion rather than a looping background animation. */
const FRAME_INTERVAL_MS = 45;

function describeFrame(transmittedFraction: number, reflectedFraction: number, frameIndex: number): string {
  const transmittedPct = Math.round(transmittedFraction * 100);
  const reflectedPct = Math.round(reflectedFraction * 100);

  if (frameIndex >= TOTAL_FRAMES) {
    return `The packet has finished with the barrier. About ${transmittedPct}% of the probability got through to the far side and ${reflectedPct}% was reflected, although the barrier is taller than the packet's average energy.`;
  }
  if (transmittedFraction > 0.002) {
    return "Wavefunction packet partially transmitted through the barrier; interaction with the classically forbidden region is in progress.";
  }
  if (frameIndex > 0) {
    return "Wavefunction packet approaching the potential barrier, which is taller than the packet's energy.";
  }
  return "Wavefunction packet starting on the left, about to approach a potential barrier taller than its energy.";
}

/**
 * A brief, motion-forward companion to the full Wavefunction Explorer's
 * "Tunneling Through a Barrier" preset (`LazyWavefunctionExplorer`,
 * embedded later in this lesson): a short, real trajectory — not a
 * scripted sketch — of a Gaussian packet hitting a barrier taller than
 * its energy, computed once with the exact same split-operator engine
 * (`SplitOperatorEvolver`) and then played back frame by frame. Meant to
 * sit near the top of the lesson, in the Motivation/Intuition area,
 * before the reader has seen any of the math — "watch this happen," not
 * "here is a tool to explore."
 *
 * Deliberately much lighter than the full explorer: no sliders, no
 * preset picker, no comparison panel. The one scenario, autoplayed
 * once, with a Replay button for a second look.
 */
export function TunnelingIntroVisual() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const trajectory = useMemo(() => buildTunnelingTrajectory(), []);

  const [frameIndex, setFrameIndex] = useState(prefersReducedMotion ? TOTAL_FRAMES : 0);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || !isPlaying) return;

    intervalRef.current = setInterval(() => {
      setFrameIndex((prev) => {
        if (prev >= TOTAL_FRAMES) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, FRAME_INTERVAL_MS);

    return () => {
      if (intervalRef.current !== null) clearInterval(intervalRef.current);
    };
  }, [isPlaying, prefersReducedMotion]);

  function handleReplay() {
    setFrameIndex(0);
    setIsPlaying(true);
  }

  const frame = trajectory.frames[Math.min(frameIndex, trajectory.frames.length - 1)];
  const ariaLabel = describeFrame(frame.transmittedFraction, frame.reflectedFraction, frameIndex);
  const hasFinished = frameIndex >= TOTAL_FRAMES;

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          A Gaussian wave packet meets a barrier taller than its average energy. The curve is{" "}
          <span className="whitespace-nowrap">
            |<i>ψ</i>(<i>x</i>)|<sup>2</sup>
          </span>
          , computed step by step from the Schrödinger equation. Less than 5% of what gets through comes from energies
          above the barrier. The barrier&rsquo;s height is drawn on its own scale.
        </>
      }
    >
      <TunnelingIntroCanvas
        grid={trajectory.grid}
        frame={frame}
        maxDensity={trajectory.maxDensity}
        barrierLeftEdge={trajectory.barrierLeftEdge}
        barrierRightEdge={trajectory.barrierRightEdge}
        barrierHeight={trajectory.barrierHeight}
        ariaLabel={ariaLabel}
      />
      {!prefersReducedMotion && (
        // `aria-disabled`, not `disabled`: pressing Replay is what disables it,
        // and a natively disabled button would drop the keyboard focus it holds.
        <Button
          variant="secondary"
          onClick={() => {
            if (isPlaying && !hasFinished) return;
            handleReplay();
          }}
          aria-disabled={isPlaying && !hasFinished}
          className="mt-3 aria-disabled:pointer-events-none aria-disabled:opacity-50"
        >
          Replay
        </Button>
      )}
    </Figure>
  );
}
