/** One qubit: Bloch sphere, amplitude, three views of one state. Server only. */
import { Arrow, ArrowHead, Ket, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { amplitude, hadamardTurn, threeViewsState } from "./data";
import { Curve, Dot, GateName, Line, Outcome, Picture, Sphere, pathThrough, round, sphereView, type Point } from "./frame";

export function BlochPicture() {
  const view = sphereView(138, 118, 86);
  const turn = hadamardTurn().map(view.project);
  const origin: Point = [view.cx, view.cy];
  const plus = view.project({ x: 1, y: 0, z: 0 });
  const top = view.project({ x: 0, y: 0, z: 1 });
  const bottom = view.project({ x: 0, y: 0, z: -1 });
  const k = Math.SQRT1_2;
  const axisStart = view.project({ x: -1.18 * k, y: 0, z: -1.18 * k });
  const [ax, ay] = view.project({ x: 1.25 * k, y: 0, z: 1.25 * k }).map(round);
  return (
    <Picture label="The Hadamard gate drawn as a half turn on the Bloch sphere, taking the state 0 to the state plus.">
      <Sphere view={view} />
      <Line from={axisStart} to={[ax, ay]} />
      {/* The arc stops short so that its head stays clear of the state arrow's. */}
      <Curve d={pathThrough(turn.slice(0, 68))} />
      <ArrowHead from={turn[65]} tip={turn[71]} />
      <Arrow from={origin} to={plus} />
      <Dot at={origin} />
      <rect x={ax} y={ay - 22} width={26} height={26} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <GateName x={ax + 13} y={ay - 3}>
        H
      </GateName>
      <Label x={ax + 32} y={ay - 4} muted>
        axis
      </Label>
      <Outcome at={top} outcome={0} />
      <Ket x={round(top[0] - 14)} y={round(top[1] - 5)} anchor="end" halo="panel" label="0" />
      <Outcome at={bottom} outcome={1} />
      <Ket x={round(bottom[0] - 14)} y={round(bottom[1] + 14)} anchor="end" halo="panel" label="1" />
      <Ket x={round(plus[0] + 6)} y={round(plus[1] + 18)} halo="panel" label="+" />
    </Picture>
  );
}

export function AmplitudePicture() {
  const [ox, oy, unit] = [108, 124, 90];
  const u = unit * amplitude.re;
  const v = unit * amplitude.im;
  const tip: Point = [ox + u, oy - v];
  const degrees = (amplitude.phase() * 180) / Math.PI;
  const p = amplitude.magnitudeSquared().toFixed(2);
  const arc = (r: number) => [round(ox + r * Math.cos(amplitude.phase())), round(oy - r * Math.sin(amplitude.phase()))];
  return (
    <Picture
      label={`The complex number ${amplitude.re} plus ${amplitude.im} i drawn as an arrow at ${degrees} degrees inside the unit circle. The square built on the arrow has area ${p}, the probability.`}
    >
      <circle cx={ox} cy={oy} r={unit} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {/* The square on the arrow: its area is |z|². */}
      <Curve
        d={`${pathThrough([[ox, oy], tip, [ox + u + v, oy - v + u], [ox + v, oy + u]])}Z`}
        width={STROKE.line}
        fill={COLOR.fill}
      />
      <Line from={[ox + unit * 0.66, oy + unit * 0.75]} to={[204, 212]} />
      <Line from={[ox - unit - 6, oy]} to={[ox + unit + 14, oy]} />
      <Line from={[ox, oy - unit - 8]} to={[ox, oy + unit + 8]} />
      <Curve d={`M${ox + 24} ${oy}A24 24 0 0 0 ${arc(24).join(" ")}`} width={STROKE.line} />
      <Label x={ox + 30} y={oy - 7}>
        {`${degrees}°`}
      </Label>
      <Arrow from={[ox, oy]} to={tip} />
      <Line from={[tip[0] + 3, tip[1] - 4]} to={[172, 46]} />
      <Tex x={176} y={42}>
        {`z = ${amplitude.re} + ${amplitude.im}i`}
      </Tex>
      <Line from={[tip[0] + 18, oy + 22]} to={[204, 172]} />
      <Tex x={208} y={184}>
        {`|z|^2 = ${p}`}
      </Tex>
      <Label x={ox + unit + 18} y={oy + 5.5} muted>
        Re
      </Label>
      <Label x={ox - 8} y={oy - unit - 2} anchor="end" muted>
        Im
      </Label>
      <Label x={208} y={218}>
        radius 1
      </Label>
    </Picture>
  );
}

export function ThreeViewsPicture() {
  const { bloch, alpha, beta } = threeViewsState();
  const view = sphereView(76, 118, 62);
  const origin: Point = [view.cx, view.cy];
  const [ox, oy, unit, base] = [200, 92, 62, 196];
  const tipOf = (z: { re: number; im: number }): Point => [round(ox + unit * z.re), round(oy - unit * z.im)];
  const bars = [
    { x: 200, p: alpha.magnitudeSquared(), color: COLOR.zero, ket: "0" },
    { x: 248, p: beta.magnitudeSquared(), color: COLOR.one, ket: "1" },
  ];
  return (
    <Picture
      label={`One qubit state shown three ways: an arrow on a sphere, two complex amplitudes alpha and beta, and the probabilities ${bars[0].p.toFixed(2)} and ${bars[1].p.toFixed(2)}.`}
    >
      <Sphere view={view} />
      <Arrow from={origin} to={view.project(bloch)} />
      <Dot at={origin} />
      <Outcome at={view.project({ x: 0, y: 0, z: 1 })} outcome={0} r={6} />
      <Outcome at={view.project({ x: 0, y: 0, z: -1 })} outcome={1} r={6} />

      <g opacity={0.5}>
        <Curve d={`M${ox + unit} ${oy}A${unit} ${unit} 0 0 0 ${ox} ${oy - unit}`} width={STROKE.line} />
      </g>
      <Line from={[ox - 10, oy]} to={[ox + unit + 10, oy]} />
      <Line from={[ox, oy + 10]} to={[ox, oy - unit - 8]} />
      <Label x={ox + unit + 14} y={oy + 5.5} muted>
        Re
      </Label>
      <Label x={ox - 6} y={oy - unit + 2} anchor="end" muted>
        Im
      </Label>
      <Arrow from={[ox, oy]} to={tipOf(alpha)} color={COLOR.zero} />
      <Arrow from={[ox, oy]} to={tipOf(beta)} color={COLOR.one} />
      <Tex x={tipOf(alpha)[0] - 6} y={oy + 20} anchor="middle" color={COLOR.zero}>
        {"α"}
      </Tex>
      <Tex x={tipOf(beta)[0] + 8} y={tipOf(beta)[1] - 3} color={COLOR.one} halo="panel">
        {"β"}
      </Tex>

      {bars.map(({ x, p, color, ket }) => (
        <g key={ket}>
          <rect x={x} y={round(base - 64 * p)} width={30} height={round(64 * p)} fill={color} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
          <Label x={x + 15} y={round(base - 64 * p - 7)} anchor="middle">
            {p.toFixed(2)}
          </Label>
          <Ket x={x + 15} y={base + 22} anchor="middle" label={ket} />
        </g>
      ))}
      {/* After the bars, so their outline does not cut the baseline in dark mode. */}
      <Line from={[186, base]} to={[292, base]} />
    </Picture>
  );
}
