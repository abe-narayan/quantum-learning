"use client";

import { useId, useState } from "react";
import { usePathname } from "next/navigation";
import { Readouts, Slider } from "@/components/figure/controls";
import { amplitudeText } from "@/components/figure/Dial";
import { blochStateFromAngles, stateToBlochAngles } from "@/lib/quantum/bloch";
import { StateVector } from "@/lib/quantum/state";
import { simulatorPath } from "@/lib/simulatorLinks";
import { SimulatorFrame } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { CircuitHistory } from "./CircuitHistory";
import { Copies } from "./Copies";
import { FIXED_GATES, ROTATION_AXES, rotationGate, type AxisLetter } from "./gateDefinitions";
import { HOME_VIEW, SphereView } from "./SphereView";
import { typeset } from "./typeset";
import { useQubit } from "./useQubit";
import {
  anglesOf,
  beforeMeasurement,
  chanceOfZero,
  measureCopies,
  narrate,
  prepare,
  pressMeasure,
  radians,
  seek,
  signed,
  stateAt,
  turnsAt,
  vectorOf,
} from "./qubit";

const SETUPS = [
  { label: "|0⟩", psi: () => StateVector.zero(1) },
  { label: "|+⟩", psi: () => blochStateFromAngles({ theta: Math.PI / 2, phi: 0 }) },
  { label: "|+i⟩", psi: () => blochStateFromAngles({ theta: Math.PI / 2, phi: Math.PI / 2 }) },
  { label: "Tilted", psi: () => blochStateFromAngles({ theta: Math.PI / 3, phi: Math.PI / 4 }) },
];
/* Lessons tell the reader to start from |0⟩; the simulator's own page opens on a
   state where both angles and both chances have something to show. */
const ZERO = 0;
const TILTED = 3;
/* One of the longest things said under the panel, to hold its room. */
const LONG = narrate({ ...prepare(SETUPS[TILTED].psi()), tally: 50 });

/** `?theta=&phi=` in radians, or null if either is missing or not a number. */
function linkedState(params: { get(key: string): string | null }) {
  const [theta, phi] = ["theta", "phi"].map((key) => {
    const raw = params.get(key);
    return raw === null ? NaN : Number(raw);
  });
  if (!Number.isFinite(theta) || !Number.isFinite(phi)) return null;
  const turn = 2 * Math.PI;
  return blochStateFromAngles({ theta: Math.min(Math.PI, Math.max(0, theta)), phi: ((phi % turn) + turn) % turn });
}

/* Room for this much sphere beside the 100 copies on a wide screen. */
const MAX_RADIUS = 208;

const fixed = (value: number) => (Math.abs(value) < 0.005 ? "0.00" : value.toFixed(2).replace("-", "−"));

export function BlochSphereExplorer() {
  const params = useUrlParams();
  const onPage = usePathname() === simulatorPath("bloch-sphere");
  const q = useQubit(() => {
    const linked = linkedState(params);
    const setup = onPage ? TILTED : ZERO;
    return linked ? prepare(linked) : prepare(SETUPS[setup].psi(), { setup });
  });
  const { qubit } = q;
  const [chosen, setChosen] = useState(TILTED);
  const [view, setView] = useState(HOME_VIEW);
  const [axis, setAxis] = useState<AxisLetter>("y");
  const [turn, setTurn] = useState(90);
  const id = useId();

  const psi = stateAt(qubit, qubit.pos);
  const vector = vectorOf(psi);
  const zero = chanceOfZero(psi);
  const [alpha, beta] = psi.amplitudes;
  const angles = anglesOf(qubit);
  const narration = narrate(qubit);
  const at = Math.ceil(qubit.pos - 1e-9);

  const end = stateToBlochAngles(stateAt(qubit, qubit.target));
  const link = useSimulatorLink("bloch-sphere", { theta: end.theta.toFixed(3), phi: end.phi.toFixed(3) });

  const setAngles = (theta: number, phi: number) =>
    q.set(prepare(blochStateFromAngles({ theta: radians(theta), phi: radians(phi) }), { dials: { theta, phi } }));

  const copies = (className: string) => (
    <Copies
      className={className}
      tally={qubit.tally}
      chanceOfZero={zero}
      onMeasure={() => q.set(measureCopies(qubit))}
    />
  );

  /* Right under the strip on a phone, with Measure between them and the sphere;
     with the other controls from 560px up. */
  const angleSliders = (
    <>
      <Slider
        label={
          <>
            <i className="font-serif text-t2">θ</i>, from |0⟩
          </>
        }
        value={angles.theta}
        min={0}
        max={180}
        step={1}
        unit="°"
        endLabels={["0°", "180°"]}
        onChange={(theta) => setAngles(theta, angles.phi)}
      />
      <div>
        <Slider
          label={
            <>
              <i className="font-serif text-t2">φ</i>, around z
            </>
          }
          value={angles.phi}
          min={0}
          max={360}
          step={1}
          unit="°"
          // Its own end line, which at a pole says why the slider is idle.
          ends={false}
          onChange={(phi) => setAngles(angles.theta, phi)}
        />
        <div className="flex justify-between gap-2 text-t1 leading-tight text-ink-2">
          {angles.pole ? (
            /* At |1⟩ the arrow stays, but β is e^(iφ). At |0⟩ there is no β to turn. */
            zero > 0.5 ? (
              <span>
                At |0⟩ <i className="font-serif leading-none">φ</i> moves nothing.
              </span>
            ) : (
              <span>
                At |1⟩ <i className="font-serif leading-none">φ</i> turns <i className="font-serif leading-none">β</i>, not
                the arrow.
              </span>
            )
          ) : (
            <>
              <span aria-hidden>0°</span>
              <span aria-hidden>360°</span>
            </>
          )}
        </div>
      </div>
    </>
  );

  return (
    <SimulatorFrame
      label="Bloch sphere: one qubit"
      picture={
        <div className="@min-[640px]/sim:flex @min-[640px]/sim:justify-center @min-[640px]/sim:gap-4 @min-[640px]/sim:pr-5">
          {/* The sphere and the copies are one group, centred. */}
          <div className="min-w-0 flex-1 px-3 pt-2 pb-1 @min-[640px]/sim:max-w-130 @min-[640px]/sim:px-0">
            <SphereView
              view={view}
              onView={setView}
              maxRadius={MAX_RADIUS}
              state={vector}
              turns={turnsAt(qubit)}
              before={beforeMeasurement(qubit)}
              angles
              chances
              onChange={q.place}
              onPick={q.place}
            />
            <CircuitHistory qubit={qubit} maxRadius={MAX_RADIUS} onSeek={(position) => q.set(seek(qubit, position))} />
          </div>
          {copies("hidden w-45 flex-none self-start pt-5 @min-[640px]/sim:block")}
        </div>
      }
      phoneBelow={<div className="flex flex-col gap-3.5 border-t border-rule px-5 pt-3.5 pb-4">{angleSliders}</div>}
      setups={
        <div role="group" aria-label="Start state" className="seg grid-cols-4">
          {SETUPS.map((setup, i) => (
            <button
              key={setup.label}
              type="button"
              aria-pressed={qubit.setup === i}
              className={i === TILTED ? "px-0 text-center" : "px-0 text-center font-serif text-t2"}
              onClick={() => {
                setChosen(i);
                q.set(prepare(setup.psi(), { setup: i }));
              }}
            >
              {setup.label}
            </button>
          ))}
        </div>
      }
      sliders={
        <>
          <div className="hidden @min-[560px]/sim:contents">{angleSliders}</div>
          <div className="border-t border-rule pt-3.5 @min-[560px]/sim:@max-[880px]/sim:border-t-0 @min-[560px]/sim:@max-[880px]/sim:pt-0">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span id={id}>Turn about</span>
              <div role="group" aria-labelledby={id} className="seg w-36 grid-cols-3">
                {ROTATION_AXES.map(({ letter }) => (
                  <button
                    key={letter}
                    type="button"
                    aria-pressed={letter === axis}
                    className="px-0 text-center"
                    onClick={() => setAxis(letter)}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
            <Slider
              label="Angle"
              value={turn}
              min={-180}
              max={180}
              step={5}
              unit="°"
              format={signed}
              endLabels={["−180°", "180°"]}
              onChange={setTurn}
            />
            <button
              type="button"
              // The underline clears the subscript.
              className="btn-text [text-underline-offset:0.45em]"
              onClick={() => q.gate(rotationGate(axis, radians(turn)))}
            >
              <span>
                Apply R<sub>{axis}</sub>({signed(turn)}°)
              </span>
            </button>
          </div>
        </>
      }
      readouts={
        <>
          <Readouts
            items={[
              {
                label: (
                  <>
                    <i className="font-serif text-t2">α</i>, amplitude of 0
                  </>
                ),
                value: amplitudeText(alpha),
                outcome: 0,
              },
              {
                label: (
                  <>
                    <i className="font-serif text-t2">β</i>, amplitude of 1
                  </>
                ),
                value: amplitudeText(beta),
                outcome: 1,
              },
              { label: "Arrow x, y, z", value: vector.map(fixed).join(", ") },
            ]}
          />
          {copies("mt-3.5 border-t border-rule pt-3.5 @min-[640px]/sim:hidden")}
        </>
      }
      action={{ label: "Measure", onClick: () => q.set(pressMeasure(qubit, Math.random())) }}
      extra={
        <div
          role="group"
          aria-label="Gates"
          // A row of their own until the strip has room for them beside the slider.
          className="order-first flex basis-full overflow-hidden rounded-[3px] border border-ink @min-[880px]/sim:order-none @min-[880px]/sim:basis-auto"
        >
          {FIXED_GATES.map((gate) => (
            <button
              key={gate.id}
              type="button"
              aria-label={`Apply the ${gate.id} gate`}
              className="h-11 min-w-[min(2.5rem,40px)] flex-1 border-l border-ink font-semibold first:border-l-0 focus-visible:-outline-offset-4 active:bg-ink active:text-panel"
              onClick={() => q.gate(gate)}
            >
              {gate.id}
            </button>
          ))}
        </div>
      }
      step={{ onClick: q.step, disabled: qubit.pos >= qubit.steps.length }}
      time={{
        label: "Circuit step",
        value: at,
        max: Math.max(1, qubit.steps.length),
        disabled: qubit.steps.length === 0,
        text: qubit.steps.length ? `${at} of ${qubit.steps.length}` : "no steps yet",
        onChange: (position) => q.set(seek(qubit, position)),
      }}
      speed={q.speed}
      onReset={() => {
        const setup = onPage ? chosen : ZERO;
        setView(HOME_VIEW);
        q.set(prepare(SETUPS[setup].psi(), { setup }));
      }}
      link={link}
      playing={q.turning}
      sentence={typeset(narration.sentence)}
      tryThis={typeset(narration.tryThis)}
      hold={`${LONG.sentence} ${LONG.tryThis}`}
      units={
        <p>
          Angles are in degrees, with <i>φ</i> measured from the <i>x</i> axis, and amplitudes have no units. A gate can
          give <i>α</i> and <i>β</i> a common phase that
          the arrow doesn&apos;t show. The arc draws each gate as one smooth turn.
        </p>
      }
    />
  );
}
