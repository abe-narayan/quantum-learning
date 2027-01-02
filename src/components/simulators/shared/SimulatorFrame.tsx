"use client";

/**
 * The one frame every simulator sits in (docs/DESIGN_SYSTEM.md, section 4).
 * One white panel: picture, controls and a strip whose order never changes,
 * then one sentence on what is happening, one thing to try, and the units.
 *
 * It is laid out by the width of its own box, so it works on its own page and
 * inside a lesson column:
 *   880 and up   picture, controls at the right, strip below
 *   680 to 879   picture, strip, controls in rows
 *   560 to 679   the same, with the time slider on its own line
 *   under 560    one column
 * The DOM order is picture, strip, controls, notes, which is the phone order.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

type Action = { onClick: () => void; disabled?: boolean };

export type SimulatorFrameProps = {
  /** Name of the simulator, for screen readers. */
  label: string;
  /** Usually a FigureCanvas, with `role="group"` and at least one Handle. */
  picture: ReactNode;
  /** What goes under the strip in one column, so that the main button stands
      directly under the drawing. Not shown from 560px up, where the picture or
      the settings hold it. */
  phoneBelow?: ReactNode;
  /** A Segmented with at most four setups. */
  setups?: ReactNode;
  /** In narrow one column the setups stand above the picture: for a picture
      whose height depends on the setup, so that the chooser stays put. */
  setupsOnTop?: boolean;
  /** At most three Slider elements, in a fragment. */
  sliders?: ReactNode;
  /** A Readouts with at most three items. */
  readouts?: ReactNode;
  /** The one solid button: Play, Measure, Run. */
  action?: Action & { label: string };
  /** Controls that belong beside the main action, such as a row of gates. */
  extra?: ReactNode;
  step?: Action;
  /** The time slider. `text` is what is printed beside it, such as "t = 13.0".
      `label` names it where what it moves through is not time. */
  time?: {
    value: number;
    max: number;
    text: string;
    label?: string;
    disabled?: boolean;
    onChange: (value: number) => void;
  };
  speed?: { value: number; options?: readonly number[]; onChange: (value: number) => void };
  onReset?: () => void;
  /** What useSimulatorLink returns. */
  link?: { copied: boolean; failed?: boolean; copy: () => void };
  /** One sentence on what is happening now. Read out when it changes. */
  sentence: ReactNode;
  /** One thing to try. */
  tryThis?: ReactNode;
  /** About the longest the two get together. Its room is kept, so that what is
      under them does not move as the reader changes the figure. */
  hold?: string;
  /** Units and scales. Say "natural units" if there are none. */
  units: ReactNode;
  /** True while time runs on its own: nothing is read out until it stops. */
  playing?: boolean;
  className?: string;
};

export function SimulatorFrame({
  label,
  picture,
  phoneBelow,
  setups,
  setupsOnTop,
  sliders,
  readouts,
  action,
  extra,
  step,
  time,
  speed,
  onReset,
  link,
  sentence,
  tryThis,
  hold,
  units,
  playing = false,
  className,
}: SimulatorFrameProps) {
  const speeds = speed?.options ?? [1, 2];
  /* On a short wide screen the strip is below the first screen, so the main
     button stands at the top of the side panel. Not where `extra` has controls
     that belong beside it. */
  const raised = !extra;
  const mainButton = (place: string) => (
    <button
      type="button"
      // Wide enough for "Advance", which replaces "Play" under reduced motion.
      // In one column the main button takes its own line wherever the others
      // would not fit beside it and Copy link would drop alone.
      className={cn("btn min-w-25 px-4 aria-disabled:opacity-45", place)}
      // Not `disabled`: a button that goes dead under the keyboard drops the focus on the page.
      aria-disabled={action?.disabled || undefined}
      onClick={() => action?.disabled || action?.onClick()}
    >
      {action?.label}
    </button>
  );

  return (
    <section data-simulator aria-label={label} className={cn("not-prose @container/sim font-sans text-t2 text-ink", className)}>
      <div className="panel">
        <div className="grid grid-cols-1 @min-[880px]/sim:grid-cols-[minmax(0,1fr)_clamp(18rem,27cqi,21.75rem)] @min-[880px]/sim:[reading-flow:grid-rows]">
          <div className="@container min-w-0">
            {setups && setupsOnTop && <div className="px-5 pt-4 @min-[600px]/sim:hidden">{setups}</div>}
            {/* The height is held before the drawing is measured, so nothing
                moves. It is the rule of usePictureHeight, in CSS. */}
            <div className="relative h-full min-h-[clamp(260px,85cqi,530px)] [@media(width>=600px)_and_(height<=500px)]:min-h-65">
              {picture}
            </div>
          </div>

          <div
            role="group"
            aria-label="Playback"
            className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-rule px-5 py-2.5 @min-[560px]/sim:gap-x-5 @min-[560px]/sim:px-7 @min-[560px]/sim:py-3 @min-[880px]/sim:col-span-2 @min-[880px]/sim:row-start-2"
          >
            {action && mainButton(cn(step && "@max-[560px]/sim:basis-full", raised && "@min-[880px]/sim:[@media(height<=820px)]:hidden"))}
            {extra}
            {step && (
              <button
                type="button"
                className="btn-text aria-disabled:text-ink-2 aria-disabled:no-underline"
                aria-disabled={step.disabled || undefined}
                onClick={() => step.disabled || step.onClick()}
              >
                Step
              </button>
            )}
            {time && (
              <div className="order-last flex min-w-0 basis-full items-center gap-4 @min-[680px]/sim:order-none @min-[680px]/sim:basis-0 @min-[680px]/sim:grow">
                <input
                  type="range"
                  className="min-w-0 flex-1 disabled:cursor-default disabled:opacity-40"
                  aria-label={time.label ?? "Time"}
                  disabled={time.disabled}
                  aria-valuetext={time.text}
                  min={0}
                  max={time.max}
                  value={time.value}
                  onChange={(event) => time.onChange(Number(event.target.value))}
                  style={{ "--p": `${(100 * time.value) / time.max}%` } as CSSProperties}
                />
                <span className="min-w-19.5 whitespace-nowrap">{time.text}</span>
              </div>
            )}
            {speed && (
              <button
                type="button"
                // Nothing runs by itself under reduced motion. The slot stays, so
                // the strip does not reflow.
                className="btn-text motion-reduce:invisible"
                onClick={() => speed.onChange(speeds[(speeds.indexOf(speed.value) + 1) % speeds.length])}
              >
                Speed {speed.value}×
              </button>
            )}
            {onReset && (
              <button type="button" className="btn-text" onClick={onReset}>
                Reset
              </button>
            )}
            {link && (
              <button type="button" className="btn-text min-w-24" onClick={link.copy}>
                {link.failed ? "Copy failed" : link.copied ? "Copied" : "Copy link"}
              </button>
            )}
          </div>

          {phoneBelow && <div className="min-w-0 @min-[560px]/sim:hidden">{phoneBelow}</div>}

          <div
            role="group"
            aria-label="Settings"
            className="flex min-w-0 flex-col gap-4 border-t border-rule p-5 @min-[560px]/sim:px-7 @min-[880px]/sim:col-start-2 @min-[880px]/sim:row-start-1 @min-[880px]/sim:border-t-0 @min-[880px]/sim:border-l [@media(width>700px)_and_(height<=820px)]:gap-2.5 [@media(width>700px)_and_(height<=820px)]:py-3.5 [@media(width>700px)_and_(height<=820px)]:leading-snug [@media(width>700px)_and_(height<=820px)_and_(pointer:fine)]:[&_input]:h-7"
          >
            {action && raised && mainButton("hidden self-start @min-[880px]/sim:[@media(height<=820px)]:inline-block")}
            {setups && (
              // Side by side only where the box is also 30em wide, or large text is cut off.
              <div
                className={cn(
                  "@min-[560px]/sim:@min-[30em]/sim:@max-[880px]/sim:[&_.seg]:auto-cols-fr @min-[560px]/sim:@min-[30em]/sim:@max-[880px]/sim:[&_.seg]:grid-flow-col @min-[560px]/sim:@min-[30em]/sim:@max-[880px]/sim:[&_.seg]:grid-cols-none",
                  setupsOnTop && "@max-[600px]/sim:hidden",
                )}
              >
                {setups}
              </div>
            )}
            {sliders && (
              // Three in a row keep their end numbers level: a mark's name goes under them.
              <div className="grid gap-x-7 gap-y-3.5 @min-[560px]/sim:@min-[30em]/sim:@max-[880px]/sim:grid-cols-3 @min-[560px]/sim:@min-[30em]/sim:@max-[880px]/sim:[&>:only-child]:col-span-2 @min-[560px]/sim:@min-[30em]/sim:@max-[880px]/sim:[&_[data-mark]]:order-last [@media(width>700px)_and_(height<=820px)]:gap-y-1.5">
                {sliders}
              </div>
            )}
            {readouts && (
              <div className="border-t border-rule pt-3.5 @min-[560px]/sim:@max-[880px]/sim:[&_dl]:flex @min-[560px]/sim:@max-[880px]/sim:[&_dl]:flex-wrap @min-[560px]/sim:@max-[880px]/sim:[&_dl]:gap-x-9 [@media(width>700px)_and_(height<=820px)]:pt-2">
                {readouts}
              </div>
            )}
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {link?.copied ? "Link copied to the clipboard." : link?.failed ? "The link could not be copied." : ""}
      </p>
      <Notes sentence={sentence} tryThis={tryThis} hold={hold} units={units} playing={playing} />
    </section>
  );
}

const QUIET_MS = 600;

/**
 * The words under the panel. The sentence is repeated in a live region only
 * once it has held still, and never while time is running, so a screen reader
 * hears where things ended up and not every frame on the way.
 */
function Notes({
  sentence,
  tryThis,
  hold,
  units,
  playing,
}: Pick<SimulatorFrameProps, "sentence" | "tryThis" | "hold" | "units"> & { playing: boolean }) {
  const shown = useRef<HTMLSpanElement>(null);
  const said = useRef<string | null>(null);
  const [announced, setAnnounced] = useState("");

  useEffect(() => {
    const text = shown.current?.textContent ?? "";
    // What is on screen at load is not news.
    said.current ??= text;
    if (playing || text === said.current) return;
    const timeout = setTimeout(() => {
      said.current = text;
      setAnnounced(text);
    }, QUIET_MS);
    return () => clearTimeout(timeout);
  });

  return (
    <div className="mt-5.5 grid gap-3.5 @min-[900px]/sim:grid-cols-[minmax(0,40rem)_minmax(0,20rem)] @min-[900px]/sim:justify-between @min-[900px]/sim:gap-14">
      <div className="grid max-w-measure content-start font-serif text-t3 leading-normal text-pretty [&>p]:[grid-area:1/1]">
        <p>
          <span ref={shown}>{sentence}</span> {tryThis}
        </p>
        {hold && (
          <p aria-hidden className="invisible">
            {hold}
          </p>
        )}
      </div>
      <p role="status" className="sr-only">
        {announced}
      </p>
      <div className="cap">{units}</div>
    </div>
  );
}

/**
 * Time for a simulator: a frame number that Play advances, with what the strip
 * needs to drive it. Under reduced motion nothing runs by itself; the main
 * button jumps a tenth of the run.
 */
export function usePlayback({ frames, initial = 0, fps = 30 }: { frames: number; initial?: number; fps?: number }) {
  const end = frames - 1;
  const [at, setAt] = useState(initial);
  const [running, setRunning] = useState(false);
  const [rate, setRate] = useState(1);
  const reducedMotion = usePrefersReducedMotion();
  const frame = Math.min(at, end);
  const playing = running && !reducedMotion && frame < end;

  useEffect(() => {
    if (!playing) return;
    let before = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      // The 2 ms of slack keeps a 60 Hz screen from dropping to every third frame.
      if (now - before >= 1000 / fps - 2) {
        before = now;
        setAt((value) => Math.min(end, value + rate));
      }
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, rate, fps, end]);

  /** Go to a frame and stop there. */
  const seek = (next: number) => {
    setRunning(false);
    setAt(Math.max(0, Math.min(end, next)));
  };

  const toggle = () => {
    if (reducedMotion) return seek(frame >= end ? 0 : frame + Math.ceil(end / 10));
    if (playing) return setRunning(false);
    if (frame >= end) setAt(0);
    setRunning(true);
  };

  return {
    frame,
    playing,
    seek,
    action: { label: reducedMotion ? "Advance" : playing ? "Pause" : "Play", onClick: toggle },
    step: { onClick: () => seek(frame + 1), disabled: frame >= end },
    speed: { value: rate, onChange: setRate },
  };
}

function onResize(listener: () => void) {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
}

/* A phone held sideways, the one screen too short for a full picture. */
const sideways = () => window.matchMedia("(width >= 600px) and (height <= 500px)").matches;

/**
 * Server drawing widths for a FigureCanvas in the frame: a phone, a tablet, a
 * lesson column, a small desktop and the full page.
 */
export const PICTURE_WIDTHS = [350, 600, 684, 840, 948] as const;

/**
 * How tall to draw a picture of a given width: 0.85 of it, between 260 and 530.
 * It does not follow the height of the window, which the server cannot know, so
 * nothing jumps at hydration (except on a phone held sideways, which gets 260).
 */
export function usePictureHeight() {
  const short = useSyncExternalStore(onResize, sideways, () => false);
  return (width: number) => (short ? 260 : Math.round(Math.max(260, Math.min(530, width * 0.85))));
}
