"use client";

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { chshValue, correlationExpectation, spinObservableInXZPlane } from "@/lib/quantum/chsh";
import { Complex } from "@/lib/quantum/complex";
import { pureStateDensityMatrix } from "@/lib/quantum/densityMatrix";
import { StateVector } from "@/lib/quantum/state";
import { SimulatorFrame, usePlayback } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { BellPicture, type Degrees, type SettingKey } from "./BellPicture";
import { CountsTable } from "./CountsTable";
import { chshSentence, chshTry, sentPairs } from "./narration";
import { estimateS, PAIRS_AT, sendPairs } from "./pairs";

/** |Φ+⟩ = (|00⟩ + |11⟩)/√2, one half to each side. */
const RHO = pureStateDensityMatrix(
  new StateVector([new Complex(Math.SQRT1_2), Complex.ZERO, Complex.ZERO, new Complex(Math.SQRT1_2)])
);

const KEYS = ["a", "aPrime", "b", "bPrime"] as const;
/* Below the classical limit, with every setting apart from its neighbor, so there is something to find. */
const OPENING: Degrees = { a: 0, aPrime: 90, b: 105, bPrime: 15 };
const SETUPS = [
  { value: "zero", label: "All 0°", angles: { a: 0, aPrime: 0, b: 0, bPrime: 0 } },
  { value: "standard", label: "Standard", angles: { a: 0, aPrime: 90, b: 45, bPrime: -45 } },
  {
    value: "swapped",
    label: (
      <span className="font-serif italic">
        b ↔ b′
      </span>
    ),
    angles: { a: 0, aPrime: 90, b: -45, bPrime: 45 },
  },
] as const;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * `?chsh=a,a',b,b'` in radians, as degrees. Null if absent or malformed. The six
 * decimals of a link move a whole degree by up to 3e-5, which is undone here.
 */
function linked(params: { get(key: string): string | null }): Degrees | null {
  const values = params.get("chsh")?.split(",").map(Number) ?? [];
  if (values.length !== 4 || !values.every(Number.isFinite)) return null;
  const [a, aPrime, b, bPrime] = values.map((v) => {
    const degrees = (Math.min(Math.PI, Math.max(-Math.PI, v)) * 180) / Math.PI;
    const whole = Math.round(degrees);
    return Math.abs(degrees - whole) < 1e-4 ? whole : degrees;
  });
  return { a, aPrime, b, bPrime };
}

export function CHSHBellTestExplorer() {
  const params = useUrlParams();
  const [angles, setAngles] = useState<Degrees>(() => linked(params) ?? OPENING);
  const [seed, setSeed] = useState(1);
  const playback = usePlayback({ frames: PAIRS_AT.length, fps: 15 });
  const link = useSimulatorLink("chsh-bell-test", {
    chsh: KEYS.map((key) => radians(angles[key]).toFixed(6)).join(","),
  });

  const [a, aPrime, b, bPrime] = KEYS.map((key) => spinObservableInXZPlane(radians(angles[key])));
  const predicted = chshValue(RHO, { a, aPrime, b, bPrime });
  const run = sendPairs(
    [
      correlationExpectation(RHO, a, b),
      correlationExpectation(RHO, a, bPrime),
      correlationExpectation(RHO, aPrime, b),
      correlationExpectation(RHO, aPrime, bPrime),
    ],
    seed
  );

  const { frame, playing } = playback;
  const button = playback.action.label === "Advance" ? "Advance" : "Run";
  const ended = frame === PAIRS_AT.length - 1;
  const { pairs, tally, last } = run[frame];
  const estimate = estimateS(tally);
  const setup = SETUPS.find((s) => KEYS.every((key) => Math.abs(s.angles[key] - angles[key]) < 1e-3));

  /* Counts belong to one choice of settings, so a turned dial empties them. */
  const set = (next: Degrees) => {
    setAngles(next);
    playback.seek(0);
  };

  return (
    <SimulatorFrame
      label="Bell test: two entangled qubits"
      picture={
        <BellPicture
          angles={angles}
          onTurn={(key: SettingKey, degrees) => set({ ...angles, [key]: degrees })}
          predicted={predicted}
          run={run}
          frame={frame}
          estimate={estimate}
          pair={playing ? null : last}
        />
      }
      setups={
        <Segmented
          label="Settings"
          // Three words in a row need the width the usual padding takes.
          className="[&>button]:px-1 [&>button]:text-center"
          value={setup?.value ?? ""}
          options={SETUPS}
          onChange={(value) => set(SETUPS.find((s) => s.value === value)!.angles)}
        />
      }
      readouts={<CountsTable tally={tally} />}
      action={{
        label: playing ? "Pause" : button,
        onClick: () => {
          if (ended) setSeed(seed + 1);
          playback.action.onClick();
        },
      }}
      step={playback.step}
      time={{ value: frame, max: PAIRS_AT.length - 1, text: sentPairs(pairs), onChange: playback.seek }}
      speed={{ ...playback.speed, options: [1, 4] }}
      onReset={() => {
        set(OPENING);
        setSeed(seed + 1);
      }}
      link={link}
      playing={playing}
      sentence={chshSentence(predicted, pairs, estimate)}
      tryThis={playing ? undefined : chshTry(predicted, pairs, ended, button)}
      units={
        <>
          <p>
            The limit of 2 assumes three things: each pair carries instructions <i>λ</i> from the source, each result
            depends only on <i>λ</i> and the setting on its own side, and the settings are chosen independently of{" "}
            <i>λ</i>.
          </p>
          <p className="mt-2">
            The source sends |Φ<sup>+</sup>⟩ = (|00⟩ + |11⟩)/√2, and{" "}
            <span className="inline-block">
              <i>E</i> = (same − differ) / (same + differ)
            </span>
            . Angles
            are on the Bloch sphere, from z toward x, and a photon polarizer turns half as far. The shading is one
            standard error each side of the counted S.
          </p>
        </>
      }
    />
  );
}
