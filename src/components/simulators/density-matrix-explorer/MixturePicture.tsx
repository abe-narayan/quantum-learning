"use client";

/**
 * The slice of the Bloch ball with its states and their balance point, and the
 * density matrix beside it (below it on a narrow drawing).
 */
import { useRef } from "react";
import { Handle, holdScroll, pointerIn } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Ket, Label, Leader, Tex, type Point as Pixel } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { eigenvaluesHermitian2x2, purity, vonNeumannEntropy } from "@/lib/quantum/densityMatrix";
import type { Matrix } from "@/lib/quantum/matrix";
import { PICTURE_WIDTHS, usePictureHeight } from "../shared/SimulatorFrame";
import { boxAt, discRadius, ketsOf, LABEL_HEIGHT, layoutFor, overlaps, placeLabels, type Box, type Layout } from "./layout";
import { degreesOf, fixed, nudgeDegrees, readoutText, snapDegrees, weightText, type Point } from "./model";

export type State = {
  at: Point;
  weight: number;
  /** As Tex, such as "ψ_1". None for a state the circle already names. */
  name?: string;
  /** A state of the second recipe: an open disc on a dashed line. */
  second?: boolean;
  onTurn?: (degrees: number) => void;
};

type Props = {
  label: string;
  states: readonly State[];
  /** Pairs of state indices joined by a line, or the outline of a triangle. */
  lines: readonly (readonly [number, number])[];
  mixture: Point;
  /** How the mixture point is dragged. None when it has nowhere to go. */
  balance?: {
    valueText: string;
    /** The line it slides on, as state indices. None: it moves freely. */
    on?: readonly [number, number];
    onMove: (point: Point) => void;
    /** +1 toward the first state of `on`, or a step in the plane. */
    onNudge: (dx: number, dz: number, fine: boolean) => void;
  };
  rho: Matrix;
};

const unit = ([x, y]: Pixel): Pixel => {
  const length = Math.hypot(x, y) || 1;
  return [x / length, y / length];
};

/** A handle's arrowheads reach this far. */
const KNOB = 19;
/** How far the knob of ρ sits from the point on its line, so that it stays apart
    from the two state knobs at every weight. */
const GRIP = 40;

const nameOf = (name: string) => name.replace("_", "");

/* The z and x of the axes, on whichever side has room. */
function axisNames({ cx, cy, R }: Layout, taken: readonly Box[]) {
  const free = (spots: readonly Pixel[]) =>
    spots.find((spot) => !taken.some((other) => overlaps(boxAt(spot, 14, 18), other))) ?? spots[0];
  return {
    z: free([
      [cx - 14, cy - R * 0.62],
      [cx - 14, cy + R * 0.62],
      [cx + 14, cy - R * 0.62],
    ]),
    x: free([
      [cx + R * 0.72, cy - 14],
      [cx - R * 0.72, cy - 14],
    ]),
  };
}

export function MixturePicture({ label, states, lines, mixture, balance, rho }: Props) {
  const pictureHeight = usePictureHeight();
  /* Pointer minus ρ, while ρ or its leader is held. */
  const held = useRef<Pixel | null>(null);
  const release = () => {
    held.current = null;
  };

  function draw({ width }: Frame) {
    const layout = layoutFor(width, pictureHeight(width));
    const { R, cx, cy, matrix, height } = layout;

    const px = ([x, z]: Point): Pixel => [cx + x * R, cy - z * R];
    const plane = ([x, y]: Pixel): Point => [(x - cx) / R, (cy - y) / R];
    const dot = px(mixture);

    /* The side of a line away from the center; for a line through it, the right
       of a steep one and the top of a flat one. */
    const sideOf = (from: Pixel, to: Pixel): Pixel => {
      const [ux, uy] = unit([to[0] - from[0], to[1] - from[1]]);
      let [nx, ny] = [-uy, ux];
      const away = nx * ((from[0] + to[0]) / 2 - cx) + ny * ((from[1] + to[1]) / 2 - cy);
      const flip = Math.abs(away) > 1 ? away < 0 : Math.abs(nx) > 0.3 ? nx < 0 : ny > 0;
      if (flip) [nx, ny] = [-nx, -ny];
      return [nx, ny];
    };

    /* On a line, the knob of ρ hangs beside its point, leaning toward the second
       state so that it is not level with a line that crosses at right angles.
       The lean depends on the line alone, so it holds still during a drag. */
    let grip: Pixel = [0, 0];
    let name: Pixel = [dot[0] + 24, dot[1] + 14];
    let arrows: ("left" | "right" | "up" | "down")[] | undefined;
    if (balance?.on) {
      const [a, b] = balance.on.map((i) => px(states[i].at));
      const side = sideOf(a, b);
      const along = unit([b[0] - a[0], b[1] - a[1]]);
      const [dx, dy] = unit([side[0] + 0.7 * along[0], side[1] + 0.7 * along[1]]);
      grip = [dx * GRIP, dy * GRIP];
      /* Its letter goes by the point, or past the knob when a state hides that. */
      const hidden = states.some(
        (state) => Math.hypot(...px(state.at).map((v, i) => v - dot[i])) < Math.max(discRadius(state.weight), KNOB),
      );
      const out = hidden ? GRIP + 26 : -24;
      name = [dot[0] + dx * out, dot[1] + dy * out];
      arrows = Math.abs(along[0]) >= Math.abs(along[1]) ? ["left", "right"] : ["up", "down"];
    }
    const knob: Pixel = [dot[0] + grip[0], dot[1] + grip[1]];

    const around: Box[] = [boxAt(name, 14, 20), boxAt(knob, 2 * KNOB, 2 * KNOB)];
    const placed = states.map((state) => ({
      at: px(state.at),
      reach: Math.max(discRadius(state.weight), state.onTurn ? KNOB : 0),
      width: state.name ? 72 : 44,
    }));
    const labels = placeLabels(placed, layout, around);
    const axes = axisNames(layout, [
      ...around,
      ...labels.map((at, i) => boxAt(at, placed[i].width, LABEL_HEIGHT)),
      ...placed.map((state) => boxAt(state.at, 2 * state.reach, 2 * state.reach)),
    ]);

    const content = (
      <>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line x1={cx} y1={cy - R} x2={cx} y2={cy + R} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <circle cx={cx} cy={cy} r={3} />
        {ketsOf(layout).map((ket) => (
          <Ket key={ket.label} label={ket.label} x={ket.x} y={ket.y} anchor={ket.anchor} />
        ))}
        <Tex x={axes.z[0]} y={axes.z[1] + 6} anchor="middle" halo="ground">
          z
        </Tex>
        <Tex x={axes.x[0]} y={axes.x[1] + 6} anchor="middle" halo="ground">
          x
        </Tex>

        {lines.map(([i, j]) => {
          const [x1, y1] = placed[i].at;
          const [x2, y2] = placed[j].at;
          return (
            <line
              key={`${i}-${j}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={COLOR.ink}
              strokeWidth={STROKE.curve}
              strokeDasharray={states[i].second ? "10 5" : undefined}
            />
          );
        })}

        {states.map((state, i) => {
          const [x, y] = placed[i].at;
          const disc = { cx: x, cy: y, r: discRadius(state.weight) };
          return (
            <g key={i}>
              {/* Hides the line inside the disc, under a fill that may be faint. */}
              {!state.second && <circle {...disc} fill={COLOR.panel} />}
              <circle {...disc} fill={state.second ? "none" : COLOR.fill2} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
            </g>
          );
        })}

        {states.map((state, i) => (
          <Tex key={i} x={labels[i][0]} y={labels[i][1] + 6} anchor="middle" halo="ground">
            {state.name ? `${state.name}  ${weightText(state.weight)}` : weightText(state.weight)}
          </Tex>
        ))}

        <Tex x={name[0]} y={name[1] + 6} anchor="middle" size={21} halo="ground">
          ρ
        </Tex>
        {balance?.on && (
          <>
            <Leader points={[dot, knob]} />
            <circle cx={dot[0]} cy={dot[1]} r={5} />
            {/* A reader takes hold of the point itself, so it and its leader
                drag as the knob does. The keyboard has the knob. */}
            <g
              ref={holdScroll}
              aria-hidden
              data-hold="rho"
              style={{ cursor: "grab" }}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                const [x, y] = pointerIn(event);
                held.current = [x - dot[0], y - dot[1]];
                event.currentTarget.setPointerCapture(event.pointerId);
                event.preventDefault();
              }}
              onPointerMove={(event) => {
                if (!held.current) return;
                const [x, y] = pointerIn(event);
                balance.onMove(plane([x - held.current[0], y - held.current[1]]));
              }}
              onPointerUp={release}
              onLostPointerCapture={release}
            >
              <path d={`M${dot}L${knob}`} fill="none" stroke="transparent" strokeWidth={44} strokeLinecap="round" />
            </g>
          </>
        )}
        {balance ? (
          <Handle
            x={knob[0]}
            y={knob[1]}
            axis="both"
            label="Mixture point ρ"
            valueText={balance.valueText}
            arrows={arrows}
            onMove={([x, y]) => balance.onMove(plane([x - grip[0], y - grip[1]]))}
            onNudge={(dx, dy, fine) => {
              if (!balance.on) return balance.onNudge(dx, -dy, fine);
              const [ax, az] = states[balance.on[0]].at;
              const [bx, bz] = states[balance.on[1]].at;
              const toward = dx * (ax - bx) - dy * (az - bz);
              balance.onNudge(Math.sign(toward) || dx - dy, 0, fine);
            }}
          />
        ) : (
          <circle cx={dot[0]} cy={dot[1]} r={6} />
        )}

        {states.map((state, i) => {
          const { onTurn } = state;
          if (!onTurn) return null;
          const [x, y] = placed[i].at;
          const degrees = degreesOf(state.at);
          return (
            <Handle
              key={i}
              x={x}
              y={y}
              axis="both"
              label={`State ${nameOf(state.name!)}`}
              valueText={`${Math.round(degrees)} degrees from |0⟩`}
              arrows={Math.abs(state.at[1]) >= Math.abs(state.at[0]) ? ["left", "right"] : ["up", "down"]}
              onMove={(point) => onTurn(snapDegrees(degreesOf(plane(point))))}
              onNudge={(dx, dy, fine) => onTurn(nudgeDegrees(degrees, dx, dy, fine))}
            />
          );
        })}

        <MatrixDrawing x={matrix[0]} y={matrix[1]} rho={rho} />
      </>
    );

    return { height, content };
  }

  return <FigureCanvas label={label} role="group" widths={PICTURE_WIDTHS} draw={draw} />;
}

export function readoutsOf(rho: Matrix) {
  return [
    { label: "Eigenvalues", value: eigenvaluesHermitian2x2(rho).map(readoutText).join(", ") },
    {
      label: (
        <>
          Purity, Tr(<i className="font-serif">ρ</i>
          <sup>2</sup>)
        </>
      ),
      value: readoutText(purity(rho)),
    },
    { label: "Entropy", value: `${readoutText(vonNeumannEntropy(rho))} bits` },
  ];
}

/* "ρ =" and the 2 by 2 matrix, centred on (x, y). */
function MatrixDrawing({ x, y, rho }: { x: number; y: number; rho: Matrix }) {
  const left = x - 112;
  const columns = [left + 92, left + 176];
  const rows = [y - 18, y + 22];
  const paren = (edge: number, bulge: number) => `M${edge} ${y - 40}q${bulge} 40 0 80`;

  return (
    <g style={{ fontVariantNumeric: "tabular-nums" }}>
      <Tex x={left} y={y + 8} size={26}>
        ρ =
      </Tex>
      <path d={paren(left + 52, -16)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <path d={paren(left + 216, 16)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      {rows.map((rowY, i) =>
        columns.map((columnX, j) => (
          <Tex
            key={`${i}${j}`}
            x={columnX}
            y={rowY + 6}
            anchor="middle"
            size={21}
            color={i === j ? (i === 0 ? COLOR.zero : COLOR.one) : undefined}
          >
            {fixed(rho.get(i, j).re)}
          </Tex>
        )),
      )}
      <Label x={left + 134} y={y + 68} anchor="middle" muted>
        Diagonal: populations
      </Label>
      <Label x={left + 134} y={y + 90} anchor="middle" muted>
        Off-diagonal: coherences
      </Label>
    </g>
  );
}
