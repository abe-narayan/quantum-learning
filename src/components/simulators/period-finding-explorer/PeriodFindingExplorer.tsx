"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { classicalOrder, periodFindingMeasurementDistribution } from "@/lib/quantum/shor";
import { SimulatorFrame } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { ContinuedFraction } from "./ContinuedFraction";
import { PeriodPicture } from "./PeriodPicture";
import {
  N_CHOICES,
  T_RANGE,
  coprimeBases,
  gcd,
  percent,
  powMod,
  readPeriod,
  sampleOutcome,
  spacing,
  successChance,
  whyNoPeriod,
} from "./period";

/* Two whose peak spacing 2^t / r is a whole number, two whose is not. */
const SETUPS = [
  { N: 15, a: 7 },
  { N: 35, a: 8 },
  { N: 21, a: 2 },
  { N: 35, a: 2 },
];

const START = { N: 21, a: 2, t: 6 };

/** `?key=` as a number the controls can show, else `fallback`. */
function offered(raw: string | null, allowed: (value: number) => boolean, fallback: number): number {
  const value = Number(raw ?? NaN);
  return allowed(value) ? value : fallback;
}

const V = ({ children }: { children: ReactNode }) => <i className="font-serif">{children}</i>;

export function PeriodFindingExplorer() {
  const params = useUrlParams();
  const [circuit, setCircuit] = useState(() => {
    const N = offered(params.get("pf_n"), (n) => (N_CHOICES as readonly number[]).includes(n), START.N);
    const bases = coprimeBases(N);
    return {
      N,
      a: offered(params.get("pf_a"), (a) => bases.includes(a), bases[0]),
      t: offered(params.get("pf_t"), (t) => Number.isInteger(t) && t >= T_RANGE[0] && t <= T_RANGE[1], START.t),
    };
  });
  // The outcome the reader measured or dragged to. Null before either.
  const [chosen, setChosen] = useState<number | null>(() => {
    const k = offered(params.get("pf_k"), (v) => Number.isInteger(v) && v >= 0 && v < 2 ** circuit.t, -1);
    return k < 0 ? null : k;
  });
  // Runs of the circuit so far, and whether the outcome on show is the last one.
  const [runs, setRuns] = useState({ count: 0, shown: false });
  const { N, a, t } = circuit;

  const link = useSimulatorLink("period-finding-explorer", {
    pf_n: String(N),
    pf_a: String(a),
    pf_t: String(t),
    pf_k: chosen === null ? null : String(chosen),
  });

  const probabilities = useMemo(() => periodFindingMeasurementDistribution(a, N, t), [a, N, t]);
  const r = useMemo(() => classicalOrder(a, N), [a, N]);
  const oneRun = useMemo(() => successChance(probabilities, a, N, r), [probabilities, a, N, r]);
  const Q = 2 ** t;
  // Until the reader chooses, the outcome nearest the first peak above zero.
  const k = chosen ?? Math.round(Q / r);
  const reading = readPeriod(k, Q, a, N);
  const bases = coprimeBases(N);
  const { found } = reading;
  const { relation, value: gap } = spacing(Q, r);

  /* A new circuit has not been run yet. */
  function change(next: Partial<typeof circuit>) {
    const merged = { ...circuit, ...next };
    if (!coprimeBases(merged.N).includes(merged.a)) merged.a = coprimeBases(merged.N)[0];
    setCircuit(merged);
    setChosen(null);
    setRuns({ count: 0, shown: false });
  }

  function choose(next: number) {
    setChosen(next);
    setRuns((before) => ({ ...before, shown: false }));
  }

  function measure() {
    setChosen(sampleOutcome(probabilities, Math.random()));
    setRuns((before) => ({ count: before.count + 1, shown: true }));
  }

  const miss = whyNoPeriod(k, Q, r);
  const K = (
    <span className="whitespace-nowrap">
      <V>k</V> = {k}
    </span>
  );
  const power = (q: number, value = 1) => (
    <span className="whitespace-nowrap">
      {a}
      {/* The sentence is read out as plain text, where 2 and a raised 6 run into 26. */}
      <span className="sr-only"> to the power </span>
      <sup>{q}</sup> mod {N} = {value}
    </span>
  );

  let verdict: ReactNode;
  if (found === r) {
    // Shor's last step: an even period gives factors unless a^(r/2) is −1 mod N.
    const half = r % 2 ? null : powMod(a, r / 2, N);
    verdict = (
      <>
        The fraction leads to <V>q</V> = {found}, and {power(found)}. That is the period in the upper plot.{" "}
        {half !== null && half !== N - 1 ? (
          <>
            It gives the factors of {N}: {power(r / 2, half)}, and{" "}
            <span className="whitespace-nowrap">
              gcd({half} − 1, {N}) = {gcd(half - 1, N)}
            </span>
            ,{" "}
            <span className="whitespace-nowrap">
              gcd({half} + 1, {N}) = {gcd(half + 1, N)}
            </span>
            .
          </>
        ) : (
          <>
            This base gives no factors by Shor’s algorithm, which would try another <V>a</V>.
          </>
        )}
      </>
    );
  } else if (found !== null) {
    verdict = (
      <>
        The fraction leads to <V>q</V> = {found}, and {power(found)}. That is a multiple of the period, {r}, in the
        upper plot.
      </>
    );
  } else if (miss.kind === "zero") {
    verdict = (
      <>
        The fraction is 0, which says nothing about <V>r</V>.
      </>
    );
  } else if (miss.kind === "shared") {
    const common = gcd(miss.s, r);
    verdict = (
      <>
        This is the outcome nearest {miss.s} × {Q}/{r}. The fraction {miss.s}/{r} cancels to{" "}
        {`${miss.s / common}/${r / common}`}, which loses the denominator {r}, and no denominator in the table passes.
      </>
    );
  } else if (miss.kind === "between") {
    verdict = (
      <>
        This is not the nearest outcome to any multiple of {Q}/{r} below {Q}, and no denominator in the table passes.
      </>
    );
  } else {
    verdict = (
      <>
        With only {Q} outcomes the fraction is too coarse, and no denominator in the table passes.
      </>
    );
  }

  const tryThis =
    runs.count === 0
      ? "Press Measure to run the circuit."
      : found === null
        ? "Measure again."
        : relation === "≈" && t < T_RANGE[1]
        ? "Add counting qubits and watch the chance that one run finds the period."
        : "Measure a few more times and find an outcome that fails.";

  const fraction = <ContinuedFraction k={k} t={t} a={a} N={N} reading={reading} />;

  return (
    <SimulatorFrame
      label="Period finding"
      picture={
        <>
          <div className="px-5 pt-4 pb-2 @min-[560px]:px-7">
            <PeriodPicture a={a} N={N} r={r} t={t} probabilities={probabilities} k={k} onOutcome={choose} />
          </div>
          <div className="hidden @min-[560px]/sim:block">{fraction}</div>
        </>
      }
      phoneBelow={fraction}
      setups={
        <Segmented
          label="Base and number"
          value={`${a},${N}`}
          options={SETUPS.map((setup) => ({
            value: `${setup.a},${setup.N}`,
            label: (
              <span>
                <V>a</V> = {setup.a}, <V>N</V> = {setup.N}
              </span>
            ),
          }))}
          onChange={(next) => {
            const [nextA, nextN] = next.split(",").map(Number);
            change({ a: nextA, N: nextN });
          }}
        />
      }
      sliders={
        <>
          <Slider
            label={
              <>
                Base <V>a</V>
              </>
            }
            value={bases.indexOf(a)}
            min={0}
            max={bases.length - 1}
            step={1}
            format={(i) => String(bases[i])}
            onChange={(i) => change({ a: bases[i] })}
          />
          <Slider
            label={
              <>
                Counting qubits <V>t</V>
              </>
            }
            value={t}
            min={T_RANGE[0]}
            max={T_RANGE[1]}
            step={1}
            onChange={(next) => change({ t: next })}
          />
          <Slider
            label={
              <>
                Outcome <V>k</V>
              </>
            }
            value={k}
            min={0}
            max={Q - 1}
            step={1}
            onChange={choose}
          />
        </>
      }
      readouts={
        <Readouts
          items={[
            { label: "One run finds the period", value: percent(oneRun) },
            {
              label: (
                <>
                  Peak spacing 2<sup>{t}</sup>/<V>r</V>
                </>
              ),
              value: relation === "=" ? gap : `≈ ${gap}`,
            },
          ]}
        />
      }
      action={{ label: "Measure", onClick: measure }}
      onReset={() => {
        setCircuit(START);
        setChosen(null);
        setRuns({ count: 0, shown: false });
      }}
      link={link}
      sentence={
        <>
          {runs.shown ? (
            <>
              Run {runs.count} read {K}.
            </>
          ) : probabilities[k] < 1e-9 ? (
            <>A run never reads {K}, because its chance is zero.</>
          ) : (
            <>Suppose a run reads {K}.</>
          )}{" "}
          {verdict}
        </>
      }
      tryThis={tryThis}
      units={
        <>
          <V>x</V>, <V>k</V> and <V>r</V> are whole numbers with no units. The <V>t</V> counting qubits read <V>k</V>{" "}
          from 0 to 2
          <sup>
            <V>t</V>
          </sup>{" "}
          − 1. The thin upright lines in the lower plot mark the multiples of 2
          <sup>
            <V>t</V>
          </sup>
          /<V>r</V>.
        </>
      }
    />
  );
}
