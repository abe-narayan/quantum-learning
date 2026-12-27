"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

type Samples = readonly (readonly [number, number])[];

/**
 * Population and coherence, each divided by its starting value, with the
 * discrete Kraus channel stepped in big steps on top. `population` and
 * `coherence` are the stepped channel's own output.
 */
export function AmplitudeDampingDecay({ T1, population, coherence }: { T1: number; population: Samples; coherence: Samples }) {
  const draw = ({ width, narrow }: Frame) => {
    const plot = plotFrame({
      width,
      height: narrow ? 300 : 340,
      x: { name: `time t, with T₁ = ${T1}`, domain: [0, 2 * T1], ticks: [0, 1, 2, 3, 4] },
      y: { name: "fraction of the starting value", domain: [0, 1], ticks: [0, 0.5, 1] },
    });
    const e = Math.exp(-1);
    return {
      height: narrow ? 300 : 340,
      content: (
        <>
          <LevelLine x1={plot.left} x2={plot.right} y={plot.y(e)} />
          <Label x={plot.left + 6} y={plot.y(e) + 20}>
            1/e
          </Label>
          <line x1={plot.x(T1)} y1={plot.bottom} x2={plot.x(T1)} y2={plot.y(e)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <Axes plot={plot} />
          <Curve plot={plot} data={(t) => Math.exp(-t / T1)} label={{ text: "population", at: [2.85, 0.07] }} />
          <Curve plot={plot} data={(t) => Math.exp(-t / (2 * T1))} dashed label={{ text: "coherence", at: [2.7, 0.62] }} />
          <Dots plot={plot} points={population.map(([t, v]) => [t, v])} />
          <Dots plot={plot} points={coherence.map(([t, v]) => [t, v])} ring />
        </>
      ),
    };
  };

  return (
    <Figure caption="Lines: the solutions of the Lindblad equation, exp(−t/T₁) for the population starting in |1⟩ and exp(−t/(2T₁)) for the coherence starting in |+⟩. Points: the Kraus channel applied once per step of T₁/2 (discs for population, rings for coherence). The coherence takes twice as long to fall to 1/e.">
      <FigureCanvas
        widths={[350, 640]}
        label="Two decaying curves against time from 0 to 4. The population falls to 1/e at time 2 and the coherence, decaying half as fast, only at time 4. Points from the discrete channel, taken in steps of 1, lie on both curves."
        draw={draw}
      />
    </Figure>
  );
}

/** T₂ against the pure-dephasing time, both in units of T₁. */
export function T2Ceiling() {
  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 260 : 290;
    const plot = plotFrame({
      width,
      height,
      x: { name: "pure-dephasing time / T₁", domain: [0, 20], ticks: [0, 5, 10, 15, 20] },
      y: { name: "T₂ / T₁", domain: [0, 2.3], ticks: [0, 1, 2] },
    });
    return {
      height,
      content: (
        <>
          <LevelLine x1={plot.left} x2={plot.right} y={plot.y(2)} label="ceiling 2T₁" />
          <Axes plot={plot} />
          <Curve plot={plot} data={(x) => (x === 0 ? 0 : 1 / (0.5 + 1 / x))} />
        </>
      ),
    };
  };

  return (
    <Figure
      caption={
        <>
          T₂ from 1/T₂ = 1/(2T₁) + 1/T<sub>2,pure</sub>. With strong pure dephasing (small T<sub>2,pure</sub>) T₂ is close to
          T<sub>2,pure</sub>; as the dephasing is removed it rises toward 2T₁ and never passes it.
        </>
      }
    >
      <FigureCanvas
        widths={[350, 640]}
        label="T2 over T1 rising with the pure dephasing time over T1, from 0 toward a dashed ceiling at 2. At 20 it has reached about 1.8."
        draw={draw}
      />
    </Figure>
  );
}
