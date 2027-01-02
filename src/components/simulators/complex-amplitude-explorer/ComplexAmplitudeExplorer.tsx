"use client";

import { useState, type ReactNode } from "react";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { amplitudeText } from "@/components/figure/Dial";
import { FigureCanvas } from "@/components/figure/FigureCanvas";
import { normalizedTwoLevelAmplitudes } from "@/lib/quantum/amplitude";
import { Complex } from "@/lib/quantum/complex";
import { PICTURE_WIDTHS, SimulatorFrame, usePictureHeight } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { basisWords, chance, oneAmplitudeWords, phaseWords, sumWords } from "./narration";
import { drawOne, drawPhases, drawSum } from "./pictures";

/**
 * How a lesson wants the two amplitudes read. `"double-slit"` adds them for one
 * outcome, so |α+β|² can reach twice |α|²+|β|² and is drawn as a number from
 * 0 to 2, not as a probability. `"basis-change"` measures α|0⟩ + β|1⟩ in
 * the |+⟩, |−⟩ basis, where P(+) = |α+β|²/2. `"global-vs-relative"` opens on
 * the two dials.
 */
export type TwoAmplitudeVariant = "double-slit" | "basis-change" | "global-vs-relative";

type Setup = "one" | "sum" | "phase";

const DEFAULT_Z = { re: 0.5, im: 0.5 };
const DEFAULT_PAIR = { alpha: Math.SQRT1_2, gamma: 0, delta: Math.PI / 3 };

/**
 * A phase kept within half a turn, with room for the link's three decimals. The
 * link writes β as γ + δ through this, so that turning γ cannot push it past
 * 180° and make the next reader take δ for a different angle.
 */
const within = (angle: number) =>
  Math.abs(angle) > Math.PI + 2e-3 ? Math.atan2(Math.sin(angle), Math.cos(angle)) : angle;

/** An amplitude is no longer than 1. */
function capped(re: number, im: number) {
  const length = Math.hypot(re, im);
  return length > 1 ? { re: re / length, im: im / length } : { re, im };
}

/**
 * A part of z for the link: three decimals where they hold all of it, else
 * seven. Three would leave some arrows of length 1 short of the circle.
 */
const linkPart = (v: number) => v.toFixed(Math.abs(1000 * v - Math.round(1000 * v)) < 1e-6 ? 3 : 7);

// The part being set goes where it is put; the other gives way if the arrow
// would leave the circle.
const fit = (other: number, set: number) => Math.sign(other) * Math.min(Math.abs(other), Math.sqrt(1 - set * set));

/** A part of z as its slider prints it, never as "−0.00". */
const part = (value: number) => (Math.abs(value) < 0.005 ? 0 : value).toFixed(2).replace("-", "−");

type Params = { get(key: string): string | null };

/** The listed query keys as numbers, or null if one is missing or not a number. */
function numbers(params: Params, keys: readonly string[]) {
  const values = keys.map((key) => {
    const raw = params.get(key);
    return raw === null ? NaN : Number(raw);
  });
  return values.every(Number.isFinite) ? values : null;
}

function linkedPair(params: Params) {
  const linked = numbers(params, ["amp_mag", "amp_bphase"]);
  if (!linked) return null;
  const [magnitude, beta] = linked;
  // Older links have no amp_aphase: α stayed at 0 then.
  const gamma = within(numbers(params, ["amp_aphase"])?.[0] ?? 0);
  return { alpha: Math.min(1, Math.max(0, magnitude)), gamma, delta: within(beta - gamma) };
}

const italic = (letters: string) => <i className="font-serif text-t2">{letters}</i>;

/** Sets the Greek letters in a line of words as math. */
const greek = (words: string) =>
  words.split(/([α-ω])/).map((run, i) =>
    i % 2 ? (
      <i key={i} className="font-serif">
        {run}
      </i>
    ) : (
      run
    ),
  );

/** An amplitude in a readout, with its i as math. */
function amplitude(z: Complex) {
  const text = amplitudeText(z);
  return text.endsWith("i") ? (
    <>
      {text.slice(0, -1)}
      {italic("i")}
    </>
  ) : (
    text
  );
}

export function ComplexAmplitudeExplorer({ twoAmplitudeVariant }: { twoAmplitudeVariant?: TwoAmplitudeVariant } = {}) {
  const params = useUrlParams();
  const height = usePictureHeight();
  const variant = twoAmplitudeVariant ?? params.get("amp_variant");
  const basis = variant === "basis-change";

  const [setup, setSetup] = useState<Setup>(() => {
    const two = variant === "global-vs-relative" ? "phase" : "sum";
    const mode = params.get("amp_mode");
    if (mode) return mode === "two" ? two : "one";
    return basis || two === "phase" ? two : "one";
  });
  // The parts as last asked for, so that moving one slider back gives the other
  // the value it had to give up.
  const [asked, setAsked] = useState(() => {
    const linked = numbers(params, ["amp_re", "amp_im"]);
    return { ...(linked ? capped(linked[0], linked[1]) : DEFAULT_Z), last: "re" };
  });
  const z =
    asked.last === "re"
      ? { re: asked.re, im: fit(asked.im, asked.re) }
      : { re: fit(asked.re, asked.im), im: asked.im };
  const setZ = (next: { re: number; im: number }) => setAsked({ ...next, last: "re" });
  const [pair, setPair] = useState(() => linkedPair(params) ?? DEFAULT_PAIR);

  const link = useSimulatorLink("complex-amplitude-explorer", {
    amp_variant: setup === "phase" ? "global-vs-relative" : basis ? "basis-change" : null,
    amp_mode: setup === "one" ? "single" : "two",
    amp_re: linkPart(z.re),
    amp_im: linkPart(z.im),
    amp_mag: pair.alpha.toFixed(3),
    amp_aphase: pair.gamma.toFixed(3),
    amp_bphase: within(pair.gamma + pair.delta).toFixed(3),
  });

  const one = new Complex(z.re, z.im);
  const [alpha, beta] = normalizedTwoLevelAmplitudes(pair.alpha, pair.gamma, pair.gamma + pair.delta);
  const setDelta = (delta: number) => setPair((p) => ({ ...p, delta: Math.atan2(Math.sin(delta), Math.cos(delta)) }));
  const setGamma = (gamma: number) => setPair((p) => ({ ...p, gamma }));

  const size = one.magnitude();
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const whole = (angle: number) => Math.round((angle * 180) / Math.PI) + 0;

  const words =
    setup === "one"
      ? oneAmplitudeWords(one)
      : setup === "phase"
        ? phaseWords(alpha, beta, pair.gamma, pair.delta)
        : basis
          ? basisWords(alpha, beta)
          : sumWords(alpha, beta);

  const angleSlider = (label: ReactNode, angle: number, onChange: (radians: number) => void, disabled = false) => (
    <Slider
      label={label}
      value={whole(angle)}
      min={-180}
      max={180}
      step={1}
      unit="°"
      endLabels={["−180°", "180°"]}
      format={(v) => `${v}`.replace("-", "−")}
      disabled={disabled}
      onChange={(v) => onChange(radians(v))}
    />
  );

  return (
    <SimulatorFrame
      label="Complex amplitudes"
      link={link}
      picture={
        <FigureCanvas
          role="group"
          widths={PICTURE_WIDTHS}
          label={
            setup === "one"
              ? `The complex plane with an arrow for the amplitude z = ${amplitudeText(one)} and a bar for its probability, ${chance(one.magnitudeSquared())}.`
              : setup === "phase"
                ? `Two dials, one for the amplitude α = ${amplitudeText(alpha)} and one for β = ${amplitudeText(beta)}, each with a bar for its probability.`
                : `The complex plane with α = ${amplitudeText(alpha)} and β = ${amplitudeText(beta)} added tip to tail, and ${basis ? "bars for the probabilities" : "bars comparing the two ways of adding them"}.`
          }
          draw={(frame) => {
            const tall = height(frame.width);
            if (setup === "one") return drawOne(frame, tall, one, (re, im) => setZ({ re, im }));
            if (setup === "phase") return drawPhases(frame, tall, alpha, beta, pair.gamma, pair.delta, setGamma, setDelta);
            return drawSum(frame, tall, alpha, beta, pair.delta, basis, setDelta);
          }}
        />
      }
      // The three pictures differ in height on a phone.
      setupsOnTop
      setups={
        <Segmented
          label="Setup"
          value={setup}
          options={[
            { value: "one", label: "One" },
            { value: "sum", label: "Two" },
            { value: "phase", label: "Phases" },
          ]}
          onChange={setSetup}
        />
      }
      sliders={
        setup === "one" ? (
          <>
            <Slider
              label={<>Real part {italic("a")}</>}
              value={z.re}
              min={-1}
              max={1}
              step={0.01}
              format={part}
              endLabels={["−1", "1"]}
              onChange={(re) => setAsked({ ...asked, re, last: "re" })}
            />
            <Slider
              label={<>Imaginary part {italic("b")}</>}
              value={z.im}
              min={-1}
              max={1}
              step={0.01}
              format={part}
              endLabels={["−1", "1"]}
              onChange={(im) => setAsked({ ...asked, im, last: "im" })}
            />
            {angleSlider(
              <>Phase {italic("θ")}</>,
              one.phase(),
              (angle) => {
                // Trimmed so that a half turn puts no "-0.000" in the link. It
                // keeps the sign of zero, or the thumb at −180° jumps to 180°.
                const trim = (v: number) => Math.round(v * 1e9) / 1e9;
                setZ({ re: trim(size * Math.cos(angle)), im: trim(size * Math.sin(angle)) });
              },
              size < 0.005,
            )}
          </>
        ) : (
          <>
            <Slider
              label={<>Magnitude |{italic("α")}|</>}
              value={pair.alpha}
              min={0}
              max={1}
              step={0.01}
              format={(v) => v.toFixed(2)}
              endLabels={["0", "1"]}
              onChange={(alpha) => setPair({ ...pair, alpha })}
            />
            {setup === "phase" && angleSlider(<>Global phase {italic("γ")}</>, pair.gamma, setGamma)}
            {angleSlider(<>Relative phase {italic("δ")}</>, pair.delta, setDelta)}
          </>
        )
      }
      readouts={
        <Readouts
          items={
            setup === "one"
              ? [
                  {
                    label: (
                      <>
                        {italic("z")} = {italic("a")} + {italic("bi")}
                      </>
                    ),
                    value: amplitude(one),
                  },
                  { label: <>Magnitude |{italic("z")}|</>, value: size.toFixed(2) },
                ]
              : [
                  { label: italic("α"), value: amplitude(alpha) },
                  { label: italic("β"), value: amplitude(beta) },
                  setup === "phase"
                    ? { label: greek("α*β"), value: amplitude(alpha.conjugate().mul(beta)) }
                    : basis
                      ? { label: greek("⟨+|ψ⟩"), value: amplitude(alpha.add(beta).scale(Math.SQRT1_2)) }
                      : { label: greek("α + β"), value: amplitude(alpha.add(beta)) },
                ]
          }
        />
      }
      onReset={() => (setup === "one" ? setZ(DEFAULT_Z) : setPair(DEFAULT_PAIR))}
      sentence={greek(words.sentence)}
      tryThis={greek(words.tryThis)}
      units={greek(
        setup === "one"
          ? "Amplitudes are pure numbers. The circle marks magnitude 1."
          : setup === "phase"
            ? "δ is the angle from α to β, and α* is the complex conjugate of α. Angles run counterclockwise from the positive real axis. |α|² + |β|² = 1."
            : basis
              ? "δ is the angle from α to β. Amplitudes are pure numbers, with |α|² + |β|² = 1."
              : "δ is the angle from α to β. Amplitudes are pure numbers, with |α|² + |β|² = 1. The bars run from 0 to 2: 1 is what squaring each arrow and then adding gives.",
      )}
    />
  );
}
