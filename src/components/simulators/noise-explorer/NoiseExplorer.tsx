"use client";

import { useState } from "react";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { fromAngles } from "@/components/figure/blochGeometry";
import { SimulatorFrame, usePlayback } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { chance, CHANNELS, limitOf, MAX_STEPS, pathOf, purityOf, purityText, timesOf, type ChannelId } from "./model";
import { hasArrived, isFixed, narrate } from "./narration";
import { NoisePicture, radians, type Start } from "./NoisePicture";

/* The names older links use for the start state. New links may carry any
   "θ,φ" in degrees instead. */
const NAMED: Record<string, Start> = {
  "0": { theta: 0, phi: 0 },
  "1": { theta: 180, phi: 0 },
  "+": { theta: 90, phi: 0 },
  "-": { theta: 90, phi: 180 },
  "+i": { theta: 90, phi: 90 },
  "-i": { theta: 90, phi: 270 },
};
/* Opens a few steps in, with the arrow already off the surface and most of the
   path still to come. */
const OPENING = { channel: "amplitude-damping" as ChannelId, p: 0.15, start: NAMED["+"], step: 4 };
const P_MIN = 0.005;
const P_MAX = 0.5;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

function number(raw: string | null) {
  const value = raw === null || raw.trim() === "" ? NaN : Number(raw);
  return Number.isFinite(value) ? value : null;
}

/** `?noise_preset=&noise_channel=&noise_strength=&noise_steps=`, each optional. */
function readLink(params: { get(key: string): string | null }) {
  const channel = CHANNELS.find((c) => c.id === params.get("noise_channel"))?.id ?? OPENING.channel;
  // For the phase flip the link carries the dephasing strength, which is 2p.
  const strength = number(params.get("noise_strength"));
  const p = strength === null ? OPENING.p : clamp(channel === "dephasing" ? strength / 2 : strength, P_MIN, P_MAX);
  const steps = number(params.get("noise_steps"));
  const preset = params.get("noise_preset") ?? "";
  const [theta, phi] = preset.split(",").map(number);
  const angles =
    theta !== null && phi !== null && phi !== undefined
      ? { theta: clamp(Math.round(theta), 0, 180), phi: clamp(Math.round(phi), 0, 360) }
      : null;
  return {
    channel,
    p,
    start: Object.hasOwn(NAMED, preset) ? NAMED[preset] : (angles ?? OPENING.start),
    step: steps === null ? OPENING.step : clamp(Math.round(steps), 0, MAX_STEPS),
  };
}

const fixed = (value: number) => (Math.abs(value) < 0.005 ? "0.00" : value.toFixed(2).replace("-", "−"));
// Zero is the flip with p = 0.5, which lands on its final value in one step.
const time = (steps: number) => (steps === Infinity ? "∞" : steps === 0 ? "under 1" : steps.toFixed(1));

const symbol = (letter: string) => <i className="font-serif text-t2">{letter}</i>;
const T1 = (
  <>
    {symbol("T")}
    <sub>1</sub>
  </>
);
const T2 = (
  <>
    {symbol("T")}
    <sub>2</sub>
  </>
);

/** What T1 and T2 count, for the channel in play. */
function timesInWords(channel: ChannelId) {
  switch (channel) {
    case "bit-flip":
      return (
        <>
          {T1} is the number of steps in which <i>z</i>, and also <i>y</i>, gets <i>e</i> times closer to zero.{" "}
          <i>x</i> does not change.
        </>
      );
    case "dephasing":
      return (
        <>
          {T1} is infinite because <i>z</i> does not change. {T2} is the number of steps in which <i>x</i> and <i>y</i>{" "}
          get <i>e</i> times closer to zero. A phase flip with chance <i>p</i> is dephasing with <i>λ</i> = 2<i>p</i>.
        </>
      );
    default:
      return (
        <>
          {T1} is the number of steps in which <i>z</i> gets <i>e</i> times closer to its final value. {T2} is the same
          for <i>x</i> and <i>y</i>.
        </>
      );
  }
}

export function NoiseExplorer() {
  const params = useUrlParams();
  const [linked] = useState(() => readLink(params));
  const [channel, setChannel] = useState(linked.channel);
  const [p, setP] = useState(linked.p);
  const [start, setStart] = useState(linked.start);
  const playback = usePlayback({ frames: MAX_STEPS + 1, initial: linked.step, fps: 5 });
  const step = playback.frame;

  const named = Object.keys(NAMED).find((key) => NAMED[key].theta === start.theta && NAMED[key].phi === start.phi);
  const link = useSimulatorLink("noise-explorer", {
    noise_preset: named ?? `${start.theta},${start.phi}`,
    noise_channel: channel,
    noise_strength: (channel === "dephasing" ? 2 * p : p).toFixed(3),
    noise_steps: String(step),
  });

  const path = pathOf(channel, p, radians(start.theta), radians(start.phi));
  const now = path[step];
  // The same point as path[0], without the rounding of the density matrix.
  const from = fromAngles(radians(start.theta), radians(start.phi));
  const arrived = step > 0 && !isFixed(channel, from) && hasArrived(channel, from, now);
  const words = narrate({
    channel,
    p,
    step,
    start: from,
    now,
    theta: start.theta,
    button: playback.action.label === "Advance" ? "Advance" : "Play",
  });
  const { t1, t2 } = timesOf(channel, p);
  const name = CHANNELS.find((c) => c.id === channel)!.label;

  return (
    <SimulatorFrame
      label="Decoherence: one qubit under noise"
      picture={
        <div className="px-2 py-2 [@media(width>=600px)_and_(height<=500px)]:py-0">
          <NoisePicture
            name={name}
            path={path}
            step={step}
            start={start}
            fixedPoint={arrived ? limitOf(channel, from) : null}
            onStart={setStart}
          />
        </div>
      }
      setups={
        <Segmented
          label="Noise channel"
          value={channel}
          options={CHANNELS.map((c) => ({ value: c.id, label: c.label }))}
          onChange={setChannel}
        />
      }
      sliders={
        <>
          <Slider
            label={<>{symbol(channel === "amplitude-damping" ? "γ" : "p")}, chance per step</>}
            value={p}
            min={P_MIN}
            max={P_MAX}
            step={0.005}
            format={chance}
            endLabels={["0.005", "0.5"]}
            onChange={setP}
          />
          <Slider
            label={<>Start {symbol("θ")}, from |0⟩</>}
            value={start.theta}
            min={0}
            max={180}
            step={1}
            unit="°"
            onChange={(theta) => setStart({ ...start, theta })}
          />
          <Slider
            label={<>Start {symbol("φ")}, around z</>}
            value={start.phi}
            min={0}
            max={360}
            step={1}
            unit="°"
            onChange={(phi) => setStart({ ...start, phi })}
          />
        </>
      }
      readouts={
        <Readouts
          items={[
            { label: "Arrow x, y, z", value: now.map(fixed).join(", ") },
            { label: <>Purity Tr {symbol("ρ")}²</>, value: purityText(purityOf(now)) },
            {
              label: (
                <>
                  {T1}
                  {t2 !== undefined && <>, {T2}</>} in steps
                </>
              ),
              value: t2 === undefined ? time(t1) : `${time(t1)}, ${time(t2)}`,
            },
          ]}
        />
      }
      action={playback.action}
      step={playback.step}
      time={{
        value: step,
        max: MAX_STEPS,
        text: `${step} step${step === 1 ? "" : "s"}`,
        onChange: playback.seek,
      }}
      speed={playback.speed}
      onReset={() => {
        playback.seek(0);
        setStart(OPENING.start);
        setP(OPENING.p);
      }}
      link={link}
      playing={playback.playing}
      sentence={words.sentence}
      tryThis={words.tryThis}
      units={
        <p>
          One step is one use of the channel, so time is counted in steps. Purity is 1 while the arrow reaches the
          surface of the ball, and 0.5 when it has shrunk to the center, the fully mixed state, where a measurement along
          any axis is 50:50. {timesInWords(channel)}
        </p>
      }
    />
  );
}
