"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, type Point } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";

const HARTREE_EV = 27.2114;
const RYDBERG_EV = 13.605693;
const R_END = 10;
const STEPS = 10; // per 0.1 Bohr radius

/* Steps of 0.1 eV away from the ground state energy. */
const energyAt = (k: number) => -RYDBERG_EV + 0.1 * k;
const print = (k: number) => energyAt(k).toFixed(2).replace("-", "−");

/**
 * u'' = 2(-1/r - E)u, the l = 0 radial equation in atomic units, integrated
 * outward by fourth-order Runge-Kutta from u(0) = 0 with slope 1.
 */
function solve(energyEv: number): Point[] {
  const e = energyEv / HARTREE_EV;
  const f = (r: number, u: number) => 2 * (-1 / r - e) * u;
  const h = 0.01;
  // The first step is taken from the series u = r - r², past the 1/r at r = 0.
  let r = 1e-4;
  let u = r - r * r;
  let du = 1 - 2 * r;
  const points: Point[] = [[0, 0]];
  for (let i = 1; r < R_END - 1e-9; i++) {
    const step = Math.min(h, R_END - r);
    const k1 = du;
    const l1 = f(r, u);
    const k2 = du + (step / 2) * l1;
    const l2 = f(r + step / 2, u + (step / 2) * k1);
    const k3 = du + (step / 2) * l2;
    const l3 = f(r + step / 2, u + (step / 2) * k2);
    const k4 = du + step * l3;
    const l4 = f(r + step, u + step * k3);
    u += (step / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    du += (step / 6) * (l1 + 2 * l2 + 2 * l3 + l4);
    r += step;
    if (i % STEPS === 0 || r >= R_END - 1e-9) points.push([Number(r.toFixed(4)), u]);
  }
  return points;
}

/* The solution at exactly -13.6 eV. */
const bound = (r: number) => r * Math.exp(-r);

/** A trial energy the reader sets, and the solution that starts at u(0) = 0. */
export function TrialEnergyShooting() {
  const [k, setK] = useState(-5);
  const data = solve(energyAt(k));
  const end = data[data.length - 1][1];
  const verdict =
    k === 0 ? "the solution dies away, as a bound state must" : end > 0 ? "the solution runs off upward" : "the solution runs off downward";

  function draw({ width, narrow }: Frame) {
    const height = narrow ? 300 : 340;
    const plot = plotFrame({
      width,
      height,
      x: { name: "distance r, Bohr radii", domain: [0, R_END] },
      y: { name: "u(r), starting slope 1", domain: [-1, 1], ticks: [-1, -0.5, 0, 0.5, 1] },
    });
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          {k !== 0 && <Curve plot={plot} data={bound} dashed />}
          <Curve plot={plot} data={data} />
          <Label x={plot.x(6.2)} y={plot.y(0) + 24} halo="ground">
            {k === 0 ? "E = −13.61 eV" : "dashed: −13.61 eV"}
          </Label>
        </>
      ),
    };
  }

  return (
    <Figure
      panel
      caption={
        <>
          The <i>l</i> = 0 radial equation solved outward from <i>u</i>(0) = 0 for the energy you choose, in atomic
          units. The dashed curve is <i>u</i> = <i>r e</i>
          <sup>−<i>r</i></sup>, the solution at −13.6 eV. The frame cuts off a solution that runs away.
        </>
      }
    >
      <FigureCanvas
        shrink
        label={`The radial function u against r from 0 to 10 Bohr radii for a trial energy of ${print(k)} eV: ${verdict}. A dashed curve shows the solution at -13.6 eV, which rises to 0.37 at r = 1 and decays to zero.`}
        draw={draw}
      />
      <Slider
        className="mt-4"
        label="Trial energy E"
        value={k}
        min={-15}
        max={15}
        step={1}
        unit="eV"
        format={print}
        onChange={setK}
      />
      <p className="mt-2 font-sans text-t1" role="status">
        At this energy {verdict}.
      </p>
    </Figure>
  );
}
