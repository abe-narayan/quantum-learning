"use client";

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Beam, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

type Middle = "z" | "x" | "joined";

const CHOICES = [
  { value: "z", label: "Z again" },
  { value: "x", label: "x" },
  { value: "joined", label: "X, beams rejoined" },
] as const;

/* Shares of the atoms that leave the oven: after the middle magnet, and at the
   two spots behind the last one. Born rule, |<a|b>|^2, with the blocked beams
   removed. */
const SHARES: Record<Middle, { up: string; down: string | null; spots: [string, string] }> = {
  z: { up: "1/2", down: null, spots: ["1/2", "0"] },
  x: { up: "1/4", down: "1/4", spots: ["1/8", "1/8"] },
  joined: { up: "1/4", down: "1/4", spots: ["1/2", "0"] },
};

const SENTENCE: Record<Middle, string> = {
  z: "The second magnet repeats the first measurement. Every atom goes the same way again, and the last magnet sends all of them up: half of the original atoms arrive at the upper spot and none at the lower.",
  x: "The second magnet measures x. A quarter of the atoms go on, and the last magnet splits them into an eighth up and an eighth down.",
  joined: "The second magnet splits the beam along x, and the two halves are brought together again without recording which way an atom went. All of the half that entered comes out up.",
};

/** A source, a z magnet, a second magnet that can be changed, and a last z magnet. */
export function SequentialMagnets() {
  const [middle, setMiddle] = useState<Middle>("x");
  const share = SHARES[middle];

  function draw({ width, narrow }: Frame) {
    const mid = 92;
    const dy = narrow ? 38 : 44;
    const w = narrow ? 34 : 60;
    const h = 2 * dy + 18;
    const spot = width - (narrow ? 40 : 90);
    const m1 = narrow ? 34 : 130;
    const m3 = spot - (narrow ? 34 + 34 : 170);
    const m2 = (m1 + m3) / 2;
    const thick = narrow ? 5 : 7;

    /* A beam from a magnet's exit, out to one side and back to the next entrance. */
    const join = (from: number, to: number, side: 1 | -1) => {
      const bend = from + (to - from) / 2;
      const q = (to - from) / 4;
      return `M${from} ${mid + side * 9}C${from + q} ${mid + side * 9} ${bend - q} ${mid + side * dy} ${bend} ${mid + side * dy}C${bend + q} ${mid + side * dy} ${to - q} ${mid} ${to} ${mid}`;
    };
    /* A beam that ends on a stop. */
    const stopped = (from: number, to: number) => {
      const end = from + (to - from) * 0.55;
      return { d: `M${from} ${mid + 9}C${from + (end - from) / 2} ${mid + 9} ${from + (end - from) / 2} ${mid + dy} ${end} ${mid + dy}`, end };
    };
    const beam = (d: string, color: string = COLOR.ink) => <path d={d} fill="none" stroke={color} strokeWidth={thick} />;
    const stop = (x: number) => <rect x={x} y={mid + dy - 12} width={6} height={24} fill={COLOR.ink} />;
    const shareAt = (x: number, y: number, text: string, anchor: "start" | "middle" = "middle") => (
      <Tex x={x} y={y} anchor={anchor} halo="ground">
        {text}
      </Tex>
    );
    const magnet = (x: number, axis: string) => (
      <g>
        <ApparatusRect x={x} y={mid - h / 2} width={w} height={h} />
        <Tex x={x + w / 2} y={mid + 6} anchor="middle" color={COLOR.edge}>
          {axis}
        </Tex>
      </g>
    );

    const first = stopped(m1 + w, m2);
    const second = stopped(m2 + w, m3);
    const apex = (from: number, to: number) => from + (to - from) / 2;
    const radius = narrow ? 9 : 12;
    const upColor = middle === "z" ? COLOR.zero : COLOR.ink;

    return {
      height: mid + dy + 52,
      content: (
        <>
          <Beam d={`M0 ${mid}L${m1} ${mid}`} narrow={narrow} />
          {/* First magnet: the upper beam goes on, the lower one is blocked. */}
          {beam(join(m1 + w, m2, -1), COLOR.zero)}
          {beam(first.d, COLOR.one)}
          {stop(first.end)}
          {shareAt(apex(m1 + w, m2), mid - dy - 10, "1/2")}
          {shareAt(first.end - 4, mid + dy + 30, "1/2")}

          {middle === "z" ? (
            beam(join(m2 + w, m3, -1), upColor)
          ) : (
            <>
              {beam(join(m2 + w, m3, -1))}
              {middle === "x" ? (
                <>
                  {beam(second.d)}
                  {stop(second.end)}
                </>
              ) : (
                beam(join(m2 + w, m3, 1))
              )}
              {/* The x outcomes are kets: a bare sign before a share reads as a signed number. */}
              {shareAt(apex(m2 + w, m3), mid - dy - 10, `|+⟩  ${share.up}`)}
              {shareAt(middle === "x" ? second.end - 4 : apex(m2 + w, m3), mid + dy + 30, `|−⟩  ${share.down}`)}
            </>
          )}
          {middle === "z" && shareAt(apex(m2 + w, m3), mid - dy - 10, share.up)}

          {/* Last magnet and the two places an atom can land. */}
          {share.spots.map((text, i) => {
            const side = i === 0 ? -1 : 1;
            const y = mid + side * dy;
            const color = i === 0 ? COLOR.zero : COLOR.one;
            const none = text === "0";
            return (
              <g key={side}>
                {!none && beam(`M${m3 + w} ${mid + side * 9}C${apex(m3 + w, spot)} ${mid + side * 9} ${apex(m3 + w, spot)} ${y} ${spot - radius} ${y}`, color)}
                <circle cx={spot} cy={y} r={radius} fill={none ? "none" : color} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
                {shareAt(spot + radius + 5, y + 6, text, "start")}
              </g>
            );
          })}

          {magnet(m1, "z")}
          {magnet(m2, middle === "z" ? "z" : "x")}
          {magnet(m3, "z")}
          {!narrow && (
            <Label x={0} y={mid - 14}>
              atoms
            </Label>
          )}
        </>
      ),
    };
  }

  return (
    <Figure
      panel
      className="not-prose"
      caption="The numbers are the shares of the atoms that left the oven. A short bar across a beam stops it. The x magnet really deflects out of the page; it is drawn in the plane of the others, and the beam paths are not to scale."
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-4">
        <span>Middle magnet</span>
        <Segmented label="Middle magnet" value={middle} options={CHOICES} onChange={setMiddle} className="grid-cols-[1fr_0.6fr_1.6fr] grow max-w-md" />
      </div>
      <FigureCanvas
        label={`Three Stern-Gerlach magnets in a row, along z, ${middle === "z" ? "z" : "x"} and z. ${SENTENCE[middle]}`}
        draw={draw}
        widths={[310, 800]}
      />
      <p className="small mt-3 min-h-18 @min-[34rem]:min-h-12" aria-live="polite">
        {SENTENCE[middle]}
      </p>
    </Figure>
  );
}
