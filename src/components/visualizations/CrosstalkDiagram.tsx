"use client";

/**
 * Crosstalk on a chain of four qubits: the pulse aimed at the first also
 * reaches its neighbor and turns it by a small angle. Each circle is the y-z
 * slice of that qubit's Bloch sphere, |0⟩ at the top. A uniform pitch, so
 * that "nearest neighbor" is unambiguous.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, ArrowHead, Ket, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* The tilt drawn for ε, in radians. Real leaks are a few degrees at most. */
const TILT = 0.6;

const QUBITS = [
  { name: "target", angle: Math.PI },
  { name: "spectator", angle: TILT },
  { name: "idle", angle: 0 },
  { name: "idle", angle: 0 },
];

function draw({ width, narrow }: Frame) {
  const own = narrow ? width : Math.min(width, 640);
  const left = (width - own) / 2;
  const pitch = own / QUBITS.length;
  const r = narrow ? 24 : 32;
  const x = (i: number) => left + pitch * (i + 0.5);
  const y = 126;
  /* The leak leaves the drive halfway down and lands on the spectator. */
  const leak = `M${x(0)} 62Q${x(1)} 58 ${x(1)} ${y - r - 6}`;

  return {
    height: y + r + 56,
    content: (
      <>
        <Label x={x(0) - r} y={20}>
          pulse aimed at the target
        </Label>
        <Arrow from={[x(0), 30]} to={[x(0), y - r - 6]} />
        <path d={leak} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <ArrowHead from={[x(1), y - r - 20]} tip={[x(1), y - r - 6]} />
        <Label x={(x(0) + x(1)) / 2 + 12} y={52} halo="ground">
          leak
        </Label>
        {QUBITS.slice(1).map((_, i) => (
          <line key={i} x1={x(i) + r} y1={y} x2={x(i + 1) - r} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        ))}
        {QUBITS.map((q, i) => {
          const tip = [x(i) + Math.sin(q.angle) * (r - 4), y - Math.cos(q.angle) * (r - 4)] as const;
          return (
            <g key={i}>
              <circle cx={x(i)} cy={y} r={r} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
              {/* Where the spectator started, and the angle it was turned by. */}
              {q.name === "spectator" && (
                <>
                  <line x1={x(i)} y1={y} x2={x(i)} y2={y - r} stroke={COLOR.ink} strokeWidth={STROKE.line} />
                  <path
                    d={`M${x(i)} ${y - r * 0.55}A${r * 0.55} ${r * 0.55} 0 0 1 ${x(i) + Math.sin(TILT) * r * 0.55} ${y - Math.cos(TILT) * r * 0.55}`}
                    fill="none"
                    stroke={COLOR.ink}
                    strokeWidth={STROKE.line}
                  />
                </>
              )}
              <Arrow from={[x(i), y]} to={tip} />
              <Label x={x(i)} y={y + r + 24} anchor="middle">
                <tspan fontWeight={600}>{q.name}</tspan>
              </Label>
              {q.name === "spectator" && (
                <Label x={x(i)} y={y + r + 46} anchor="middle">
                  tipped by ε
                </Label>
              )}
              {q.name === "idle" && <Ket label="0" x={x(i)} y={y + r + 46} anchor="middle" />}
              {q.name === "target" && (
                <>
                  <Ket label="0" x={x(i) - 10} y={y + r + 46} anchor="end" />
                  <Tex x={x(i)} y={y + r + 46} anchor="middle">
                    →
                  </Tex>
                  <Ket label="1" x={x(i) + 10} y={y + r + 46} />
                </>
              )}
            </g>
          );
        })}
      </>
    ),
  };
}

export function CrosstalkDiagram({ ariaLabel }: { ariaLabel: string }) {
  return (
    <Figure
      className="not-prose"
      caption="In this sketch only the target is driven, and the leak reaches its nearest neighbor. Each circle is a slice through one qubit's Bloch sphere with |0⟩ at the top. The spectator's tilt is drawn far larger than a real leak."
    >
      <FigureCanvas label={ariaLabel} draw={draw} widths={[350, 640]} />
    </Figure>
  );
}
