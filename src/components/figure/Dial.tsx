"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowHead, Arrow, Label, Tex, type Point } from "./marks";
import { formatTick } from "./scale";
import { COLOR, STROKE, TICK_LENGTH, type Ground } from "./spec";

export type Amplitude = { re: number; im: number };

const px = (value: number) => Math.round(value * 100) / 100;

/* The page must not scroll under a finger that is moving a handle. touch-action
   on an SVG child is not honoured everywhere, and React's own touch listeners
   are passive, so the listener is added by hand. */
function holdStill(element: SVGGElement | null) {
  if (!element) return;
  const stop = (event: Event) => event.preventDefault();
  element.addEventListener("touchstart", stop, { passive: false });
  return () => element.removeEventListener("touchstart", stop);
}

/**
 * The draggable point of a figure: a 16px disc, an arrowhead for each way it
 * moves, a 44px hit area and slider semantics. Positions are in the
 * coordinates of the SVG around it.
 */
export function Handle({
  x,
  y,
  directions,
  around = false,
  label,
  min,
  max,
  now,
  text,
  onGrab,
  onDrag,
  onKey,
}: {
  x: number;
  y: number;
  /** Unit vectors on screen, one per arrowhead. */
  directions: readonly Point[];
  /** A wider open ring, to leave the mark under it visible. */
  around?: boolean;
  label: string;
  min: number;
  max: number;
  now: number;
  text: string;
  onGrab?: () => void;
  onDrag: (point: Point) => void;
  /** Return true if the key was used. */
  onKey: (key: string, shift: boolean) => boolean;
}) {
  const [held, setHeld] = useState(false);
  const ring = around ? 13 : 8;

  const drag = (event: PointerEvent<SVGGElement>) => {
    if (!held) return;
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    onDrag([point.x, point.y]);
  };

  return (
    <g
      ref={holdStill}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={now}
      aria-valuetext={text}
      className="group outline-none"
      style={{ touchAction: "none", cursor: held ? "grabbing" : "grab" }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.focus({ preventScroll: true });
        onGrab?.();
        setHeld(true);
      }}
      onPointerMove={drag}
      onLostPointerCapture={() => setHeld(false)}
      onKeyDown={(event: KeyboardEvent) => {
        // Alt+Left is Back, and the rest of the browser's shortcuts.
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (onKey(event.key, event.shiftKey)) event.preventDefault();
      }}
    >
      <circle
        cx={px(x)}
        cy={px(y)}
        r={22}
        fill="transparent"
        stroke={COLOR.ink}
        strokeWidth={3}
        className="[stroke-opacity:0] group-focus-visible:[stroke-opacity:1]"
      />
      <circle cx={px(x)} cy={px(y)} r={ring} fill={around ? "none" : COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
      {directions.map(([dx, dy], i) => (
        <ArrowHead
          key={i}
          from={[x + dx * ring, y + dy * ring]}
          tip={[px(x + dx * (ring + 14)), px(y + dy * (ring + 14))]}
        />
      ))}
    </g>
  );
}

/** The angle of an amplitude, counterclockwise from the positive real axis, in [0, 2π). */
export function angleOf({ re, im }: Amplitude) {
  const angle = (Math.atan2(im, re) + 2 * Math.PI) % (2 * Math.PI);
  return angle > 2 * Math.PI - 1e-9 || Math.hypot(re, im) < 1e-9 ? 0 : angle;
}

/** "π/2" for a simple fraction of π, else whole degrees. */
export function angleText(angle: number) {
  const tick = formatTick(angle);
  return tick === "0" || tick.includes("π") ? tick : `${Math.round((angle * 180) / Math.PI)}°`;
}

/** "0.87", "−0.50i", "0.35 + 0.35i". */
export function amplitudeText({ re, im }: Amplitude) {
  const num = (v: number) => (v < 0 && Math.abs(v) >= 0.005 ? "−" : "") + Math.abs(v).toFixed(2);
  if (Math.abs(im) < 0.005) return num(re);
  const i = `${Math.abs(im).toFixed(2)}i`;
  if (Math.abs(re) < 0.005) return (im < 0 ? "−" : "") + i;
  return `${num(re)} ${im < 0 ? "−" : "+"} ${i}`;
}

const ketColor = (ket?: string) => (ket === "0" ? COLOR.zero : ket === "1" ? COLOR.one : COLOR.ink);

/** The tip of the arrow on screen. The rim of radius `r` is size 1. */
export function dialPoint(cx: number, cy: number, r: number, { re, im }: Amplitude): Point {
  return [px(cx + r * re), px(cy - r * im)];
}

/** The wedge from angle 0 to `angle`, counterclockwise. */
export function wedgePath(cx: number, cy: number, r: number, angle: number) {
  if (angle < 1e-3) return "";
  const end = dialPoint(cx, cy, r, { re: Math.cos(angle), im: Math.sin(angle) });
  return `M${cx} ${cy}L${px(cx + r)} ${cy}A${px(r)} ${px(r)} 0 ${angle > Math.PI ? 1 : 0} 0 ${end[0]} ${end[1]}Z`;
}

const degrees = (angle: number) => Math.round((angle * 180) / Math.PI) % 360;

/** A drag lands on whole degrees, and on an eighth of a turn when close to one. */
export function snapDegrees(value: number) {
  const eighth = Math.round(value / 45) * 45;
  return (Math.abs(value - eighth) <= 4 ? eighth : Math.round(value)) + 0;
}

function withAngle(amplitude: Amplitude, deg: number): Amplitude {
  const size = Math.hypot(amplitude.re, amplitude.im);
  const angle = (deg * Math.PI) / 180;
  // Trimmed so that a half turn gives exactly im = 0.
  const trim = (v: number) => Math.round(v * 1e12) / 1e12;
  return { re: trim(size * Math.cos(angle)), im: trim(size * Math.sin(angle)) };
}

/* Where 0, π/2, π and 3π/2 sit beyond the rim. With a handle riding the rim
   they move out, clear of its disc and focus ring. */
const labelOffsets = (turnable: boolean) => (turnable ? [30, 32, 30, 34] : [14, 14, 14, 16]);

/** Two arrows within 8 degrees are drawn 5px apart, or one would hide the other. */
export function arrowShift(deg: number, other: number): Point {
  const gap = (deg - other + 360) % 360;
  if (gap > 8 && gap < 352) return [0, 0];
  const side = gap <= 8 ? 5 : -5;
  const angle = (deg * Math.PI) / 180;
  return [px(-Math.sin(angle) * side), px(-Math.cos(angle) * side)];
}

/**
 * One amplitude as an arrow on a dial, for use inside an SVG. Length is its
 * size (the rim is 1) and angle is its phase. With `onChange` the reader turns
 * the arrow; its size stays. `reference` adds a second, fixed arrow, for a
 * relative phase: α there and β in `amplitude`.
 *
 * Leave room round the rim: 40px for `angleLabels`, 52 if it can also be turned.
 */
export function DialMark({
  cx,
  cy,
  r,
  amplitude,
  ket,
  onChange,
  angleLabels = false,
  reference,
  ground = "ground",
  name,
}: {
  cx: number;
  cy: number;
  r: number;
  amplitude: Amplitude;
  /** "0" is blue and "1" is red; anything else is ink. */
  ket?: string;
  onChange?: (amplitude: Amplitude) => void;
  /** 0, π/2, π and 3π/2 outside the rim. */
  angleLabels?: boolean;
  reference?: { amplitude: Amplitude; ket?: string };
  ground?: Ground;
  /** What the handle is called, where a slider sets the same angle under another name. */
  name?: string;
}) {
  const size = Math.hypot(amplitude.re, amplitude.im);
  const angle = angleOf(amplitude);
  const tip = dialPoint(cx, cy, r, amplitude);
  const unit = { re: Math.cos(angle), im: Math.sin(angle) };
  const rim = dialPoint(cx, cy, r, unit);
  // On the rim, or just past the tip of an arrow that reaches it, so the head shows.
  const grip = dialPoint(cx, cy, Math.max(r, size * r + 9), unit);
  const color = ketColor(ket);
  const deg = degrees(angle);
  const fixed = reference && {
    tip: dialPoint(cx, cy, r, reference.amplitude),
    size: Math.hypot(reference.amplitude.re, reference.amplitude.im),
    deg: degrees(angleOf(reference.amplitude)),
    color: ketColor(reference.ket),
  };
  const [sx, sy] = fixed && size * r >= 1 && fixed.size * r >= 1 ? arrowShift(deg, fixed.deg) : [0, 0];
  const offsets = labelOffsets(onChange !== undefined);
  const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line, opacity: 0.3 };

  return (
    <g>
      {size >= 1e-9 && angle >= 1e-3 && <path d={wedgePath(cx, cy, r * 0.3, angle)} fill={COLOR.fill2} />}
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} {...axis} />
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} {...axis} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <line x1={cx + r - TICK_LENGTH} y1={cy} x2={cx + r} y2={cy} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {angleLabels &&
        (
          [
            ["0", r + offsets[0], 0],
            ["π/2", 0, -r - offsets[1]],
            ["π", -r - offsets[2], 0],
            ["3π/2", 0, r + offsets[3]],
          ] as const
        ).map(([text, dx, dy]) => (
          <Label key={text} x={cx + dx} y={cy + dy + 5.5} anchor="middle" muted halo={ground}>
            {text}
          </Label>
        ))}
      {/* The handle rides the rim, so it never covers the arrow it turns. */}
      {onChange && size >= 0.05 && size < 1 && <line x1={tip[0]} y1={tip[1]} x2={rim[0]} y2={rim[1]} {...axis} opacity={0.5} />}
      {fixed && fixed.size * r >= 1 && <Arrow from={[cx, cy]} to={fixed.tip} color={fixed.color} />}
      {size * r >= 1 && <Arrow from={[cx + sx, cy + sy]} to={[tip[0] + sx, tip[1] + sy]} color={color} />}
      <circle cx={cx} cy={cy} r={3} fill={COLOR.ink} />
      {onChange && size >= 0.05 && (
        <Handle
          x={grip[0]}
          y={grip[1]}
          // Along the motion: at right angles to the arrow.
          directions={[
            [-Math.sin(angle), -Math.cos(angle)],
            [Math.sin(angle), Math.cos(angle)],
          ]}
          label={name ?? (ket ? `Phase of the amplitude of |${ket}⟩` : "Phase of the amplitude")}
          min={0}
          max={359}
          now={deg}
          text={`${deg} degrees, amplitude ${amplitudeText(amplitude)}${
            fixed ? `, ${(deg - fixed.deg + 360) % 360} degrees ahead of the other arrow` : ""
          }`}
          onDrag={([x, y]) => {
            const raw = (Math.atan2(cy - y, x - cx) * 180) / Math.PI;
            onChange(withAngle(amplitude, snapDegrees(raw)));
          }}
          onKey={(key, shift) => {
            const step = shift ? 1 : 5;
            const turn = {
              ArrowUp: step,
              ArrowRight: step,
              ArrowDown: -step,
              ArrowLeft: -step,
              PageUp: 45,
              PageDown: -45,
              Home: -deg,
              End: 359 - deg,
            }[key];
            if (turn === undefined) return false;
            onChange(withAngle(amplitude, deg + turn));
            return true;
          }}
        />
      )}
    </g>
  );
}

/**
 * A dial drawn at its own true size, with the ket above and, with `readout`,
 * the value and angle below. Use `DialMark` to place one inside a larger figure.
 * It never shrinks, so that its text stays 16px: use `r={58}` two abreast on a
 * phone.
 */
export function Dial({
  r = 86,
  readout = false,
  label,
  className,
  ...mark
}: Omit<Parameters<typeof DialMark>[0], "cx" | "cy" | "r"> & {
  r?: number;
  readout?: boolean;
  /** Accessible name, when the default sentence is not enough. */
  label?: string;
  className?: string;
}) {
  const { amplitude, ket, onChange, angleLabels, reference } = mark;
  const pad = angleLabels ? (onChange ? 52 : 40) : onChange ? 24 : 4;
  const top = (ket ? 26 : 0) + pad;
  const width = Math.max(2 * (r + pad), readout ? 132 : ket ? 40 : 0);
  const cx = width / 2;
  const cy = top + r;
  const height = cy + r + pad + (readout ? 48 : 0);
  const angle = angleText(angleOf(amplitude));
  const describe = (value: Amplitude, of?: string) =>
    `${of ? `Amplitude of |${of}⟩` : "Amplitude"}: ${amplitudeText(value)}, size ${Math.hypot(value.re, value.im).toFixed(2)}, angle ${angleText(angleOf(value))}.`;
  const name =
    label ?? [reference && describe(reference.amplitude, reference.ket), describe(amplitude, ket)].filter(Boolean).join(" ");

  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={onChange ? "group" : "img"}
      aria-label={name}
      fill={COLOR.ink}
    >
      {ket && (
        <Tex x={cx} y={18} anchor="middle" color={ketColor(ket)}>{`|${ket}⟩`}</Tex>
      )}
      <DialMark cx={cx} cy={cy} r={r} {...mark} />
      {readout && (
        <>
          <Tex x={cx} y={height - 26} anchor="middle">
            {amplitudeText(amplitude)}
          </Tex>
          <Label x={cx} y={height - 5} anchor="middle" muted>
            {`angle ${angle}`}
          </Label>
        </>
      )}
    </svg>
  );
}
