"use client";

/*
 * The two-channel Bell test published by Aspect, Grangier and Roger (PRL 49, 91,
 * 1982): a source S sends one photon each way to a polarizing cube, set at angle
 * a or b, which passes it to D+ or reflects it to D−, and R counts the
 * coincidences. Redrawn after Neolexx's diagram on Wikimedia Commons (CC BY 3.0).
 */

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE, TEXT } from "@/components/figure/spec";

const AXIS = 62;
const LOW = 140;
const HEIGHT = 238;
/* Half the side of a cube, and the radius of a detector. */
const HALF = 15;
const R = 14;

const apparatus = { fill: COLOR.apparatus, stroke: COLOR.edge, strokeWidth: STROKE.outline };
const photon = { stroke: COLOR.ink, strokeWidth: STROKE.curve, fill: "none" };
const cable = { stroke: COLOR.ink, strokeWidth: STROKE.line, fill: "none" };

function Side({ side, x, end, counter }: { side: -1 | 1; x: number; end: number; counter: number }) {
  const out = side;
  /* The mirror face turns the reflected photon downward. */
  const face = `M${x - HALF} ${AXIS - side * HALF}L${x + HALF} ${AXIS + side * HALF}`;
  return (
    <g>
      <path d={`M${x + out * HALF} ${AXIS}H${end}`} {...photon} />
      <path d={`M${x} ${AXIS + HALF}V${LOW}`} {...photon} />
      {/* Signals from the detectors to the coincidence counter. */}
      <path d={`M${end + out * 6} ${AXIS + R}V220H${counter}`} {...cable} />
      <path d={`M${x} ${LOW + R}V200H${counter}`} {...cable} />
      <rect x={x - HALF} y={AXIS - HALF} width={2 * HALF} height={2 * HALF} {...apparatus} />
      <path d={face} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
      {/* D+ straight ahead, D− below; flat faces toward the photon. */}
      <path d={`M${end} ${AXIS - R}h${out * 6}a${R} ${R} 0 0 ${side === 1 ? 1 : 0} 0 ${2 * R}h${-out * 6}Z`} {...apparatus} />
      <path d={`M${x - R} ${LOW}v6a${R} ${R} 0 0 0 ${2 * R} 0v-6Z`} {...apparatus} />
      <text x={x} y={AXIS - HALF - 12} textAnchor="middle">
        angle{" "}
        <tspan style={{ fontFamily: "var(--serif)", fontSize: TEXT.math, fontStyle: "italic" }}>
          {side === -1 ? "a" : "b"}
        </tspan>
      </text>
      <Tex x={end + out * 8} y={AXIS - R - 10} anchor="middle">
        D+
      </Tex>
      <Tex x={x - out * (R + 6)} y={LOW + 14} anchor={side === -1 ? "start" : "end"}>
        D−
      </Tex>
    </g>
  );
}

function draw({ width }: Frame) {
  const mid = width / 2;
  const arm = Math.min(0.29 * width, 250);
  const reach = Math.min(mid - 26, arm + 150);
  return {
    height: HEIGHT,
    content: (
      <>
        {([-1, 1] as const).map((side) => (
          <Side key={side} side={side} x={mid + side * arm} end={mid + side * reach} counter={mid + side * 62} />
        ))}
        <path d={`M${mid - 22} ${AXIS}H${mid - arm + HALF}M${mid + 22} ${AXIS}H${mid + arm - HALF}`} {...photon} />
        <rect x={mid - 22} y={AXIS - 18} width={44} height={36} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <Tex x={mid} y={AXIS + 6} anchor="middle">
          S
        </Tex>
        <Label x={mid} y={AXIS - 28} anchor="middle">
          source
        </Label>
        <rect x={mid - 62} y={186} width={124} height={48} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <Label x={mid} y={206} anchor="middle">
          coincidences
        </Label>
        <Tex x={mid} y={227} anchor="middle">
          R
        </Tex>
      </>
    ),
  };
}

export function TwoChannelBellTest() {
  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The two-channel layout of the Orsay experiment that Aspect, Grangier and Roger published in 1982. The source
          S sends a pair of entangled photons toward two polarizers, each set to an independently chosen angle. Each
          photon ends in D+ or D−, and R records the coincidences. Not to scale.
        </>
      }
      credit={
        <>
          Redrawn after{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Alain_Aspect_experiment_1981_diagram.svg" className="underline">
            “Alain Aspect experiment 1981 diagram”
          </a>{" "}
          by Neolexx on Wikimedia Commons,{" "}
          <a href="https://creativecommons.org/licenses/by/3.0/" className="underline">
            CC BY 3.0
          </a>
          .
        </>
      }
    >
      <FigureCanvas
        label="A source S in the middle sends one photon to the left and one to the right. Each meets a polarizing cube, set at angle a on the left and b on the right, which passes it to a detector D plus or reflects it to a detector D minus. All four detectors are wired to a coincidence counter R."
        widths={[350, 800]}
        draw={draw}
      />
    </Figure>
  );
}
