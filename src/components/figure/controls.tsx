"use client";

/**
 * The controls of figures and simulators: a slider, a segmented choice, a list
 * of readouts, and a handle for dragging things inside an SVG.
 */
import { useEffect, useId, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Point } from "./marks";
import { formatTick } from "./scale";
import { COLOR, STROKE } from "./spec";

/* A control is set in the interface face at its size, also inside a lesson's
   prose. `:where` leaves any class of the caller's stronger. */
const INTERFACE_TYPE = "[:where(&)]:font-sans [:where(&)]:text-t2";

/** The decimals it takes to write `value`, at most 3. */
function decimals(value: number) {
  let places = 0;
  while (places < 3 && Math.abs(value * 10 ** places - Math.round(value * 10 ** places)) > 1e-9) places++;
  return places;
}

/**
 * A range input with its value at the right and its two ends printed below.
 * `mark` puts a tick at a special value and names it under the track; a value
 * outside the range is printed there instead.
 */
export function Slider({
  label,
  value,
  min,
  max,
  step = (max - min) / 100,
  unit,
  format,
  mark,
  ends = true,
  reserve,
  endLabels,
  disabled,
  onChange,
  className,
}: {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Printed after the value, with a space unless it is a degree sign. */
  unit?: string;
  /** Default: as many decimals as `step` needs (at most 3), and π as π. */
  format?: (value: number) => string;
  mark?: { value: number; label: string };
  /** `false` for a slider over named frames: no end numbers, and a long value wraps. */
  ends?: boolean;
  /** Every value the slider prints, so that the longest sets the height and the
      track does not move under a drag. */
  reserve?: readonly string[];
  /** What is printed at the ends. Default: `min` and `max` through `format`. */
  endLabels?: readonly [string, string];
  disabled?: boolean;
  onChange: (value: number) => void;
  className?: string;
}) {
  const id = useId();
  const print =
    format ??
    ((v: number) => {
      const exact = formatTick(v);
      if (exact.includes("π")) return exact;
      return formatTick(Number(v.toFixed(Math.max(decimals(step), decimals(min)))));
    });
  const text = print(value) + (unit ? (unit === "°" ? unit : ` ${unit}`) : "");
  // Not `print`, which would round an end to the step's decimals.
  const [low, high] = endLabels ?? [min, max].map(format ?? formatTick);
  const share = (v: number) => Math.min(1, Math.max(0, (v - min) / (max - min)));
  const marked = mark !== undefined && mark.value >= min && mark.value <= max;
  const at = marked ? share(mark.value) : 0;
  // Where the centre of the 12px thumb is when the value is the marked one.
  const markLeft = `calc(${at * 100}% + ${6 - 12 * at}px)`;

  return (
    // A disabled range looks like a live one without the fade.
    <div className={cn("flex min-w-0 flex-col", disabled && "opacity-50", INTERFACE_TYPE, className)}>
      <div className={cn("flex items-baseline justify-between gap-x-3", !ends && "flex-wrap")}>
        <label htmlFor={id}>{label}</label>
        {reserve ? (
          // All in one cell; only the current one is seen or read out.
          <span className="ml-auto grid justify-items-end text-right font-semibold [&>*]:[grid-area:1/1]">
            <span>{text}</span>
            {reserve.map((other, i) => (
              <span key={i} className="invisible">
                {other}
              </span>
            ))}
          </span>
        ) : (
          <span className={cn("font-semibold", ends && "whitespace-nowrap")}>{text}</span>
        )}
      </div>
      <div className="relative">
        {marked && (
          <span
            aria-hidden
            className="absolute top-1/2 h-4 w-px -translate-x-1/2 -translate-y-1/2 bg-ink-2"
            style={{ left: markLeft }}
          />
        )}
        <input
          id={id}
          type="range"
          // The ring runs inside the 32 px box, or it cuts into the label above.
          className="relative focus-visible:-outline-offset-3"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-valuetext={text}
          aria-describedby={mark ? `${id}-mark` : undefined}
          style={{ "--p": `${share(value) * 100}%` } as CSSProperties}
        />
      </div>
      {mark && (
        // A line of its own, kept while the value is off the scale so that
        // nothing below it moves. `data-mark` lets a row of sliders put it last.
        <div data-mark id={`${id}-mark`} className="relative min-h-5 text-t1 leading-tight">
          {marked ? (
            // Shifted by the same share of its own width, the name always spans
            // its tick and never leaves the box.
            <span className="absolute whitespace-nowrap" style={{ left: markLeft, translate: `${-at * 100}% 0` }}>
              {mark.label}
              <span className="sr-only"> at {print(mark.value)}</span>
            </span>
          ) : (
            <span className={cn("block text-ink-2", mark.value > max && "text-right")}>
              {mark.label} {print(mark.value)}, off scale
            </span>
          )}
        </div>
      )}
      <div
        aria-hidden
        className={cn("flex justify-between gap-2 text-t1 leading-tight text-ink-2", !ends && "hidden")}
      >
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}

const ARROW_STEPS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * A few choices, at most one of them on: a radio group, arrow keys included.
 * A `value` that names no option (a setting the reader has since changed by
 * hand) leaves all of them off.
 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
  className,
}: {
  /** Accessible name of the group. */
  label: string;
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = options.findIndex((option) => option.value === value);
  /* Two columns unless the caller sets its own. */
  const twoColumns = options.length !== 3 && !className?.includes("grid-cols");
  /* The one stop in the Tab order. */
  const stop = Math.max(0, selected);

  const move = (event: KeyboardEvent) => {
    const arrow = ARROW_STEPS[event.key];
    if (!arrow) return;
    event.preventDefault();
    const next = (stop + arrow[0] + arrow[1] + options.length) % options.length;
    onChange(options[next].value);
    buttons.current[next]?.focus();
  };

  return (
    // Each choice draws its own hairline, so that a cell left empty by the
    // caller's columns stays white instead of showing as a block of ink.
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("seg bg-panel [&>button]:shadow-[0_0_0_1px_var(--ink)]", options.length === 3 && "grid-cols-3", className)}
    >
      {options.map((option, i) => (
        <button
          key={option.value}
          ref={(node) => {
            buttons.current[i] = node;
          }}
          type="button"
          role="radio"
          aria-checked={i === selected}
          tabIndex={i === stop ? 0 : -1}
          disabled={disabled}
          // In two columns an odd last choice takes the whole row.
          className={cn(
            "disabled:cursor-default disabled:opacity-50",
            twoColumns && options.length % 2 === 1 && i === options.length - 1 && "col-span-2",
          )}
          onClick={() => onChange(option.value)}
          onKeyDown={move}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** The line under a figure that says what the choice shows. Every text takes the
    same cell, so the tallest holds the room and picking another moves nothing. */
export function HeldText({
  texts,
  current,
  className,
}: {
  texts: readonly ReactNode[];
  current: number;
  className?: string;
}) {
  return (
    <div className={cn("grid [&>p]:[grid-area:1/1]", className)}>
      <p aria-live="polite" aria-atomic="true">
        {texts[current]}
      </p>
      {texts.map((text, i) => (
        <p key={i} aria-hidden className="invisible">
          {text}
        </p>
      ))}
    </div>
  );
}

/** Label and value pairs. Only values that mean outcome 0 or 1 take a color. */
export function Readouts({
  items,
  className,
}: {
  items: readonly { label: ReactNode; value: ReactNode; outcome?: 0 | 1 }[];
  className?: string;
}) {
  return (
    <dl className={cn("leading-relaxed", INTERFACE_TYPE, className)}>
      {items.map((item, i) => (
        <div key={i} className="flex justify-between gap-3 @max-[14em]:flex-wrap">
          <dt className="text-ink-2">{item.label}</dt>
          <dd className={cn("font-semibold whitespace-nowrap @max-[14em]:whitespace-normal", item.outcome === 0 && "zero", item.outcome === 1 && "one")}>
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

type Direction = "up" | "down" | "left" | "right";

/* The standard arrowhead, 11 long and 6 wide, tips 19 from the centre. */
const HEADS: Record<Direction, string> = {
  up: "M0-19l-3 11h6Z",
  down: "M0 19l-3-11h6Z",
  left: "M-19 0l11-3v6Z",
  right: "M19 0l-11-3v6Z",
};

/* One polite live region for the point handles, since a changed aria-label is
   not reliably read out. It has to exist before it is written to, so it is made
   when a handle takes focus. */
let announcer: HTMLElement | undefined;
function liveRegion() {
  if (!announcer?.isConnected) {
    announcer = document.createElement("p");
    announcer.className = "sr-only";
    announcer.setAttribute("role", "status");
    document.body.append(announcer);
  }
  return announcer;
}

type HandleProps = {
  /** Where the knob is, in the coordinates of its parent. */
  x: number;
  y: number;
  /** What it changes. */
  label: string;
  /** The current value in words, for screen readers. */
  valueText: string;
  /** Which arrowheads to draw. Default: both ways along the axis. */
  arrows?: readonly Direction[];
} & (
  | {
      axis: "x" | "y";
      value: number;
      min: number;
      max: number;
      step: number;
      /** The value a drawing point stands for. It is clamped and snapped here. */
      fromPoint: (point: Point) => number;
      onChange: (value: number) => void;
    }
  | {
      axis: "both";
      onMove: (point: Point) => void;
      /** Arrow keys, in screen directions: dy = -1 is up. */
      onNudge: (dx: number, dy: number, fine: boolean) => void;
    }
);

/* A drag that starts on a handle must not scroll the page. React's touch
   listeners are passive, and touch-action does not apply inside an SVG. */
export function holdScroll(node: SVGGElement | null) {
  const stop = (event: TouchEvent) => event.preventDefault();
  node?.addEventListener("touchstart", stop, { passive: false });
  return () => node?.removeEventListener("touchstart", stop);
}

export function pointerIn(event: PointerEvent<SVGGElement>): Point {
  const matrix = (event.currentTarget.parentNode as SVGGraphicsElement).getScreenCTM()!;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  return [point.x, point.y];
}

/**
 * The thing in a picture the reader can drag: a 16px knob with arrowheads, a
 * 44px hit area and arrow keys. The figure needs `role="group"`. Keep two knobs
 * at least 22px apart, or they steal each other's presses.
 */
export function Handle(props: HandleProps) {
  const { x, y, axis, label, valueText } = props;
  /* Pointer minus knob at the press, so the value does not jump to the pointer. */
  const grip = useRef<Point | null>(null);
  const nudged = useRef(false);

  useEffect(() => {
    if (!nudged.current) return;
    nudged.current = false;
    liveRegion().textContent = valueText;
  }, [valueText]);
  const arrows = props.arrows ?? (axis === "x" ? ["left", "right"] : axis === "y" ? ["up", "down"] : (Object.keys(HEADS) as Direction[]));

  const set = (next: number) => {
    if (props.axis === "both") return;
    const { min, max, step, value, onChange } = props;
    const snapped = Number(Math.min(max, Math.max(min, min + Math.round((next - min) / step) * step)).toPrecision(12));
    if (snapped !== value) onChange(snapped);
  };

  const onKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    delete event.currentTarget.dataset.pointer;
    const arrow = ARROW_STEPS[event.key];
    if (props.axis === "both") {
      if (!arrow) return;
      nudged.current = true;
      props.onNudge(arrow[0], arrow[1], event.shiftKey);
    } else {
      const { value, min, max, step } = props;
      if (arrow) set(value + (arrow[0] - arrow[1]) * step);
      else if (event.key === "PageUp") set(value + 10 * step);
      else if (event.key === "PageDown") set(value - 10 * step);
      else if (event.key === "Home") set(min);
      else if (event.key === "End") set(max);
      else return;
    }
    event.preventDefault();
  };

  const release = () => {
    grip.current = null;
  };

  return (
    <g
      ref={holdScroll}
      transform={`translate(${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100})`}
      className="outline-none"
      style={{ cursor: axis === "x" ? "ew-resize" : axis === "y" ? "ns-resize" : "grab" }}
      tabIndex={0}
      {...(props.axis === "both"
        ? {
            // Not a button: a screen reader must pass the arrow keys through.
            role: "application",
            "aria-roledescription": "draggable point",
            "aria-label": `${label}, ${valueText}. Arrow keys move it.`,
            onFocus: () => void liveRegion(),
          }
        : {
            role: "slider",
            "aria-label": label,
            "aria-orientation": props.axis === "x" ? ("horizontal" as const) : ("vertical" as const),
            "aria-valuemin": props.min,
            "aria-valuemax": props.max,
            "aria-valuenow": props.value,
            "aria-valuetext": valueText,
          })}
      onKeyDown={onKeyDown}
      onBlur={(event) => delete event.currentTarget.dataset.pointer}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        const [px, py] = pointerIn(event);
        grip.current = [px - x, py - y];
        event.currentTarget.setPointerCapture(event.pointerId);
        // The ring is for the keyboard. A focus() from a script shows it, so say who asked.
        event.currentTarget.dataset.pointer = "";
        event.currentTarget.focus();
        event.preventDefault();
      }}
      onPointerMove={(event) => {
        if (!grip.current) return;
        const [px, py] = pointerIn(event);
        const point: Point = [px - grip.current[0], py - grip.current[1]];
        if (props.axis === "both") props.onMove(point);
        else set(props.fromPoint(point));
      }}
      onPointerUp={release}
      onLostPointerCapture={release}
    >
      {/* The hit area, which is also the focus ring. */}
      <circle r={22} fill="transparent" strokeWidth={3} className="[:focus-visible:not([data-pointer])>&]:stroke-ink" />
      {/* The ground-colored rim keeps a head readable on a yellow barrier. */}
      {arrows.map((direction) => (
        <path key={direction} d={HEADS[direction]} fill={COLOR.ink} stroke={COLOR.panel} strokeWidth={2} paintOrder="stroke" />
      ))}
      <circle r={7} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
    </g>
  );
}
