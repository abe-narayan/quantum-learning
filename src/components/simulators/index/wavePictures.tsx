/** Waves, atoms and pulses: barrier scattering, the 3p slice, Rabi. Server only. */
import { ApparatusRect, Label, Leader, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { BARRIER, orbitalSlice, rabiCurve, scatteredPacket } from "./data";
import { Curve, Line, Picture, XTick, YTick, pathThrough, round } from "./frame";

export function WavePicture() {
  const { x, density, energy, back, through } = scatteredPacket();
  const [half, base] = [30, 194];
  const X = (v: number) => 154 + (v / half) * 142;
  const E = (v: number) => round(base - v * 46);
  const shown = x.flatMap((v, i) => (Math.abs(v) <= half && i % 3 === 0 ? [[v, density[i]] as const] : []));
  const peak = Math.max(...shown.map(([, p]) => p));
  // The probability has its own scale. The peak stays under the energy line, so
  // the packet cannot be read as rising above its own energy.
  const curve = pathThrough(shown.map(([v, p]) => [X(v), base - (p / peak) * 85]));
  const percent = (share: number) => `${(100 * share).toFixed(1)}%`;
  const wall = { left: round(X(-BARRIER.halfWidth)), right: round(X(BARRIER.halfWidth)) };
  return (
    <Picture
      label={`A wave packet after meeting a wall higher than its average energy. ${percent(back)} of the probability is reflected and ${percent(through)} has passed through.`}
    >
      <ApparatusRect x={wall.left} y={E(BARRIER.height)} width={round(wall.right - wall.left)} height={base - E(BARRIER.height)} />
      <Curve d={`${curve}L${round(X(half))} ${base}L${round(X(-half))} ${base}Z`} fill={COLOR.fill} />
      <Line from={[12, base]} to={[296, base]} />
      <Line from={[12, E(energy)]} to={[296, E(energy)]} dashed />
      <Label x={296} y={E(energy) - 28} anchor="end" halo="panel">
        average
      </Label>
      <Label x={296} y={E(energy) - 8} anchor="end" halo="panel">
        {`energy ${energy.toFixed(2)}`}
      </Label>
      <Label x={wall.right + 6} y={E(BARRIER.height) + 5} halo="panel">
        {`wall ${BARRIER.height.toFixed(2)}`}
      </Label>
      <Label x={round(X(-14))} y={E(energy) - 12} anchor="middle" halo="panel">
        {`${percent(back)} back`}
      </Label>
      <Label x={round(X(15))} y={base - 22} anchor="middle" halo="panel">
        {`${percent(through)} through`}
      </Label>
      <Label x={154} y={base + 24} anchor="middle" muted>
        position
      </Label>
    </Picture>
  );
}

/**
 * Dots as zero-length strokes with round caps, in tenths of a pixel: about nine
 * characters each, where a <circle> each would double the size of the page.
 */
function dotPath(points: readonly (readonly [number, number])[]) {
  let [lastX, lastY] = [0, 0];
  return points
    .map(([px, py]) => {
      const x = Math.round(px * 10);
      const y = Math.round(py * 10);
      const step = `m${x - lastX} ${y - lastY}h0`.replace(" -", "-");
      [lastX, lastY] = [x, y];
      return step;
    })
    .join("");
}

/** A printed + or −, 12 long, with a halo of the same shape over the dots. */
function Sign({ x, y, positive }: { x: number; y: number; positive: boolean }) {
  const d = `M${x - 6} ${y}h12${positive ? `M${x} ${y - 6}v12` : ""}`;
  return (
    <>
      <path d={d} stroke={COLOR.panel} strokeWidth={7.5} strokeLinecap="square" />
      <path d={d} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
    </>
  );
}

export function OrbitalPicture() {
  const { dots, node, psi } = orbitalSlice(900);
  const [cx, cy, scale] = [154, 118, 4.9];
  const cloud = (positive: boolean) =>
    dotPath(dots.filter((d) => d.positive === positive).map((d) => [cx + d.x * scale, cy - d.z * scale]));
  // One sign per lobe, at this height above the nucleus in Bohr radii. The
  // outer signs sit beside their lobes; the inner lobes are walled in by the
  // outer ones, so their signs need a leader.
  const lobes = [12.4, 3.3, -3.3, -12.4].map((z) => ({
    y: Math.round(cy - z * scale),
    positive: psi(0, z) > 0,
    inner: Math.abs(z) < node,
  }));
  const bar = 296 - 10 * scale;
  const signs = lobes.map((lobe) => (lobe.positive ? "positive" : "negative")).join(", ");
  const edge = round(cx - node * scale);
  return (
    <Picture
      label={`A flat slice through the hydrogen 3p orbital as ${dots.length} dots: discs where the wavefunction is positive, rings where it is negative. From top to bottom the lobes are ${signs}. A circle marks the radial node.`}
    >
      {/* Plus is a disc and minus a ring: ink under a smaller ground-colored dot. */}
      <g transform="scale(0.1)" strokeLinecap="round" fill="none">
        <path d={cloud(true)} stroke={COLOR.ink} strokeWidth={33} />
        <defs>
          <path id="simulator-orbital-minus" d={cloud(false)} />
        </defs>
        <use href="#simulator-orbital-minus" stroke={COLOR.ink} strokeWidth={40.5} />
        <use href="#simulator-orbital-minus" stroke={COLOR.panel} strokeWidth={15.5} />
      </g>
      <circle cx={cx} cy={cy} r={round(node * scale)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.5} />
      <circle cx={cx} cy={cy} r={2.5} fill={COLOR.ink} stroke={COLOR.panel} strokeWidth={STROKE.outline} />
      <Leader
        points={[
          [76, cy],
          [edge, cy],
        ]}
      />
      <Label x={72} y={cy + 5.5} anchor="end" halo="panel">
        node
      </Label>
      {lobes.map(({ y, positive, inner }, i) => (
        <g key={i}>
          {inner && (
            <Leader
              points={[
                [cx + 16, y],
                [210, y],
              ]}
            />
          )}
          <Sign x={inner ? 221 : 250} y={y} positive={positive} />
        </g>
      ))}
      <Tex x={12} y={24} halo="panel">
        {"3p"}
      </Tex>
      {/* 10 Bohr radii. */}
      <Line from={[bar, 219]} to={[296, 219]} />
      <Line from={[bar, 214]} to={[bar, 224]} />
      <Line from={[296, 214]} to={[296, 224]} />
      <Label x={296} y={209} anchor="end" halo="panel">
        0.53 nm
      </Label>
    </Picture>
  );
}

export function RabiPicture() {
  const [x0, x1, base] = [44, 296, 190];
  const X = (t: number) => x0 + (t / Math.PI) * (x1 - x0);
  const Y = (p: number) => base - p * 140;
  const curve = (detuning: number) => pathThrough(rabiCurve(detuning).map(([t, p]) => [X(t), Y(p)]));
  const top = X(Math.PI / 2);
  return (
    <Picture label="Probability of finding the qubit in state 1 against pulse length. On resonance it reaches 1. Detuned by twice the drive strength it never passes one half.">
      <path d={`${curve(0)}L${x1} ${base}L${x0} ${base}Z`} fill={COLOR.fill} />
      <Line from={[x0, Y(0.5)]} to={[x1, Y(0.5)]} dashed />
      <Line from={[x0, 36]} to={[x0, base]} />
      <Line from={[x0, base]} to={[x1, base]} />
      <Curve d={curve(0)} />
      <Curve d={curve(2)} />
      {[0, 0.5, 1].map((p) => (
        <YTick key={p} x={x0} y={Y(p)} label={String(p)} />
      ))}
      <XTick x={x0} y={base} label="0" />
      <Leader
        points={[
          [round(top + 27), Y(1) - 3],
          [round(top + 4), Y(1) - 1],
        ]}
      />
      <Label x={round(top + 30)} y={Y(1) + 2} halo="panel">
        on resonance
      </Label>
      {/* Under the detuned curve's first peak, at t = π/(2√2). */}
      <Label x={round(X(Math.PI / (2 * Math.SQRT2)))} y={Y(0.5) + 36} anchor="middle">
        detuned
      </Label>
      <Label x={12} y={24}>
        chance of 1
      </Label>
      <Label x={x1} y={base + 24} anchor="end" muted>
        pulse length
      </Label>
    </Picture>
  );
}
