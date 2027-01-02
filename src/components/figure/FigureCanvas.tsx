"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { COLOR, NARROW, SERVER_WIDTHS } from "./spec";

export type Frame = {
  /** Drawing width in CSS pixels. One unit of the drawing is one pixel. */
  width: number;
  /** True under 600: use the phone geometry. */
  narrow: boolean;
  /** Unique per drawing, for clipPath and gradient ids. */
  id: string;
};

/** `label` replaces the canvas's name where what is drawn depends on the width. */
export type Drawing = { height: number; content: ReactNode; label?: string };

/* The wide server drawing is shown from this share of its width, shrunk to fit
   until the real width is measured. A desktop scrollbar or a tablet column
   leaves a little less than 900, and that must not switch to the phone drawing
   and back. */
const WIDE_FROM = 0.92;

const listeners = new WeakMap<Element, (width: number) => void>();
let observer: ResizeObserver | undefined;

/** One ResizeObserver for every figure on the page. */
function observeWidth(element: Element, onWidth: (width: number) => void) {
  observer ??= new ResizeObserver((entries) => {
    for (const entry of entries) listeners.get(entry.target)?.(entry.contentRect.width);
  });
  listeners.set(element, onWidth);
  observer.observe(element);
  return () => {
    observer?.unobserve(element);
    listeners.delete(element);
  };
}

const noSubscribe = () => () => {};

/**
 * An SVG drawn at true pixel size, so type never scales.
 *
 * `draw` must be a pure function of the frame that works for any width from
 * 280 (or the first of `widths`, if smaller or with `shrink`) up to the last of `widths`. The server runs it at every one of `widths`,
 * and CSS shows the one that fits; after hydration, and on a mount in the
 * browser, it runs at the measured width. So that nothing jumps, the height and the layout may change only at a
 * server width (the last one counts from `wideFrom`, 92% of it by default) or
 * where the CSS around the figure reserves the room. Because `draw` is a
 * function, the figure that calls this must be a client component.
 *
 * Use `role="group"` when the drawing holds controls, so they stay reachable.
 */
export function FigureCanvas({
  label,
  draw,
  widths = SERVER_WIDTHS,
  wideFrom,
  smallest,
  shrink = false,
  role = "img",
  className,
}: {
  /** Accessible name: a sentence saying what the figure shows. */
  label: string;
  draw: (frame: Frame) => Drawing;
  /** Phone and largest drawing width; a wider container leaves the rest empty.
      Widths in between, in order, are drawn too and shown from their own width.
      With only two, 600 is added for tablets if the wide drawing starts above it. */
  widths?: readonly number[];
  /** Container width from which the server shows the wide drawing. */
  wideFrom?: number;
  /** One more server drawing, for containers well under the phone width. Only for
      a figure that wraps, whose height would otherwise jump on hydration. */
  smallest?: number;
  /** For a `draw` that needs the whole phone width, the first of `widths`: a
      narrower box shrinks that drawing to fit, so its edge cuts nothing off. */
  shrink?: boolean;
  role?: "img" | "group";
  className?: string;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  // False on the server and on the first render of hydration.
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  /* null: not measured, so every server width is drawn. 0: mounted in the
     browser, so nothing is drawn until the box has been read, before paint. */
  const [measured, setMeasured] = useState<number | null>(inBrowser ? 0 : null);
  // A figure made for a narrow column says so with a first width under 280.
  const floor = shrink ? widths[0] : Math.min(280, widths[0]);

  useLayoutEffect(() => {
    if (measured !== 0) return;
    const element = box.current!;
    // A box with no width is hidden, and gets every server width until it is
    // shown. The width itself is not clientWidth, which rounds: the observer's
    // is unrounded, and floored below.
    setMeasured(element.clientWidth > 0 ? Math.max(floor, Math.floor(parseFloat(getComputedStyle(element).width))) : null);
  }, [measured, floor]);

  useEffect(
    () =>
      observeWidth(box.current!, (width) => {
        // Zero means hidden (a closed <details>): keep what is there. Under
        // the floor, which `draw` need not handle, the SVG shrinks to fit.
        if (width > 0) setMeasured(Math.max(floor, Math.floor(width)));
      }),
    [floor],
  );

  const phone = widths[0];
  const largest = widths[widths.length - 1];
  const threshold = wideFrom ?? Math.round(largest * WIDE_FROM);
  // Tablets get a drawing of their own, the narrowest with the wide geometry, so
  // that it is never shrunk.
  const between = widths.length > 2 ? widths.slice(1, -1) : threshold > NARROW && largest > NARROW ? [NARROW] : [];
  // The drawings above the phone one: [drawing width, container width it shows from].
  const steps = [...between.map((width) => [width, width]), [largest, threshold]];
  // The same share of the phone drawing as of the wide one.
  const under = smallest === undefined ? undefined : Math.round(phone * WIDE_FROM);
  // Names the CSS below, which differs with the set of drawings.
  const sheets = `${steps.map(([, from]) => from).join("-")}${under ? `s${under}` : ""}`;
  /* 0 is the phone drawing, then one per step. */
  const shown = (i: number) => `fc${i}-${sheets}`;

  const sheet = (width: number, key: string, visibility?: string) => {
    const drawn = draw({ width, narrow: width < NARROW, id: `${id}${key}` });
    const { height, content } = drawn;
    return (
      <svg
        key={key}
        className={visibility}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role={role}
        aria-label={drawn.label ?? label}
        fill={COLOR.ink}
        style={{ maxWidth: "100%", height: "auto" }}
      >
        {content}
      </svg>
    );
  };

  return (
    <div ref={box} className={`@container w-full min-w-0${className ? ` ${className}` : ""}`}>
      {measured === null ? (
        <>
          <style href={`figure-canvas-${sheets}`} precedence="default">
            {`${steps.map((_, i) => `.${shown(i + 1)},`).join("")}.fc-small-${sheets}{display:none}` +
              (under ? `@container (width<${under}px){.fc-small-${sheets}{display:block}.${shown(0)}{display:none}}` : "") +
              steps
                .map(([, from], i) => `@container (min-width:${from}px){.${shown(i + 1)}{display:block}.${shown(i)}{display:none}}`)
                .join("")}
          </style>
          {smallest !== undefined && sheet(smallest, "s", `fc-small-${sheets}`)}
          {sheet(phone, "p", shown(0))}
          {steps.map(([width], i) => sheet(width, `w${i}`, shown(i + 1)))}
        </>
      ) : (
        measured > 0 && sheet(Math.min(measured, largest), "m")
      )}
    </div>
  );
}
