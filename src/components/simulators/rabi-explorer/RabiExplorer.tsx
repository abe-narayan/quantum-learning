"use client";

import { useState } from "react";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { SimulatorFrame, usePlayback } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { chance, chanceOfOne, highestChance, turnAngle } from "./model";
import { rabiNarration } from "./narration";
import { HOME_VIEW, RabiPicture, T_MAX, T_STEP } from "./RabiPicture";

const SETUPS = [
  { value: "resonance", label: "Resonant", omega: 1, detuning: 0 },
  { value: "detuned", label: "Detuned", omega: 1, detuning: 2 },
  { value: "strong", label: "Strong drive", omega: 3, detuning: 0 },
  { value: "weak", label: "Weak drive", omega: 0.3, detuning: 0 },
] as const;

const OMEGA = { min: 0.2, max: 3, step: 0.05 };
const DETUNING = { min: -4, max: 4, step: 0.1 };
const END = Math.round(T_MAX / T_STEP);
/* Past the π/2 mark and short of the π mark, so both are still to be tried. */
const START = 110;

/** A number from the address bar, kept in range and on the slider's steps, so that it is what the slider shows. */
function linked(
  params: { get(key: string): string | null },
  key: string,
  { min, max, step }: { min: number; max: number; step: number },
  otherwise: number,
) {
  const raw = params.get(key);
  const value = raw === null ? NaN : Number(raw);
  if (!Number.isFinite(value)) return otherwise;
  return Number((Math.round(Math.min(max, Math.max(min, value)) / step) * step).toFixed(2));
}

export function RabiExplorer() {
  const params = useUrlParams();
  const [omega, setOmega] = useState(() => linked(params, "rabi_v", OMEGA, 1));
  const [detuning, setDetuning] = useState(() => linked(params, "rabi_d", DETUNING, 0));
  // In hundredths of a frame, so that a link keeps the exact length of a π or π/2 pulse.
  const [initial] = useState(() => linked(params, "rabi_t", { min: 0, max: END, step: 0.01 }, START));
  const playback = usePlayback({ frames: END + 1, initial, fps: 60 });
  const [view, setView] = useState(HOME_VIEW);

  const { frame } = playback;
  const t = frame * T_STEP;
  const sentence = rabiNarration(t, omega, detuning);

  const link = useSimulatorLink("rabi-explorer", {
    rabi_v: omega.toFixed(3),
    rabi_d: detuning.toFixed(3),
    rabi_t: String(Number(frame.toFixed(2))),
  });

  const drive = (nextOmega: number, nextDetuning: number) => {
    playback.seek(frame);
    setOmega(nextOmega);
    setDetuning(nextDetuning);
  };

  return (
    <SimulatorFrame
      label="Rabi oscillations: one qubit under a drive pulse"
      picture={
        <RabiPicture
          t={t}
          omega={omega}
          detuning={detuning}
          onTime={(next) => playback.seek(next / T_STEP)}
          view={view}
          onView={setView}
          sphereLabel={`Bloch sphere. ${sentence}`}
        />
      }
      setups={
        <Segmented
          label="Drive"
          options={SETUPS}
          value={SETUPS.find((s) => s.omega === omega && s.detuning === detuning)?.value ?? ""}
          onChange={(value) => {
            const setup = SETUPS.find((s) => s.value === value);
            if (setup) drive(setup.omega, setup.detuning);
          }}
        />
      }
      sliders={
        <>
          <Slider
            label={
              <>
                Drive strength <span className="font-serif text-t2">Ω</span>
              </>
            }
            value={omega}
            {...OMEGA}
            onChange={(value) => drive(value, detuning)}
          />
          <Slider
            label={
              <>
                Detuning <span className="font-serif text-t2">Δ</span>
              </>
            }
            value={detuning}
            {...DETUNING}
            mark={{ value: 0, label: "resonance" }}
            onChange={(value) => drive(omega, value)}
          />
        </>
      }
      readouts={
        <Readouts
          items={[
            { label: "Chance of 1", value: chance(chanceOfOne(t, omega, detuning)), outcome: 1 },
            { label: "Highest chance of 1", value: chance(highestChance(omega, detuning)) },
            { label: "Arrow turned", value: `${Math.round((turnAngle(t, omega, detuning) * 180) / Math.PI)}°` },
          ]}
        />
      }
      action={playback.action}
      step={playback.step}
      time={{ value: frame, max: END, text: `t = ${t.toFixed(2)}`, onChange: playback.seek }}
      speed={playback.speed}
      onReset={() => {
        drive(1, 0);
        playback.seek(START);
        setView(HOME_VIEW);
      }}
      link={link}
      playing={playback.playing}
      sentence={sentence}
      tryThis={
        detuning === 0
          ? "Move Δ away from 0, then put the knob on the π line and see how far the arrow gets."
          : omega < OMEGA.max
            ? "Now raise Ω and watch the highest chance."
            : "Now bring Δ back toward 0 and watch the turn axis."
      }
      units={
        <p>
          Natural units, <i>ħ</i> = 1. The π/2 and π lines mark the pulse lengths that turn the arrow a quarter and a
          half turn when Δ = 0, where P(1) = sin²(Ω<i>t</i>). Many papers write sin²(Ω<i>t</i>/2), and their Ω is
          twice this one. Δ is the drive frequency minus the qubit&apos;s. Decay is left out.
        </p>
      }
    />
  );
}
