"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Sym } from "@/components/figure/Symbols";
import { SimulatorFrame } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import {
  ORBITALS,
  angularNodeCount,
  energyEv,
  mostProbableRadius,
  orbitalById,
  orbitalSampler,
  radialCdf,
  radialNodeCount,
  radialNodePositions,
  radialQuantile,
  type Orbital,
} from "./hydrogen";
import { OrbitalCloud } from "./OrbitalCloud";
import { OrbitalName, OrbitalPicker } from "./OrbitalPicker";
import { RadialProbabilityPlot, nodeText, radialAxisEnd } from "./RadialProbabilityPlot";

const DOTS = 8000;
const PHONE_DOTS = 3000;
const MIN_DOTS = 1000;
const MAX_DOTS = 20000;
/** Fraction of the probability the frame must contain, and the margin beyond it. */
const FRAME_QUANTILE = 0.995;
const FRAME_MARGIN = 1.1;
/* By n: half the thickness of the lit shell and the step of its radius, in a0. */
const SHELL_HALF = [0.25, 0.5, 1];
const RADIUS_STEP = [0.05, 0.1, 0.25];

const PHONE = "(max-width: 700px)";

function subscribe(listener: () => void) {
  const media = window.matchMedia(PHONE);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

const onPhone = () => window.matchMedia(PHONE).matches;

function percent(share: number) {
  const value = 100 * share;
  if (value < 0.1) return "under 0.1%";
  return `${value.toFixed(value < 10 ? 1 : 0)}%`;
}

/** A radius on the knob's scale, without float noise in the address. */
const atStep = (r: number, step: number) => Number((Math.round(r / step) * step).toFixed(2));

/** Where psi is positive and where it is negative, in words. */
function signsByPlace({ n, l, kind, sub }: Orbital): string {
  const nodes = radialNodePositions(n, l).map(nodeText);
  if (kind === "s") {
    if (n === 1) return "positive everywhere";
    if (n === 2) return `positive inside r = ${nodes[0]} a₀ and negative outside it`;
    return `positive inside r = ${nodes[0]} a₀, negative from there to ${nodes[1]} a₀ and positive beyond`;
  }
  if (l === 1) {
    if (n === 2) return `positive toward +${sub} and negative toward −${sub}`;
    return `positive toward +${sub} inside r = ${nodes[0]} a₀ and negative toward +${sub} outside it, with the reverse toward −${sub}`;
  }
  if (kind === "dz2") return "positive above and below along z and negative in the ring around the middle";
  if (kind === "dx2y2") return "positive along x and negative along y";
  return `positive where ${sub[0]} and ${sub[1]} have the same sign and negative where they differ`;
}

/** What to do with a knob that stands at the peak, where it starts. */
function leaveThePeak({ n, l }: Orbital): ReactNode {
  // The outer node, which is the one nearest the peak.
  const node = radialNodePositions(n, l).at(-1);
  return (
    <>
      Drag <i>r</i> {node === undefined ? "outward" : `to the node at ${nodeText(node)} a₀`} and watch the shell empty.
    </>
  );
}

/** The next thing to do while the whole cloud is showing. */
function suggestion(orbital: Orbital): ReactNode {
  if (orbital.l === 0 || radialNodeCount(orbital.n, orbital.l) > 0) return leaveThePeak(orbital);
  // p_z looks the same however it is turned sideways, and a finger can only turn it that way.
  if (orbital.kind === "pz") return "Choose x, then turn the cloud sideways until the empty plane between its lobes is edge on.";
  if (orbital.l === 1) return "Turn the cloud sideways until the empty plane between the two lobes is edge on.";
  if (orbital.kind === "dz2") return "Choose xy next. The radial plot stays as it is while the cloud changes.";
  return "Turn the cloud until you look along one of its empty planes.";
}

export function HydrogenOrbitalExplorer({ initialOrbitalId = "2pz" }: { initialOrbitalId?: string }) {
  const params = useUrlParams();
  const [orbitalId, setOrbitalId] = useState(() => {
    const id = params.get("hy_orb");
    return ORBITALS.some((o) => o.id === id) ? (id as string) : initialOrbitalId;
  });
  // Null until the reader chooses, so that a phone can start with fewer dots.
  const [dots, setDots] = useState(() => {
    const asked = Number(params.get("hy_pts") ?? NaN);
    // The slider moves in thousands.
    return Number.isFinite(asked) ? Math.min(MAX_DOTS, Math.max(MIN_DOTS, Math.round(asked / 1000) * 1000)) : null;
  });
  // The radius of the lit shell, or null for the whole cloud.
  const [lit, setLit] = useState(() => {
    const asked = Number(params.get("hy_r") ?? NaN);
    return asked >= 0 && asked < 100 ? asked : null;
  });
  const [resets, setResets] = useState(0);
  const phone = useSyncExternalStore(subscribe, onPhone, () => false);
  const link = useSimulatorLink("hydrogen-orbital-explorer", {
    hy_orb: orbitalId,
    hy_pts: dots === null ? null : String(dots),
    hy_r: lit === null ? null : String(lit),
  });

  const orbital = orbitalById(orbitalId);
  const { n, l } = orbital;
  const count = dots ?? (phone ? PHONE_DOTS : DOTS);
  // Kept while the orbital stands, so that the slider only draws the dots it adds.
  const sampler = useMemo(() => orbitalSampler(orbital), [orbital]);
  const sample = useMemo(() => sampler(count), [sampler, count]);
  const extent = useMemo(() => radialQuantile(n, l, FRAME_QUANTILE) * FRAME_MARGIN, [n, l]);
  const peak = useMemo(() => mostProbableRadius(n, l), [n, l]);

  const step = RADIUS_STEP[n - 1];
  const half = SHELL_HALF[n - 1];
  const end = radialAxisEnd(n, l);
  const radius = Math.min(end, lit ?? atStep(peak, step));
  const shell = lit === null ? null : { r: radius, half };
  const inner = Math.max(0, radius - half);
  const outer = radius + half;
  const fraction = radialCdf(n, l, outer) - radialCdf(n, l, inner);
  const share = percent(fraction);
  const inShell = useMemo(() => {
    const at = sample.positions;
    let found = 0;
    for (let i = 0; i < 3 * sample.count; i += 3) {
      if (Math.abs(Math.hypot(at[i], at[i + 1], at[i + 2]) - radius) <= half) found++;
    }
    return found;
  }, [sample, radius, half]);

  const digits = step === 0.1 ? 1 : 2;
  const radiusText = `r = ${radius.toFixed(digits)} a₀`;
  const range = `${inner.toFixed(digits)} and ${outer.toFixed(digits)} a₀`;
  const radialNodes = radialNodeCount(n, l);
  const angularNodes = angularNodeCount(l);
  const nodeRadii = radialNodePositions(n, l);
  const onNode = nodeRadii.some((r) => Math.abs(r - radius) <= half);
  const atPeak = Math.abs(radius - peak) <= step;

  /** A lit shell of one radial distribution means nothing on another, so it moves to the new peak. */
  const select = (id: string) => {
    const next = orbitalById(id);
    if (lit !== null && (next.n !== n || next.l !== l)) {
      setLit(atStep(mostProbableRadius(next.n, next.l), RADIUS_STEP[next.n - 1]));
    }
    setOrbitalId(id);
  };

  const cloudLabel =
    `${count.toLocaleString("en-US")} dots, each one a position of the electron drawn from |ψ|² for the hydrogen ${orbital.spoken} orbital, ` +
    `which has ${radialNodes} radial and ${angularNodes} angular nodes. Discs mark ψ positive and rings negative: ` +
    `${signsByPlace(orbital)}.${shell ? ` Only the shell between ${range} is drawn dark.` : ""}`;
  const plotLabel =
    `Probability per Bohr radius against r for the ${orbital.spoken} orbital, from 0 to ${end} a₀. It is highest at ${peak.toFixed(2)} a₀` +
    (nodeRadii.length
      ? ` and falls to zero at ${nodeRadii.map(nodeText).join(" and ")} a₀. The signs over the humps are those of R, which is positive nearest the nucleus and changes at each node.`
      : ".");

  return (
    <SimulatorFrame
      label="Hydrogen orbitals"
      picture={
        <OrbitalCloud
          orbital={orbital}
          sample={sample}
          extent={extent}
          shell={shell}
          radius={radius}
          maxRadius={end}
          step={step}
          radiusText={radiusText}
          onRadius={setLit}
          label={cloudLabel}
          resetSignal={resets}
        />
      }
      setups={
        <div className="@container">
          <div className="grid items-start gap-x-8 gap-y-3 @min-[520px]:grid-cols-2">
            <OrbitalPicker orbital={orbital} onSelect={select} />
            <RadialProbabilityPlot
              n={n}
              l={l}
              radius={radius}
              shell={shell}
              // A sliver's label would sit on the curve; the sentence has the number.
              share={fraction < 0.02 ? undefined : share}
              step={step}
              radiusText={radiusText}
              onRadius={setLit}
              label={plotLabel}
            />
          </div>
        </div>
      }
      sliders={
        <Slider
          label="Thousands of dots"
          className="[@media(pointer:fine)_and_(height<=900px)]:[&_input]:h-7"
          value={count / 1000}
          min={MIN_DOTS / 1000}
          max={MAX_DOTS / 1000}
          step={1}
          onChange={(thousands) => setDots(thousands * 1000)}
        />
      }
      readouts={
        <Readouts
          items={[
            { label: "Energy", value: `−${Math.abs(energyEv(n)).toPrecision(3)} eV` },
            { label: "Nodes", value: `${radialNodes} radial, ${angularNodes} angular` },
            { label: "Most probable r", value: `${peak.toFixed(2)} a₀` },
          ]}
        />
      }
      action={{
        // Short enough to keep the strip on one row at 320px.
        label: lit === null ? "Show one shell" : "Show all",
        onClick: () => setLit(lit === null ? radius : null),
      }}
      onReset={() => {
        setOrbitalId(initialOrbitalId);
        setDots(null);
        setLit(null);
        setResets((k) => k + 1);
      }}
      link={link}
      sentence={
        shell ? (
          <>
            The shell between {range} holds {share} of the probability, and {inShell.toLocaleString("en-US")} of the{" "}
            {count.toLocaleString("en-US")} dots {inShell === 1 ? "is" : "are"} in it.
          </>
        ) : (
          <>
            Each dot is one position of the electron in the <OrbitalName orbital={orbital} /> orbital, drawn at random
            from |<i>ψ</i>|<sup>2</sup>.
          </>
        )
      }
      tryThis={
        !shell
          ? suggestion(orbital)
          : onNode
            ? "This shell lies across a node, and few dots land there."
            : atPeak
              ? leaveThePeak(orbital)
              : "Move the knob to where the curve is highest and watch the shell fill."
      }
      units={
        <>
          Lengths are in Bohr radii, <i>a</i>
          <sub>0</sub> = 0.0529 nm, and <i>E</i>
          <sub>
            <i>n</i>
          </sub>{" "}
          = −13.6 eV/<i>n</i>
          <sup>2</sup> without the reduced-mass correction. Discs <Sym name="positive" /> mark <i>ψ</i> positive and
          rings <Sym name="negative" /> mark it negative. Which lobe is positive is a convention. The orbitals with <i>m</i> = ±1
          or ±2 mix +<i>m</i> and −<i>m</i>. Dots farther from you are fainter.
        </>
      }
    />
  );
}
