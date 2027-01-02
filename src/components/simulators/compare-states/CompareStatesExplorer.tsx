"use client";

import { useState } from "react";
import { Bloch } from "@/components/figure/Bloch";
import { fromAngles } from "@/components/figure/blochGeometry";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { typeset } from "../bloch-sphere/typeset";
import { SimulatorFrame } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { Amplitudes } from "./Amplitudes";
import {
  afterChange,
  amplitudes,
  chanceOfZero,
  narrate,
  pointAt,
  setChanceOfZero,
  turnAlpha,
  turnBeta,
  wrap,
  type Arrow,
  type State,
  type Turned,
} from "./model";

const SETUPS = [
  { label: "|0⟩", state: { theta: 0, phi: 0, gamma: 0 } },
  { label: "|+⟩", state: { theta: Math.PI / 2, phi: 0, gamma: 0 } },
  { label: "|−⟩", state: { theta: Math.PI / 2, phi: Math.PI, gamma: 0 } },
  { label: "Tilted", state: { theta: Math.PI / 3, phi: Math.PI / 4, gamma: 0 } },
];
/* At |0⟩ all three views are degenerate, so the simulator opens tilted. */
const OPENING = SETUPS[3].state;

/** `?cs_theta=&cs_phi=` in radians, with `cs_gamma` when α has turned. Null if malformed. */
function linkedState(params: { get(key: string): string | null }): State | null {
  const [theta, phi, gamma] = ["cs_theta", "cs_phi", "cs_gamma"].map((key) => {
    const raw = params.get(key);
    return raw === null ? NaN : Number(raw);
  });
  if (!Number.isFinite(theta) || !Number.isFinite(phi)) return null;
  return {
    theta: Math.min(Math.PI, Math.max(0, theta)),
    phi: wrap(phi),
    gamma: Number.isFinite(gamma) ? wrap(gamma) : 0,
  };
}

const degrees = (radians: number) => Math.round((radians * 180) / Math.PI);
const radians = (deg: number) => (deg * Math.PI) / 180;
const fixed = (value: number) => (Math.abs(value) < 0.005 ? "0.00" : value.toFixed(2).replace("-", "−"));

/* What is said at |1⟩ is the longest thing said, so its room is held. */
const LONG = narrate({ theta: Math.PI, phi: 0, gamma: 0 }, null);

/** One qubit drawn three ways, each of which can be dragged to move the others. */
export function CompareStatesExplorer() {
  const params = useUrlParams();
  const [{ state, turns }, set] = useState<{ state: State; turns: Turned }>(() => ({
    state: linkedState(params) ?? OPENING,
    turns: null,
  }));
  const link = useSimulatorLink("compare-states-explorer", {
    cs_theta: state.theta.toFixed(3),
    cs_phi: state.phi.toFixed(3),
    cs_gamma: state.gamma < 5e-4 ? null : state.gamma.toFixed(3),
  });

  const change = (next: State, arrow: Arrow = "β") =>
    set({ state: next, turns: afterChange(turns, state, next, arrow) });

  const { alpha, beta } = amplitudes(state);
  const vector = fromAngles(state.theta, state.phi);
  // A link keeps three decimals, so a copied setup is still that setup.
  const setup = SETUPS.findIndex(({ state: s }) =>
    (["theta", "phi", "gamma"] as const).every((k) => Math.abs(s[k] - state[k]) < 1e-3),
  );
  const { sentence, tryThis } = narrate(state, turns);

  return (
    <SimulatorFrame
      label="Three views of one qubit"
      picture={
        <div className="grid min-h-[clamp(260px,85cqi,530px)] content-center items-center @min-[640px]:grid-cols-2">
          {/* Little padding: at 460px the sphere takes its full-size geometry. */}
          {/* On a phone both drawings are kept small, so that the bars show on the first screen. */}
          <div className="min-w-0 px-1 pt-3 @max-[640px]:pt-1 @max-[460px]:mx-auto @max-[460px]:w-full @max-[460px]:max-w-[310px]">
            <Bloch
              state={vector}
              angles
              latitude
              maxRadius={165}
              poleHeading={state.phi}
              onPoleHeading={(phi) => change({ ...state, phi })}
              onChange={(v) => change(pointAt(state, v))}
            />
          </div>
          {/* In one column this stays under the width at which Amplitudes draws full size. */}
          <div className="min-w-0 py-3 @max-[640px]:mx-auto @max-[640px]:w-full @max-[640px]:max-w-[310px] @max-[640px]:pt-0 @max-[640px]:pb-2">
            <Amplitudes
              alpha={alpha}
              beta={beta}
              chanceOfZero={chanceOfZero(state)}
              onTurn={(of, angle) => change((of === "α" ? turnAlpha : turnBeta)(state, angle), of)}
              onChanceOfZero={(p) => change(setChanceOfZero(state, p))}
            />
          </div>
        </div>
      }
      setups={
        <Segmented
          label="Start state"
          className="grid-cols-4 [&>button]:px-1.5"
          value={String(setup)}
          options={SETUPS.map(({ label }, i) => ({
            value: String(i),
            label: <span className={label.startsWith("|") ? "font-serif text-t2" : undefined}>{label}</span>,
          }))}
          onChange={(i) => set({ state: SETUPS[Number(i)].state, turns: null })}
        />
      }
      sliders={
        <>
          <Slider
            label={
              <>
                <i className="font-serif text-t2">θ</i>, from |0⟩
              </>
            }
            value={degrees(state.theta)}
            min={0}
            max={180}
            step={1}
            unit="°"
            onChange={(theta) => change({ ...state, theta: radians(theta) })}
          />
          <Slider
            label={
              <>
                <i className="font-serif text-t2">φ</i>, around z
              </>
            }
            value={degrees(state.phi)}
            min={0}
            max={360}
            step={1}
            unit="°"
            onChange={(phi) => change({ ...state, phi: radians(phi) })}
          />
        </>
      }
      readouts={<Readouts items={[{ label: "Arrow x, y, z", value: vector.map(fixed).join(", ") }]} />}
      onReset={() => set({ state: OPENING, turns: null })}
      link={link}
      sentence={typeset(sentence)}
      tryThis={typeset(tryThis)}
      hold={`${LONG.sentence} ${LONG.tryThis}`}
      units={
        <p>
          Angles are in degrees. Amplitudes and probabilities have no units, and the rim of each dial is length 1.
        </p>
      }
    />
  );
}
