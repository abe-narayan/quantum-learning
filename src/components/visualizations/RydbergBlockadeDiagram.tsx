"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle, Readouts } from "@/components/figure/controls";
import { Arrow, Ket, Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* Distances are in units of the blockade radius r_b, energies in units of ħΩ. */
const MIN = 0.6;
const MAX = 2;
const shift = (r: number) => r ** -6;
/** The most atom B can be excited while A sits in |r⟩: Ω²/(Ω² + (V/ħ)²). */
const excitation = (r: number) => 1 / (1 + shift(r) ** 2);

/* Rounded, so that the server and the browser write the same attribute. */
const round = (value: number) => Math.round(value * 100) / 100;

/** Pixels per ħΩ in the level diagram, and the largest shift drawn to scale. */
const SCALE = 20;
const TALLEST = 4;

const number = (value: number) => Number(value.toFixed(value < 1 ? 2 : value < 10 ? 1 : 0)).toString();
const percent = (p: number) => (p > 0.995 ? "over 99%" : p < 0.005 ? "under 1%" : `${Math.round(p * 100)}%`);
/* Separations keep the handle's step: 1.04 must not read as 1, where P is one half. */
const radii = (r: number) => Number(r.toFixed(2)).toString();

/**
 * Two atoms, one already in the Rydberg state. Drag the other: the level with
 * both excited moves with V = ħΩ(r_b/r)⁶, and the laser stops reaching it.
 */
export function RydbergBlockadeDiagram() {
  const [r, setR] = useState(0.9);
  const v = shift(r);
  const p = excitation(r);

  const draw = ({ width, narrow }: Frame) => {
    /* The two atoms on a line. */
    const a = narrow ? 44 : 150;
    const unit = narrow ? 140 : 270;
    const b = a + r * unit;
    const y = 74;
    const orbit = narrow ? 26 : 32;
    const atoms = (
      <g>
        <line x1={a + unit} y1={36} x2={a + unit} y2={y + 48} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        <Tex x={a + unit} y={26} anchor="middle">
          {"r_b"}
        </Tex>
        <circle cx={a} cy={y} r={orbit} fill={COLOR.fill} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <circle cx={a} cy={y} r={7} fill={COLOR.ink} />
        <Label x={a} y={26} anchor="end">
          A in
        </Label>
        <Ket x={a + 5} y={26} label="r" />
        <Arrow from={[a, y + 40]} to={[b, y + 40]} width={STROKE.line} both />
        <Tex x={(a + b) / 2} y={y + 62} anchor="middle">
          r
        </Tex>
        <Label x={b} y={y - 26} anchor="middle" halo="panel">
          B
        </Label>
        <Handle
          x={b}
          y={y}
          axis="x"
          label="Separation of atom B from atom A, in blockade radii"
          valueText={`${radii(r)} blockade radii, B excited at most ${percent(p)}`}
          value={r}
          min={MIN}
          max={MAX}
          step={0.02}
          fromPoint={([px]) => (px - a) / unit}
          onChange={setR}
        />
      </g>
    );

    /* Energy levels of the pair. The two large laser steps are not to scale
       against the shift V. */
    const levelsWidth = narrow ? width : 390;
    const top = 150;
    const rr = top + 104;
    const single = rr + 66;
    const ground = single + 66;
    const x1 = narrow ? 58 : 66;
    const x2 = levelsWidth - 112;
    const lift = round(Math.min(v, TALLEST) * SCALE);
    const level = (at: number, name: string, dy = 6) => (
      <g>
        <line x1={x1} y1={at} x2={x2} y2={at} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <Tex x={x1 - 8} y={at + dy} anchor="end">
          {name}
        </Tex>
      </g>
    );
    const middle = (x1 + x2) / 2;
    const levels = (
      <g>
        {/* What the laser can bridge: ħΩ to either side of two photon energies,
            so |rr⟩ crosses the edge at r = r_b. */}
        <rect x={x1} y={rr - SCALE} width={x2 - x1} height={2 * SCALE} fill={COLOR.fill2} />
        <line x1={x1} y1={rr} x2={x2} y2={rr} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        <Label x={x1} y={rr + SCALE + 18}>
          within ħΩ
        </Label>
        {level(rr - lift, "|rr⟩")}
        {level(single, "|rg⟩")}
        {level(ground, "|gg⟩")}
        <Arrow from={[middle, ground]} to={[middle, single]} />
        <Arrow from={[middle, single]} to={[middle, rr]} />
        <Label x={middle + 8} y={(ground + single) / 2 + 6}>
          laser
        </Label>
        <Label x={middle + 8} y={(single + rr) / 2 + 12}>
          same again
        </Label>
        {lift > 14 && <Arrow from={[x2 + 12, rr]} to={[x2 + 12, rr - lift]} width={STROKE.line} both />}
        <Tex x={x2 + 20} y={rr - lift / 2 + 6}>
          {`V = ${number(v)} ħΩ`}
        </Tex>
        {v > TALLEST && (
          <Label x={x2 + 20} y={rr - lift / 2 + 28} muted>
            off scale
          </Label>
        )}
      </g>
    );

    const plot = plotFrame({
      width: narrow ? width : width - 430,
      height: narrow ? 250 : ground - top,
      at: narrow ? [0, ground + 34] : [430, top],
      x: { name: "separation (blockade radii)", domain: [MIN, MAX], ticks: [1, 1.5, 2] },
      y: { name: "most B can be excited", format: percentTick, domain: [0, 1], ticks: [0, 0.5, 1] },
    });
    const curve = (
      <g>
        <line x1={plot.x(1)} y1={plot.top} x2={plot.x(1)} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        <Axes plot={plot} />
        <Curve plot={plot} data={excitation} />
        <circle cx={plot.x(r)} cy={round(plot.y(p))} r={6} fill={COLOR.ink} />
      </g>
    );

    return {
      height: narrow ? ground + 34 + 250 : ground + 26,
      content: (
        <>
          {atoms}
          {levels}
          {curve}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Atom A is already in the Rydberg state. Drag atom B. The level with both atoms excited rises by V, and once V is larger than about ħΩ, the laser photon that would excite B no longer matches. The two laser steps are drawn far too small against V, and Ω is the laser's Rabi frequency in the convention where a π-pulse lasts π/Ω."
    >
      <FigureCanvas
        role="group"
        label={`Two atoms, their energy levels and a curve. Atom B is ${radii(r)} blockade radii from atom A. The level with both atoms excited is shifted by ${number(v)} times ħΩ, and atom B can be excited at most ${percent(p)}.`}
        draw={draw}
      />
      <Readouts
        className="mt-3 max-w-90 font-sans"
        items={[
          {
            label: "Separation r",
            value: (
              <>
                {radii(r)} r<sub>b</sub>
              </>
            ),
          },
          { label: "Shift V", value: `${number(v)} ħΩ` },
          { label: "Most B can be excited", value: percent(p) },
        ]}
      />
    </Figure>
  );
}
