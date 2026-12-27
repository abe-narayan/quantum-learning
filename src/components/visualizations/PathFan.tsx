"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { discretizedTwoSlicePropagator, euclideanFreePropagator } from "@/lib/quantum/pathIntegral";

/* The worked example's endpoints, with m = hbar = 1. */
const XI = -1;
const XF = 3;
const TAU = 2;
const HEIGHT = 320;
const MIDPOINTS = Array.from({ length: 13 }, (_, i) => -2 + i / 2);

const through = (x1: number) => euclideanFreePropagator(XF, x1, TAU / 2) * euclideanFreePropagator(x1, XI, TAU / 2);
/** A two-segment path's weight next to the straight path's. */
const weight = (x1: number) => through(x1) / through((XI + XF) / 2);

/** Every two-segment path, each drawn with the opacity of its weight. */
function drawFan({ width }: Frame) {
  const plot = plotFrame({
    width,
    height: HEIGHT,
    x: { name: "imaginary time τ", domain: [0, TAU], ticks: [0, 1, 2] },
    y: { name: "position x", domain: [-2.2, 4.2], ticks: [-1, 1, 3] },
    right: 30,
  });
  const at = (tau: number, x: number): Point => [plot.x(tau), plot.y(x)];
  const half = TAU / 2;
  return {
    height: HEIGHT,
    content: (
      <>
        <Axes plot={plot} zero={false} />
        <line
          x1={plot.x(half)}
          x2={plot.x(half)}
          y1={plot.top}
          y2={plot.bottom}
          stroke={COLOR.ink2}
          strokeWidth={STROKE.line}
          strokeDasharray={LEVEL_DASH}
        />
        {MIDPOINTS.map((x1) => (
          <polyline
            key={x1}
            points={[at(0, XI), at(half, x1), at(TAU, XF)].join(" ")}
            fill="none"
            stroke={COLOR.ink}
            strokeWidth={STROKE.curve}
            strokeOpacity={weight(x1)}
          />
        ))}
        <circle cx={plot.x(0)} cy={plot.y(XI)} r={4} />
        <circle cx={plot.x(TAU)} cy={plot.y(XF)} r={4} />
        {[1, 2, 3].map((x1) => (
          <g key={x1}>
            <circle cx={plot.x(half)} cy={plot.y(x1)} r={3} />
            <Label x={plot.x(half) + 6} y={plot.y(x1) - 5} halo="ground">
              {x1 === 1 ? "1" : weight(x1).toPrecision(2)}
            </Label>
          </g>
        ))}
        <Tex x={plot.x(0) + 8} y={plot.y(XI) + 24} halo="ground">
          x_i
        </Tex>
        <Tex x={plot.x(TAU) - 4} y={plot.y(XF) - 12} anchor="end" halo="ground">
          x_f
        </Tex>
      </>
    ),
  };
}

const FAN_LABEL =
  "Two-segment paths from x = −1 to x = 3 in imaginary time 2, one for each halfway position from −2 to 4. The straight path through x = 1 is drawn strongest; paths bent further from it are fainter, and the outermost are invisible.";

export function PathFan() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          One path for each halfway position <i>x</i>
          <sub>1</sub> from −2 to 4 in steps of 0.5. The more weight a path has, the stronger its line, and the numbers
          are weights relative to the straight path. The faintest paths cannot be seen, and the integral runs over every
          other{" "}
          <i>x</i>
          <sub>1</sub> too.
        </>
      }
    >
      <div className="mx-auto max-w-150">
        <FigureCanvas label={FAN_LABEL} widths={[300, 600]} draw={drawFan} />
      </div>
    </Figure>
  );
}

/* The exact kernel from x = -1, at three imaginary times: the operator picture. */
function drawKernel({ width }: Frame) {
  const plot = plotFrame({
    width,
    height: HEIGHT,
    x: { name: "position x", domain: [-4, 4.5], ticks: [-3, -1, 1, 3] },
    y: { name: "K(x, −1; τ)", domain: [0, 0.62], ticks: [0, 0.2, 0.4, 0.6] },
  });
  const curve = (tau: number) =>
    Array.from({ length: 171 }, (_, i) => {
      const x = -4 + (i * 8.5) / 170;
      return `${i ? "L" : "M"}${plot.x(x).toFixed(2)} ${plot.y(euclideanFreePropagator(x, XI, tau)).toFixed(2)}`;
    }).join("");
  const read = euclideanFreePropagator(XF, XI, TAU);
  return {
    height: HEIGHT,
    content: (
      <>
        <Axes plot={plot} />
        {[0.5, 1, 2].map((tau) => (
          <path key={tau} d={curve(tau)} fill="none" stroke={COLOR.ink} strokeWidth={tau === TAU ? STROKE.curve : STROKE.line} />
        ))}
        {/* Named on the left flanks, where the three curves lie apart. */}
        {(
          [
            [0.5, -1.45, 0.52],
            [1, -1.9, 0.32],
            [2, -2.7, 0.17],
          ] as const
        ).map(([tau, x, y]) => (
          <Tex key={tau} x={plot.x(x)} y={plot.y(y)} anchor="end" halo="ground">
            {`τ = ${tau}`}
          </Tex>
        ))}
        <circle cx={plot.x(XF)} cy={plot.y(read)} r={4.5} />
        <line x1={plot.x(XF)} x2={plot.x(XF)} y1={plot.y(read) - 6} y2={plot.y(0.13)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <Label x={plot.x(XF)} y={plot.y(0.13) - 8} anchor="middle">
          {read.toPrecision(4)}
        </Label>
      </>
    ),
  };
}

/** The two routes to one number: a state stepped forward, and a sum over paths. */
export function TwoRoutes() {
  const summed = discretizedTwoSlicePropagator(XF, XI, TAU, { xRange: 30, steps: 8000 });
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          Free particle with <i>m</i> = ħ = 1, in imaginary time. In the operator picture a wavefunction that starts
          concentrated at <span className="whitespace-nowrap"><i>x</i> = −1</span> spreads under the Hamiltonian, and
          its value at <span className="whitespace-nowrap"><i>x</i> = 3</span> when{" "}
          <span className="whitespace-nowrap">τ = 2</span> is read off. The path picture is drawn for one halfway time,
          with the heavier paths drawn more strongly. The fan shows only 13 of the halfway positions, while the integral
          takes them all.
        </>
      }
    >
      <div className="@container">
        <div className="grid gap-x-8 gap-y-6 @min-[40rem]:grid-cols-2">
          <div>
            <p className="text-center font-sans font-semibold">One state, carried forward</p>
            <FigureCanvas
              label={`The Euclidean propagator from x = −1 at imaginary times 0.5, 1 and 2, spreading and flattening. At x = 3 and time 2 it equals ${euclideanFreePropagator(XF, XI, TAU).toPrecision(4)}.`}
              widths={[300, 460]}
              draw={drawKernel}
            />
          </div>
          <div>
            <p className="text-center font-sans font-semibold">All paths, added up</p>
            <FigureCanvas label={FAN_LABEL} widths={[300, 460]} draw={drawFan} />
            <p className="text-center font-sans">
              Sum over every halfway position: <span className="tabular-nums">{summed.toPrecision(4)}</span>
            </p>
          </div>
        </div>
      </div>
    </Figure>
  );
}
