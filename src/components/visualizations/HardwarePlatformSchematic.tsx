"use client";

import type { ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Arrow, ArrowHead, Ket, Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

export type HardwarePlatformVariant = "superconducting" | "trapped-ion" | "neutral-atom" | "photonic" | "spin-qubit";

/* Every drawing is laid out in a box this size and centered in its canvas. */
const WIDTH = 280;
const HEIGHT = 180;

const ink = { stroke: COLOR.ink, fill: "none" } as const;

/* A junction on the left of a loop, a capacitor on the right. The right-hand
   wire is broken between the two plates, so nothing shorts them. */
function superconducting() {
  return (
    <>
      <path d="M196 62V30H84V126H196V94" {...ink} strokeWidth={STROKE.outline} />
      <path d="M76 70L92 86M92 70L76 86" {...ink} strokeWidth={STROKE.curve} />
      <path d="M176 62H216M176 94H216" {...ink} strokeWidth={STROKE.curve} />
      <Label x={84} y={150} anchor="middle">
        Josephson
      </Label>
      <Label x={84} y={170} anchor="middle">
        junction
      </Label>
      <Label x={196} y={150} anchor="middle">
        capacitor
      </Label>
    </>
  );
}

/* Two RF rails, two DC endcaps, five ions on the trap axis. The rails sit far
   enough out that "shared motion" stays clear of the lower one. */
function trappedIon() {
  return (
    <>
      <ApparatusRect x={34} y={24} width={212} height={12} />
      <ApparatusRect x={34} y={134} width={212} height={12} />
      <ApparatusRect x={10} y={62} width={14} height={46} />
      <ApparatusRect x={256} y={62} width={14} height={46} />
      <line x1={44} y1={85} x2={236} y2={85} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {[76, 108, 140, 172, 204].map((x) => (
        <circle key={x} cx={x} cy={85} r={8} fill={COLOR.ink} />
      ))}
      <Arrow from={[108, 104]} to={[172, 104]} width={STROKE.outline} both />
      <Label x={140} y={121} anchor="middle">
        shared motion
      </Label>
      <Label x={140} y={15} anchor="middle">
        RF electrode
      </Label>
      <Label x={140} y={167} anchor="middle">
        RF electrode
      </Label>
      <Label x={17} y={128} anchor="middle">
        DC
      </Label>
      <Label x={263} y={128} anchor="middle">
        DC
      </Label>
    </>
  );
}

/* A grid of tweezer sites: rings are empty, discs hold an atom. */
function neutralAtom() {
  const loaded = new Set(["0,0", "0,2", "1,1", "1,3", "2,0", "2,4"]);
  return (
    <>
      {Array.from({ length: 3 }, (_, row) =>
        Array.from({ length: 5 }, (_, col) => {
          const on = loaded.has(`${row},${col}`);
          return (
            <circle
              key={`${row},${col}`}
              cx={60 + col * 40}
              cy={28 + row * 40}
              r={on ? 9 : 10}
              fill={on ? COLOR.ink : "none"}
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
            />
          );
        }),
      )}
      <circle cx={52} cy={158} r={6} fill={COLOR.ink} />
      <Label x={64} y={164}>
        atom
      </Label>
      <circle cx={150} cy={158} r={7} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <Label x={163} y={164}>
        empty tweezer
      </Label>
    </>
  );
}

/* One beam, and the plane its electric field swings in, seen head-on. Each
   direction is named at the end of its own arrow: V above, H to the right. */
function photonic() {
  return (
    <>
      <circle cx={14} cy={88} r={5} fill={COLOR.ink} />
      <Arrow from={[14, 88]} to={[112, 88]} />
      <Label x={14} y={112}>
        photon travels
      </Label>
      <circle cx={176} cy={88} r={42} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <Arrow from={[176, 56]} to={[176, 120]} both />
      <Arrow from={[144, 88]} to={[208, 88]} both />
      <Label x={171} y={36} anchor="end">
        V =
      </Label>
      <Ket x={176} y={36} label="1" />
      <Label x={224} y={94}>
        H =
      </Label>
      <Ket x={252} y={94} label="0" />
      <Label x={176} y={158} anchor="middle">
        field, seen head-on
      </Label>
    </>
  );
}

/* A cross-section: gate electrodes on a semiconductor, one electron under the
   middle one. The arrow is its spin. */
function spinQubit() {
  return (
    <>
      <rect x={20} y={64} width={240} height={88} fill={COLOR.fill} />
      <line x1={20} y1={64} x2={260} y2={64} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {[52, 118, 184].map((x) => (
        <ApparatusRect key={x} x={x} y={42} width={44} height={22} />
      ))}
      <Label x={140} y={28} anchor="middle">
        gate electrodes
      </Label>
      <circle cx={140} cy={100} r={14} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <line x1={140} y1={109} x2={140} y2={98} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
      <ArrowHead from={[140, 109]} tip={[140, 89]} />
      <Label x={162} y={105}>
        one electron
      </Label>
      <Label x={140} y={142} anchor="middle">
        semiconductor
      </Label>
    </>
  );
}

const DRAWINGS: Record<HardwarePlatformVariant, () => ReactNode> = {
  superconducting,
  "trapped-ion": trappedIon,
  "neutral-atom": neutralAtom,
  photonic,
  "spin-qubit": spinQubit,
};

function Drawing({ variant, label }: { variant: HardwarePlatformVariant; label: string }) {
  const draw = ({ width }: Frame) => ({
    height: HEIGHT,
    content: <g transform={`translate(${Math.max(0, Math.round((width - WIDTH) / 2))} 0)`}>{DRAWINGS[variant]()}</g>,
  });
  return <FigureCanvas label={label} draw={draw} widths={[300, 340]} />;
}

/** The physical structure of one platform, drawn simply and not to scale. */
export function HardwarePlatformSchematic({
  variant,
  ariaLabel,
  caption,
}: {
  variant: HardwarePlatformVariant;
  ariaLabel: string;
  caption?: string;
}) {
  return (
    <Figure className="not-prose max-w-85" caption={caption}>
      <Drawing variant={variant} label={ariaLabel} />
    </Figure>
  );
}

const PLATFORMS: { variant: HardwarePlatformVariant; name: string; label: string }[] = [
  {
    variant: "superconducting",
    name: "Superconducting",
    label: "A circuit loop with a Josephson junction, drawn as a cross, on one side and a capacitor on the other.",
  },
  {
    variant: "trapped-ion",
    name: "Trapped ions",
    label: "Five ions in a line between two RF electrodes and two DC endcaps, sharing a motion along the line.",
  },
  {
    variant: "neutral-atom",
    name: "Neutral atoms",
    label: "A three by five grid of optical tweezer sites, six of them holding an atom.",
  },
  {
    variant: "photonic",
    name: "Photonic",
    label: "A photon travelling to the right, and head-on its two polarization directions: vertical for 1, horizontal for 0.",
  },
  {
    variant: "spin-qubit",
    name: "Spin qubits",
    label: "A cross-section with three gate electrodes on a semiconductor and one electron under the middle one.",
  },
];

/** The five structures side by side, for the comparison lesson. */
export function PlatformGallery() {
  return (
    <Figure
      className="not-prose"
      caption="One structure per platform. The drawings are not to scale: a transmon circuit is hundreds of micrometers across and a quantum dot tens of nanometers."
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-8 [&>div]:min-w-0 sm:grid-cols-2 lg:grid-cols-3">
        {PLATFORMS.map(({ variant, name, label }) => (
          <div key={variant}>
            <Drawing variant={variant} label={label} />
            <p className="mt-2 text-center font-sans font-semibold">{name}</p>
          </div>
        ))}
      </div>
    </Figure>
  );
}
