"use client";

/**
 * The cloud: sampled electron positions seen from a direction the reader
 * picks, discs where psi is positive and rings where it is negative, so that
 * the sign does not depend on color. A canvas holds the dots, painted from the far
 * side to the near side so that a near dot covers the ones behind it. Their
 * pixels are copied into one buffer, because a `drawImage` call per dot could
 * not keep up with a drag on a slow machine. The
 * radius handle is SVG on top, because a sphere looks the same from every
 * direction and the handle never has to move when the view turns.
 *
 * A frame is painted when something changes. The one exception is a single
 * slow turn the first time the cloud is on screen, which any input in the
 * simulator stops and which reduced motion switches off.
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { Handle } from "@/components/figure/controls";
import { Label } from "@/components/figure/marks";
import { usePictureHeight } from "../shared/SimulatorFrame";
import { BOHR_RADIUS_NM, psiSign, radialNodePositions, radialPeaks, type Orbital, type OrbitalSample } from "./hydrogen";

const DEFAULT_YAW = 0.6;
const DEFAULT_PITCH = 0.3;
const KEY_STEP = 0.12;
const DRAG_RADIANS_PER_PX = 0.008;
const TURN_MS = 9000;
const BUCKETS = 24;
/** How much ink a dot gets: near, middle and far thirds, and outside a lit shell. */
const SHADES = [1, 0.78, 0.55, 0.14] as const;
const OUTSIDE = 3;

type Vec = readonly [number, number, number];
type View = { yaw: number; pitch: number };

/** Screen right, screen up and depth (smaller is nearer), all in Bohr radii. */
function project([x, y, z]: Vec, { yaw, pitch }: View) {
  const x1 = x * Math.cos(yaw) - y * Math.sin(yaw);
  const y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
  return {
    right: x1,
    up: y1 * Math.sin(pitch) + z * Math.cos(pitch),
    depth: y1 * Math.cos(pitch) - z * Math.sin(pitch),
  };
}

/** The point of the plane through the nucleus, facing the reader, at (right, up). */
function facing(right: number, up: number, { yaw, pitch }: View): Vec {
  const y1 = up * Math.sin(pitch);
  return [right * Math.cos(yaw) + y1 * Math.sin(yaw), -right * Math.sin(yaw) + y1 * Math.cos(yaw), up * Math.cos(pitch)];
}

const AXES: Record<"x" | "y" | "z", Vec> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

const scaled = ([x, y, z]: Vec, k: number): Vec => [x * k, y * k, z * k];

/**
 * A printed sign, at a point where psi has that sign. With `clear`, in Bohr
 * radii, it is pushed out along the same line on screen until it is that far
 * from the nucleus, so that it does not cover the lit shell it belongs to.
 */
type Mark = { at: Vec; clear?: number };

function signMarks(orbital: Orbital, view: View, shell: Shell | null): Mark[] {
  const peaks = radialPeaks(orbital.n, orbital.l);
  // The hump of P(r) a lit shell lies in, else the outer one. The others are
  // hidden behind it or drawn faint, so only its signs are printed.
  const hump = shell ? radialNodePositions(orbital.n, orbital.l).filter((node) => node < shell.r).length : peaks.length - 1;
  const r = peaks[hump];
  const clear = shell && hump < peaks.length - 1 ? shell.r + shell.half : undefined;

  if (orbital.kind === "s") return [{ at: facing(0, -(orbital.n === 1 ? 2.2 : 1.2) * r, view), clear }];

  if (orbital.l === 1) {
    const axis = AXES[orbital.sub as "x" | "y" | "z"];
    return [1, -1].flatMap((s) => {
      const at = scaled(axis, s * 1.3 * r);
      const { right, up } = project(at, view);
      // Seen end on, an inner lobe hides behind the rest and gets no label.
      return clear && Math.hypot(right, up) < 0.6 * r ? [] : [{ at, clear }];
    });
  }

  const h = Math.SQRT1_2;
  const lobes: Record<string, Vec[]> = {
    z2: [
      [0, 0, 1],
      [0, 0, -1],
      // The ring round the middle, at its two ends as the reader sees it.
      scaled(facing(1, 0, view), 0.9),
      scaled(facing(-1, 0, view), 0.9),
    ],
    xz: [[h, 0, h], [-h, 0, -h], [h, 0, -h], [-h, 0, h]],
    yz: [[0, h, h], [0, -h, -h], [0, h, -h], [0, -h, h]],
    xy: [[h, h, 0], [-h, -h, 0], [h, -h, 0], [-h, h, 0]],
    "x2-y2": [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]],
  };
  return lobes[orbital.sub].map((direction) => ({ at: scaled(direction, 1.3 * r) }));
}

type Palette = { ink: string; ground: string; sans: string; serif: string };

function palette(element: Element): Palette {
  const style = getComputedStyle(element);
  const read = (name: string) => style.getPropertyValue(name).trim();
  return { ink: read("--fig-ink"), ground: read("--panel"), sans: read("--sans"), serif: read("--serif") };
}

/** Where within a pixel a dot can sit: this many steps each way. */
const STEPS = 4;

/** One dot as the pixels it inks, each with its column and row in a square. */
type Stamp = { size: number; columns: Uint8Array; rows: Uint8Array; pixels: Uint32Array };

/**
 * One dot, painted once at each step within a pixel and copied thousands of
 * times. Opaque, so it hides what is behind it.
 */
function sprite(ring: boolean, shade: number, narrow: boolean, dpr: number, { ink, ground }: Palette): Stamp[] {
  const radius = (ring ? (narrow ? 1.25 : 1.4) : narrow ? 1.5 : 1.65) * dpr;
  const stroke = ring ? (narrow ? 1 : 1.1) * dpr : 0;
  const half = Math.ceil(radius + stroke / 2) + 1;
  const size = 2 * half + 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  return Array.from({ length: STEPS * STEPS }, (_, i) => {
    ctx.clearRect(0, 0, size, size);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(half + (i % STEPS) / STEPS, half + Math.floor(i / STEPS) / STEPS, radius, 0, 2 * Math.PI);
    ctx.fillStyle = ground;
    ctx.fill();
    ctx.globalAlpha = shade;
    if (ring) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = stroke;
      ctx.stroke();
    } else {
      ctx.fillStyle = ink;
      ctx.fill();
    }
    const all = new Uint32Array(ctx.getImageData(0, 0, size, size).data.buffer);
    // A pixel is one number here, with its opacity in the top byte.
    const inked = Array.from(all.keys()).filter((j) => all[j] >>> 24 > 0);
    return {
      size,
      columns: Uint8Array.from(inked, (j) => j % size),
      rows: Uint8Array.from(inked, (j) => Math.floor(j / size)),
      pixels: Uint32Array.from(inked, (j) => all[j]),
    };
  });
}

/** The canvas the dots are gathered on, before it is laid over the axes. */
type Layer = {
  canvas: HTMLCanvasElement;
  image: ImageData;
  /* Kept apart from `image`, whose properties are too slow to read per dot. */
  width: number;
  height: number;
  pixels: Uint32Array;
};

function newLayer(width: number, height: number): Layer {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const image = new ImageData(width, height);
  return { canvas, image, width, height, pixels: new Uint32Array(image.data.buffer) };
}

/** `over` on `under`, as a canvas composites: whole pixels, opacity in the top byte. */
function composite(over: number, under: number) {
  const a = over >>> 24;
  const opacity = a + ((under >>> 24) * (255 - a)) / 255;
  // The share of the upper colour out of 256, so that a shift does the division.
  // Red and blue are mixed in one go.
  const share = ((256 * a) / opacity + 0.5) | 0;
  const redBlue = (((over & 0xff00ff) * share + (under & 0xff00ff) * (256 - share)) >>> 8) & 0xff00ff;
  const green = (((over & 0xff00) * share + (under & 0xff00) * (256 - share)) >>> 8) & 0xff00;
  return (((opacity + 0.5) | 0) << 24) | redBlue | green;
}

/** Lays one dot centred at (x, y) over what the layer holds, as `drawImage` would. */
function lay({ width, height, pixels }: Layer, stamps: readonly Stamp[], x: number, y: number) {
  const { size } = stamps[0];
  const half = (size - 1) / 2;
  const column = Math.round((x - half) * STEPS);
  const row = Math.round((y - half) * STEPS);
  const left = Math.floor(column / STEPS);
  const top = Math.floor(row / STEPS);
  if (left < 0 || top < 0 || left + size > width || top + size > height) return;
  const stamp = stamps[(row - top * STEPS) * STEPS + column - left * STEPS];
  const corner = top * width + left;
  for (let j = 0; j < stamp.pixels.length; j++) {
    const at = corner + stamp.rows[j] * width + stamp.columns[j];
    const over = stamp.pixels[j];
    const under = pixels[at];
    pixels[at] = over >>> 24 === 255 || under === 0 ? over : composite(over, under);
  }
}

export type Shell = { r: number; half: number };

type Scene = {
  orbital: Orbital;
  sample: OrbitalSample;
  extent: number;
  shell: Shell | null;
  radius: number;
  width: number;
  height: number;
};

function geometry({ width, height, extent }: Scene) {
  const narrow = width < 560;
  const radius = Math.min(width, height) / 2 - (narrow ? 12 : 20);
  return { narrow, cx: width / 2, cy: height / 2, scale: radius / extent };
}

/** The longest of 1, 2, 5 or 10 Bohr radii that fits in two fifths of the frame. */
const barLength = (extent: number) => [10, 5, 2].find((length) => length <= 0.4 * extent) ?? 1;

function paint(
  canvas: HTMLCanvasElement,
  layer: Layer,
  scene: Scene,
  view: View,
  sprites: readonly Stamp[][],
  colors: Palette,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx || canvas.width === 0) return;
  const { orbital, sample, extent, shell, width, height } = scene;
  const { narrow, cx, cy, scale } = geometry(scene);
  const dpr = canvas.width / width;
  const at = (point: Vec) => {
    const p = project(point, view);
    return { x: cx + p.right * scale, y: cy - p.up * scale, depth: p.depth };
  };
  const line = (x1: number, y1: number, x2: number, y2: number, color = colors.ink, weight = 1) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const text = (value: string, x: number, y: number, font: string) => {
    ctx.font = font;
    ctx.lineJoin = "round";
    ctx.strokeStyle = colors.ground;
    ctx.lineWidth = 5;
    ctx.strokeText(value, x, y);
    ctx.fillStyle = colors.ink;
    ctx.fillText(value, x, y);
  };

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const reach = 0.94 * extent;
  const tips = (Object.keys(AXES) as (keyof typeof AXES)[]).map((name) => ({ name, ...at(scaled(AXES[name], reach)) }));
  for (const tip of tips) line(cx, cy, tip.x, tip.y);

  // The dots, sorted into slabs by depth and painted from the far slab forward.
  const { positions, signs, count } = sample;
  const xs = new Float32Array(count);
  const ys = new Float32Array(count);
  const slab = new Uint8Array(count);
  const starts = new Int32Array(BUCKETS + 1);
  const lit = new Uint8Array(count);
  const cosY = Math.cos(view.yaw);
  const sinY = Math.sin(view.yaw);
  const cosP = Math.cos(view.pitch);
  const sinP = Math.sin(view.pitch);
  for (let i = 0; i < count; i++) {
    const x = positions[3 * i];
    const y = positions[3 * i + 1];
    const z = positions[3 * i + 2];
    const y1 = x * sinY + y * cosY;
    xs[i] = (cx + (x * cosY - y * sinY) * scale) * dpr;
    ys[i] = (cy - (y1 * sinP + z * cosP) * scale) * dpr;
    const depth = (y1 * cosP - z * sinP) / extent;
    slab[i] = Math.min(BUCKETS - 1, Math.max(0, Math.floor(((depth + 1) / 2) * BUCKETS)));
    lit[i] = !shell || Math.abs(Math.hypot(x, y, z) - shell.r) <= shell.half ? 1 : 0;
    starts[slab[i] + 1]++;
  }
  for (let b = 0; b < BUCKETS; b++) starts[b + 1] += starts[b];
  const order = new Int32Array(count);
  const next = starts.slice();
  for (let i = 0; i < count; i++) order[next[slab[i]]++] = i;

  layer.pixels.fill(0);
  // Two passes: what is outside a lit shell goes down first, faint.
  for (const pass of shell ? [0, 1] : [1]) {
    for (let k = count - 1; k >= 0; k--) {
      const i = order[k];
      if (lit[i] !== pass) continue;
      const shade = pass === 0 ? OUTSIDE : slab[i] >= (2 * BUCKETS) / 3 ? 2 : slab[i] >= BUCKETS / 3 ? 1 : 0;
      lay(layer, sprites[2 * shade + (signs[i] < 0 ? 1 : 0)], xs[i], ys[i]);
    }
  }
  layer.canvas.getContext("2d")!.putImageData(layer.image, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(layer.canvas, 0, 0);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (shell) {
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, shell.r * scale, 0, 2 * Math.PI);
    ctx.stroke();
  }

  for (const tip of tips) {
    const length = Math.hypot(tip.x - cx, tip.y - cy);
    // An axis that points at the reader has no room for its name.
    if (length < 24) continue;
    const k = 1 + 11 / length;
    text(tip.name, cx + (tip.x - cx) * k, cy + (tip.y - cy) * k, `italic 18px ${colors.serif}`);
  }

  // Nearest signs first: one that would land on another is left out, and one
  // that would land on the handle or its label moves up off it.
  const knob = cx + scene.radius * scale;
  const placed: { x: number; y: number }[] = [];
  const marks = signMarks(orbital, view, shell)
    .map((mark) => ({ ...mark, target: at(mark.at) }))
    .sort((a, b) => a.target.depth - b.target.depth);
  for (const { at: point, clear, target } of marks) {
    let { x, y } = target;
    if (clear) {
      const reach = Math.hypot(x - cx, y - cy);
      const k = Math.max(1, (clear * scale + 14) / reach);
      x = cx + (x - cx) * k;
      y = cy + (y - cy) * k;
    }
    const onLabel = shell && x > knob + 8 && x < knob + 130 && y > cy && y < cy + 36;
    if (onLabel || Math.hypot(x - knob, y - cy) < 30) y = cy - 34;
    if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < 28)) continue;
    placed.push({ x, y });
    const plus = psiSign(orbital, ...point) > 0;
    ctx.lineCap = "butt";
    for (const [color, weight, arm] of [
      [colors.ground, 7.5, 8.5],
      [colors.ink, 2.25, 6],
    ] as const) {
      line(x - arm, y, x + arm, y, color, weight);
      if (plus) line(x, y - arm, x, y + arm, color, weight);
    }
  }

  const bar = barLength(extent);
  const left = narrow ? 20 : 28;
  const right = left + bar * scale;
  const base = height - 14;
  line(left, base, right, base, colors.ink, 1.75);
  line(left, base - 5, left, base + 5, colors.ink, 1.75);
  line(right, base - 5, right, base + 5, colors.ink, 1.75);
  ctx.textAlign = "left";
  const nm = (bar * BOHR_RADIUS_NM).toFixed(bar < 2 ? 3 : 2);
  text(`${bar} a₀ = ${nm} nm`, left, base - 17, `16px ${colors.sans}`);
}

export function OrbitalCloud({
  orbital,
  sample,
  extent,
  shell,
  radius,
  maxRadius,
  step,
  radiusText,
  onRadius,
  label,
  resetSignal,
}: {
  orbital: Orbital;
  sample: OrbitalSample;
  /** The distance from the nucleus, in Bohr radii, that the frame holds. */
  extent: number;
  /** The lit shell, or null for the whole cloud. */
  shell: Shell | null;
  radius: number;
  maxRadius: number;
  step: number;
  radiusText: string;
  onRadius: (r: number) => void;
  /** What the picture shows, for screen readers. */
  label: string;
  /** Changes when the view should go back to where it started. */
  resetSignal: number;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const pictureHeight = usePictureHeight();
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<View>({ yaw: DEFAULT_YAW, pitch: DEFAULT_PITCH });
  const sceneRef = useRef<Scene | null>(null);
  // Kept until the theme or the screen changes, so that a frame reads no styles.
  const spritesRef = useRef<{ key: string; sprites: Stamp[][]; colors: Palette } | null>(null);
  const layerRef = useRef<Layer | null>(null);
  const frameRef = useRef(0);
  const turnRef = useRef(0);
  const turnedRef = useRef(false);
  const dragRef = useRef<{ x: number; y: number; turning: boolean } | null>(null);
  // The box fills its cell of the frame, which beside the settings is as tall
  // as they are, and is never shorter than the frame's picture height.
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const scene = sceneRef.current;
    if (!canvas || !scene || scene.width === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(scene.width * dpr);
    const h = Math.round(scene.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const narrow = scene.width < 560;
    const key = `${dpr}|${narrow}`;
    if (spritesRef.current?.key !== key) {
      const colors = palette(canvas);
      const sprites = SHADES.flatMap((shade) => [false, true].map((ring) => sprite(ring, shade, narrow, dpr, colors)));
      spritesRef.current = { key, sprites, colors };
    }
    if (layerRef.current?.canvas.width !== w || layerRef.current.canvas.height !== h) layerRef.current = newLayer(w, h);
    paint(canvas, layerRef.current, scene, viewRef.current, spritesRef.current.sprites, spritesRef.current.colors);
  }, []);

  const scheduleDraw = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(draw);
  }, [draw]);

  useEffect(() => {
    sceneRef.current = { orbital, sample, extent, shell, radius, width, height };
    scheduleDraw();
  }, [orbital, sample, extent, shell, radius, width, height, scheduleDraw]);

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSize({ width: Math.floor(contentRect.width), height: Math.floor(contentRect.height) }),
    );
    observer.observe(boxRef.current!);
    return () => observer.disconnect();
  }, []);

  // The colors and fonts live in CSS, so a theme switch or a late font is a repaint.
  useEffect(() => {
    const restyle = () => {
      spritesRef.current = null;
      scheduleDraw();
    };
    const observer = new MutationObserver(restyle);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", restyle);
    void document.fonts.ready.then(restyle);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", restyle);
      cancelAnimationFrame(frameRef.current);
    };
  }, [scheduleDraw]);

  useEffect(() => {
    if (reducedMotion || turnedRef.current) return;
    let start: number | null = null;
    const turn = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / TURN_MS);
      const eased = (1 - Math.cos(Math.PI * t)) / 2;
      viewRef.current = { yaw: DEFAULT_YAW + 2 * Math.PI * eased, pitch: DEFAULT_PITCH };
      draw();
      if (t < 1) turnRef.current = requestAnimationFrame(turn);
      else turnedRef.current = true;
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!turnedRef.current) turnRef.current = requestAnimationFrame(turn);
      },
      { threshold: 0.6 },
    );
    seen.observe(boxRef.current!);
    // A press or a key anywhere in the simulator: the picture is the reader's now.
    const stop = () => {
      turnedRef.current = true;
      cancelAnimationFrame(turnRef.current);
    };
    const simulator = boxRef.current!.closest("section");
    simulator?.addEventListener("pointerdown", stop);
    simulator?.addEventListener("keydown", stop);
    return () => {
      seen.disconnect();
      simulator?.removeEventListener("pointerdown", stop);
      simulator?.removeEventListener("keydown", stop);
      cancelAnimationFrame(turnRef.current);
    };
  }, [reducedMotion, draw]);

  const resetRef = useRef(resetSignal);
  useEffect(() => {
    if (resetSignal === resetRef.current) return;
    resetRef.current = resetSignal;
    turnedRef.current = true;
    cancelAnimationFrame(turnRef.current);
    viewRef.current = { yaw: DEFAULT_YAW, pitch: DEFAULT_PITCH };
    scheduleDraw();
  }, [resetSignal, scheduleDraw]);

  const rotate = (dYaw: number, dPitch: number) => {
    const { yaw, pitch } = viewRef.current;
    viewRef.current = { yaw: yaw + dYaw, pitch: Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch + dPitch)) };
    scheduleDraw();
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // The radius handle takes its own drags and marks the event.
    if (event.defaultPrevented) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, turning: event.pointerType !== "touch" };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const last = dragRef.current;
    if (!last) return;
    // A finger turns the cloud only once it has moved more sideways than up or
    // down, so that a swipe that scrolls the page does not also tilt it.
    if (!last.turning) {
      const across = Math.abs(event.clientX - last.x);
      if (across < 6 || across <= Math.abs(event.clientY - last.y)) return;
    }
    dragRef.current = { x: event.clientX, y: event.clientY, turning: true };
    rotate((event.clientX - last.x) * DRAG_RADIANS_PER_PX, (event.clientY - last.y) * DRAG_RADIANS_PER_PX);
  };
  const endDrag = () => {
    dragRef.current = null;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [-KEY_STEP, 0],
      ArrowRight: [KEY_STEP, 0],
      ArrowUp: [0, -KEY_STEP],
      ArrowDown: [0, KEY_STEP],
    };
    const by = turns[event.key];
    if (!by) return;
    event.preventDefault();
    rotate(...by);
  };

  const { cx, cy, scale } = geometry({ orbital, sample, extent, shell, radius, width, height });
  const handleX = cx + radius * scale;

  return (
    <div
      ref={boxRef}
      role="group"
      aria-label="Orbital cloud. Drag it, or use the arrow keys, to turn it."
      tabIndex={0}
      // pan-y: a vertical swipe on a phone still scrolls the page.
      className="relative h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
      style={width ? { minHeight: pictureHeight(width) } : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
    >
      <canvas ref={canvasRef} role="img" aria-label={label} className="absolute top-0 left-0" style={{ width, height }} />
      {width > 0 && (
        <svg width={width} height={height} className="absolute top-0 left-0" role="group" aria-label="Shell radius">
          {/* Outside the lit shell, where the dots are faint, and below the knob,
              where no axis runs in the starting view. Among all the dots it
              could not be read, so it waits for a shell. */}
          {shell && (
            <Label x={Math.min(handleX + 18, width - 104)} y={cy + 24} halo="panel">
              {radiusText}
            </Label>
          )}
          <Handle
            axis="x"
            x={handleX}
            y={cy}
            label="Shell radius on the cloud"
            value={radius}
            min={0}
            max={Math.min(maxRadius, Math.floor((width - 24 - cx) / scale / step) * step)}
            step={step}
            valueText={radiusText}
            fromPoint={([x]) => (x - cx) / scale}
            onChange={onRadius}
          />
        </svg>
      )}
    </div>
  );
}
