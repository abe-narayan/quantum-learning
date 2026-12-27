"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts } from "@/components/figure/controls";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { linearScale } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

const PHOTONS = 40;
/** Fiber loss in dB per km, the value the lesson works with. */
const DB_PER_KM = 0.2;
/** The distance over which the survival probability falls by a factor of e. */
const LENGTH = 10 / (DB_PER_KM * Math.LN10);
const survival = (km: number) => 10 ** ((-DB_PER_KM * km) / 10);

/* Rounded, so that the server and the browser write the same attribute. */
const round = (value: number) => Math.round(value * 100) / 100;

/* mulberry32: the server and the browser draw the same first batch. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Where each photon of a batch is lost, in km, in the order they were sent. */
function lossDistances(seed: number) {
  const next = random(seed);
  return Array.from({ length: PHOTONS }, () => -LENGTH * Math.log(1 - next()));
}

/** Every photon is lost at one point; the count of the rest is a smooth curve. */
export function LossVsDecoherence() {
  /* No batch until the reader sends one: the lesson has just asked how many
     photons make 50 km. */
  const [batch, setBatch] = useState(0);
  const sent = batch > 0;
  const lost = sent ? lossDistances(batch) : [];
  const atFifty = lost.filter((km) => km > 50).length;
  const sorted = [...lost].sort((a, b) => a - b).filter((km) => km < 100);
  const remaining: [number, number][] = [[0, 1]];
  sorted.forEach((km, i) => {
    remaining.push([km, 1 - i / PHOTONS], [km, 1 - (i + 1) / PHOTONS]);
  });
  remaining.push([100, 1 - sorted.length / PHOTONS]);

  const draw = ({ width }: Frame) => {
    const rows = plotFrame({
      width,
      height: 290,
      x: { name: "distance along the fiber (km)", domain: [0, 100], ticks: [0, 25, 50, 75, 100] },
      y: { name: "40 photons, one per line", domain: [0, PHOTONS], ticks: [0, 20, 40] },
    });
    const fraction = plotFrame({
      width,
      height: 240,
      at: [0, 310],
      x: { name: "distance along the fiber (km)", domain: [0, 100], ticks: [0, 25, 50, 75, 100] },
      y: { name: "fraction not yet lost", domain: [0, 1], ticks: [0, 0.5, 1] },
    });
    const half = (top: number, bottom: number) => (
      <line
        x1={rows.x(50)}
        y1={top}
        x2={rows.x(50)}
        y2={bottom}
        stroke={COLOR.ink}
        strokeWidth={STROKE.line}
        strokeDasharray={LEVEL_DASH}
      />
    );
    return {
      height: 550,
      content: (
        <>
          {half(rows.top, rows.bottom)}
          {half(fraction.top, fraction.bottom)}
          <Axes plot={rows} />
          {lost.map((km, i) => {
            const y = rows.y(PHOTONS - i - 0.5);
            const end = round(rows.x(Math.min(km, 100)));
            return (
              <g key={i} stroke={COLOR.ink}>
                <line x1={rows.x(0)} y1={y} x2={end} y2={y} strokeWidth={STROKE.line} />
                {km < 100 && <circle cx={end} cy={y} r={2.5} fill={COLOR.ink} strokeWidth={0} />}
              </g>
            );
          })}
          <Axes plot={fraction} />
          {sent && (
            <>
              <Curve plot={fraction} data={remaining} />
              <Curve plot={fraction} data={survival} dashed />
              <Label x={fraction.x(52)} y={fraction.y(0.75)} halo="panel">
                dashed: expected
              </Label>
              <Label x={fraction.x(52)} y={fraction.y(0.34)} halo="panel">
                10% at 50 km
              </Label>
              <circle cx={fraction.x(50)} cy={fraction.y(0.1)} r={5} fill={COLOR.ink} />
            </>
          )}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose max-w-178"
      caption={
        <>
          Above, 40 photons sent down the same fiber: each line stops at the one point where that photon is lost, and
          lines that reach the edge are still traveling. Below, the fraction not yet lost (solid) against the expected
          curve (dashed). The loss points are random draws with 0.2 dB of loss per kilometer; detectors and connectors
          are ignored.
        </>
      }
    >
      <FigureCanvas
        label={
          sent
            ? `Forty horizontal lines, one per photon, each ending where that photon is lost; many end within 25 km. Below, the fraction not yet lost steps down along the curve 10 to the minus 0.02 L. In this batch ${atFifty} of 40 photons pass 50 km, against 4 expected.`
            : "Two empty plots against distance along the fiber, from 0 to 100 km. No photons have been sent yet."
        }
        draw={draw}
        widths={[350, 640]}
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 font-sans">
        <Readouts
          className="min-w-60"
          items={[{ label: "Still traveling at 50 km", value: sent ? `${atFifty} of ${PHOTONS}` : "none sent" }]}
        />
        <button type="button" className="btn" onClick={() => setBatch((b) => b + 1)}>
          {sent ? "Send a new batch of 40" : "Send 40 photons"}
        </button>
      </div>
    </Figure>
  );
}

/* The log axis is drawn in powers of ten and ticked in probabilities. */
const POWERS = [
  { power: 0, name: "100%" },
  { power: -1, name: "10%" },
  { power: -2, name: "1%" },
  { power: -3, name: "0.1%" },
  { power: -4, name: "0.01%" },
];

/** The same curve on a log scale, out to 200 km: a straight line. */
export function FiberSurvival() {
  const draw = ({ width }: Frame) => {
    const height = 280;
    const left = 58;
    const right = width - 18;
    const top = 34;
    const bottom = height - 52;
    const x = linearScale([0, 200], [left, right]);
    const y = linearScale([-4, 0], [bottom, top]);
    const line = (x1: number, y1: number, x2: number, y2: number, dash?: string) => (
      <line x1={round(x1)} y1={round(y1)} x2={round(x2)} y2={round(y2)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={dash} />
    );
    return {
      height,
      content: (
        <>
          {/* The worked example's point: 10 percent left at 50 km. */}
          {line(left, y(-1), x(50), y(-1), LEVEL_DASH)}
          {line(x(50), y(-1), x(50), bottom, LEVEL_DASH)}
          {line(left, top, left, bottom)}
          {line(left, bottom, right, bottom)}
          {POWERS.map(({ power, name }) => (
            <g key={power}>
              {line(left - TICK_LENGTH, y(power), left, y(power))}
              <Label x={left - TICK_LENGTH - 4} y={round(y(power) + 5.5)} anchor="end" muted>
                {name}
              </Label>
            </g>
          ))}
          {[0, 50, 100, 150, 200].map((km) => (
            <g key={km}>
              {line(x(km), bottom, x(km), bottom + TICK_LENGTH)}
              <Label x={round(x(km))} y={bottom + 24} anchor="middle" muted>
                {km}
              </Label>
            </g>
          ))}
          <Label x={0} y={16} muted>
            survival probability (log scale)
          </Label>
          <Label x={round((left + right) / 2)} y={bottom + 46} anchor="middle" muted>
            fiber length L (km)
          </Label>
          <line x1={x(0)} y1={y(0)} x2={x(200)} y2={y(Math.log10(survival(200)))} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          {[50, 100, 150, 200].map((km) => (
            <circle key={km} cx={round(x(km))} cy={round(y(Math.log10(survival(km))))} r={5} fill={COLOR.ink} />
          ))}
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose max-w-160"
      caption="Survival probability of one photon against fiber length, on a logarithmic scale. Every 50 km costs another factor of ten. Only the fiber's 0.2 dB per kilometer is counted."
    >
      <FigureCanvas
        label="A straight falling line on a log scale: the chance a photon survives is 10 percent at 50 km, 1 percent at 100 km, 0.1 percent at 150 km and 0.01 percent at 200 km."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
