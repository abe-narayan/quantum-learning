/** Noise and errors: a mixed state, purity under noise, the bit-flip code. Server only. */
import { Arrow, Ket, Label, Leader } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { middleFlipSyndrome, mixedPoint, purityUnderNoise } from "./data";
import { Curve, Dot, Line, Outcome, Picture, XTick, YTick, pathThrough, round, type Point } from "./frame";

export function MixedPicture() {
  const [cx, cy, R] = [134, 120, 90];
  const { x, z } = mixedPoint();
  const at: Point = [round(cx + R * x), round(cy - R * z)];
  return (
    <Picture label="A cross-section of the Bloch sphere. Pure states lie on the circle. An equal mixture of the states 0 and plus lies inside it, halfway along the line joining them.">
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <Line from={[cx - R, cy]} to={[cx + R, cy]} faint />
      <Line from={[cx, cy - R]} to={[cx, cy + R]} faint />
      <Line from={[cx, cy - R]} to={[cx + R, cy]} />
      <Arrow from={[cx, cy]} to={at} />
      <Dot at={at} r={6} />
      <Dot at={[cx, cy]} />
      <Outcome at={[cx, cy - R]} outcome={0} />
      <Ket x={cx - 14} y={cy - R - 2} anchor="end" halo="panel" label="0" />
      <Outcome at={[cx, cy + R]} outcome={1} />
      <Ket x={cx - 14} y={cy + R + 10} anchor="end" halo="panel" label="1" />
      <circle cx={cx + R} cy={cy} r={5} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <Ket x={cx + R + 10} y={cy + 6} label="+" />
      <Line from={[at[0] + 6, at[1] - 4]} to={[222, 48]} />
      <Label x={226} y={30} halo="panel">
        half |0⟩,
      </Label>
      <Label x={226} y={50} halo="panel">
        half |+⟩
      </Label>
      <Label x={cx - 8} y={cy + 24} anchor="end" halo="panel">
        fully mixed
      </Label>
    </Picture>
  );
}

export function DecayPicture() {
  const [x0, x1, base] = [52, 284, 178];
  const X = (step: number) => round(x0 + (step / 40) * (x1 - x0));
  // Purity runs from 0.5, fully mixed, to 1, pure.
  const Y = (p: number) => round(170 - (p - 0.5) * 256);
  const curve = (values: number[]) => pathThrough(values.map((p, n) => [X(n), Y(p)]));
  const energy = purityUnderNoise("energy");
  return (
    <Picture
      label={`Purity of a qubit that starts in the plus state, against the number of noise steps. Phase scrambling takes it down to one half. Energy loss dips to ${Math.min(...energy).toFixed(3)} and then climbs back toward 1 as the qubit settles into its ground state.`}
    >
      <Line from={[x0, Y(0.5)]} to={[x1, Y(0.5)]} dashed />
      <Line from={[x0, 36]} to={[x0, base]} />
      <Line from={[x0, base]} to={[x1, base]} />
      <Curve d={curve(energy)} />
      <Curve d={curve(purityUnderNoise("phase"))} />
      {[0.5, 0.75, 1].map((p) => (
        <YTick key={p} x={x0} y={Y(p)} label={String(p)} />
      ))}
      {[0, 20, 40].map((n) => (
        <XTick key={n} x={X(n)} y={base} label={String(n)} />
      ))}
      {/* Both curves hold only for this start: |0⟩ would not move under phase noise. */}
      <Leader
        points={[
          [92, 25],
          [X(0) + 4, Y(1) - 2],
        ]}
      />
      <Label x={96} y={29}>
        start |+⟩
      </Label>
      <Label x={X(40)} y={Y(1) + 24} anchor="end" halo="panel">
        energy loss
      </Label>
      <Label x={X(7)} y={Y(0.66)} halo="panel">
        phase scrambling
      </Label>
      <Label x={X(40)} y={Y(0.5) - 8} anchor="end" muted halo="panel">
        fully mixed
      </Label>
      <Label x={12} y={24}>
        purity
      </Label>
      <Label x={x1} y={base + 42} anchor="end" muted>
        noise steps
      </Label>
    </Picture>
  );
}

export function CodePicture() {
  const data: Point[] = [
    [50, 90],
    [154, 90],
    [258, 90],
  ];
  const checks: Point[] = [
    [102, 164],
    [206, 164],
  ];
  const flipped = 1;
  const syndrome = middleFlipSyndrome();
  return (
    <Picture label="Three data qubits, numbered 0, 1 and 2, and two parity checks. A bit flip on qubit 1, the middle one, makes both checks read 1, which names the qubit without measuring the data.">
      {checks.map(([cx, cy], i) => {
        const [[ax, ay], [bx]] = [data[i], data[i + 1]];
        // Level lines mark a Z check, over the triangle it shares with its two qubits.
        const hatching = Array.from({ length: 9 }, (_, k) => ay + 7 * (k + 1))
          .map((y) => {
            const t = (y - ay) / (cy - ay);
            return `M${round(ax + (cx - ax) * t)} ${y}H${round(bx + (cx - bx) * t)}`;
          })
          .join("");
        return (
          <g key={cx}>
            <path d={hatching} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.55} />
            <Line from={[cx, cy]} to={data[i]} />
            <Line from={[cx, cy]} to={data[i + 1]} />
          </g>
        );
      })}
      <Line from={data[0]} to={data[2]} faint />
      {/* Numbered as on the simulator's page; gray marks the flipped qubit. */}
      {data.map(([x, y], i) => (
        <g key={x}>
          <circle cx={x} cy={y} r={14} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          {/* The gray is translucent, so it goes over the ground, not over the lines. */}
          {i === flipped && <circle cx={x} cy={y} r={13} fill={COLOR.fill2} />}
          <text x={x} y={y + 5.5} textAnchor="middle" fill={COLOR.ink}>
            {i}
          </text>
        </g>
      ))}
      {/* The error, an ink square on a stem above its qubit. */}
      <Line from={[154, 60]} to={[154, 76]} />
      <rect x={138} y={28} width={32} height={32} fill={COLOR.ink} />
      <text x={154} y={49.5} textAnchor="middle" fill={COLOR.panel}>
        X
      </text>
      <Label x={178} y={49.5}>
        bit flip
      </Label>
      {checks.map(([x, y], i) => {
        // A check that reads 1 (eigenvalue −1) is a larger, filled disc.
        const lit = syndrome[i] === 1;
        return (
          <g key={x}>
            <circle cx={x} cy={y} r={lit ? 19 : 15} fill={lit ? COLOR.one : COLOR.panel} stroke={lit ? COLOR.edge : COLOR.ink} strokeWidth={STROKE.outline} />
            <text x={x} y={y + 5.5} textAnchor="middle" fill={lit ? COLOR.onFill : COLOR.ink}>
              ZZ
            </text>
            <Label x={x} y={y + 46} anchor="middle">
              {`reads ${syndrome[i]}`}
            </Label>
          </g>
        );
      })}
      <Label x={data[0][0]} y={58} anchor="middle" muted>
        data
      </Label>
      <Label x={12} y={210} muted>
        checks
      </Label>
    </Picture>
  );
}
