"use client";

import { useState } from "react";
import { angleOf, amplitudeText, DialMark } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { Slider } from "@/components/figure/controls";
import { boundsOf, nearestFrame, PlaneCanvas, TurnHandle, type PlaneOptions, type PlaneVector, type Turn } from "./VectorDiagram";

export type VectorFrame = {
  /** Pre-formatted, e.g. "θ = 30°", computed by the caller. */
  paramLabel: string;
  vectors: PlaneVector[];
};

/*
 * Complex numbers, one arrow to a dial: x is the real part, y the imaginary
 * part. The rim is modulus 1, so a longer arrow reaches past it.
 */
function DialRow({ vectors, largest, ariaLabel, turn }: { vectors: PlaneVector[]; largest: number; ariaLabel: string; turn?: Turn }) {
  const draw = ({ width, narrow }: Frame) => {
    const count = vectors.length;
    // Two abreast where the words under three dials would run together.
    const columns = narrow && (count > 3 || width / count < 100) ? 2 : count;
    const cell = width / columns;
    const r = Math.min(86, Math.floor((cell - 14) / (2 * largest)));
    const reach = Math.ceil(r * largest);
    const cellHeight = 30 + 2 * reach + 92;
    return {
      height: Math.ceil(count / columns) * cellHeight,
      content: vectors.map((v, i) => {
        const cx = Math.round(cell * ((i % columns) + 0.5));
        const top = Math.floor(i / columns) * cellHeight;
        const cy = top + 30 + reach;
        const amplitude = { re: v.x, im: v.y };
        const turns = turn?.of === v.label;
        return (
          <g key={v.label}>
            <Tex x={cx} y={top + 18} anchor="middle">
              {v.label}
            </Tex>
            <DialMark cx={cx} cy={cy} r={r} amplitude={amplitude} />
            <Tex x={cx} y={cy + reach + 28} anchor="middle">
              {amplitudeText(amplitude)}
            </Tex>
            <Label x={cx} y={cy + reach + 52} anchor="middle" muted>
              {`modulus ${Math.hypot(v.x, v.y).toFixed(2)}`}
            </Label>
            <Label x={cx} y={cy + reach + 72} anchor="middle" muted>
              {/* Degrees, as the lesson and the slider give it. */}
              {`angle ${Math.round((angleOf(amplitude) * 180) / Math.PI) % 360}°`}
            </Label>
            {/* At the tip, or a shorter arrow seems to stop short of its knob. */}
            {turn && turns && <TurnHandle x={cx + r * v.x} y={cy - r * v.y} cx={cx} cy={cy} turn={turn} around />}
          </g>
        );
      }),
    };
  };

  return <FigureCanvas label={ariaLabel} draw={draw} role={turn ? "group" : "img"} />;
}

/**
 * Precomputed frames stepped by a slider: vectors in one plane with `axes`, or
 * with `dials`, complex numbers on a dial each. `drag` names a vector the reader
 * can also turn by hand.
 */
export function VectorDiagramExplorer({
  frames,
  sliderLabel = "Parameter",
  ariaLabel,
  drag,
  dials = false,
  axes,
  initialFrame = 0,
  ...plane
}: Partial<PlaneOptions> & {
  frames: VectorFrame[];
  sliderLabel?: string;
  ariaLabel: string;
  drag?: string;
  dials?: boolean;
  /** Which frame the figure opens on. */
  initialFrame?: number;
}) {
  const [chosen, setIndex] = useState(initialFrame);
  const index = Math.min(chosen, frames.length - 1);
  const frame = frames[index];
  const every = frames.flatMap((f) => f.vectors);
  const turn: Turn | undefined = drag
    ? {
        of: drag,
        index,
        count: frames.length,
        text: frame.paramLabel,
        onIndex: setIndex,
        onAngle: (angle) => setIndex(nearestFrame(frames, drag, angle)),
      }
    : undefined;

  return (
    <Figure panel className={dials ? "not-prose" : "not-prose max-w-measure"}>
      {dials || !axes ? (
        <>
          <DialRow
            vectors={frame.vectors}
            largest={Math.max(1, ...every.map((v) => Math.hypot(v.x, v.y)))}
            ariaLabel={ariaLabel}
            turn={turn}
          />
          <p className="small mt-3">On each dial the real part runs to the right and the imaginary part up. The rim has modulus 1.</p>
        </>
      ) : (
        <PlaneCanvas
          {...plane}
          axes={axes}
          vectors={frame.vectors}
          ariaLabel={ariaLabel}
          // One scale for every frame, so a vector of fixed length stays fixed.
          bounds={boundsOf(every, plane.unitCircle)}
          widths={[350, 568]}
          ground="panel"
          turn={turn}
        />
      )}
      {frames.length > 1 && (
        <div className="mt-4">
          <Slider
            label={sliderLabel}
            value={index}
            min={0}
            max={frames.length - 1}
            step={1}
            format={() => frame.paramLabel}
            reserve={frames.map((f) => f.paramLabel)}
            ends={false}
            onChange={setIndex}
          />
        </div>
      )}
    </Figure>
  );
}
