import { Label, Leader, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Centres of |ψ⟩ = α|0⟩ + β|1⟩, from the left edge of the equation, at 40px. */
const TERMS = [
  { at: 27, tex: "|ψ⟩" },
  { at: 76, tex: "=" },
  { at: 113, tex: "α", color: COLOR.zero },
  { at: 147, tex: "|0⟩", color: COLOR.zero },
  { at: 195, tex: "+" },
  { at: 230, tex: "β", color: COLOR.one },
  { at: 263, tex: "|1⟩", color: COLOR.one },
];
const [PSI, , ALPHA, ZERO, , BETA, ONE] = TERMS.map((term) => term.at);

type Name = {
  term: number;
  text: string;
  /** Which side of its leader the name sits on, or under a bracket to a second term. */
  side: "left" | "right" | { to: number };
  /** Above or below the equation. */
  up?: boolean;
  /** Further out, to pass over a neighbour. */
  far?: boolean;
};

const WIDE: Name[] = [
  { term: ALPHA, text: "amplitude of outcome 0", side: "left", up: true },
  { term: BETA, text: "amplitude of outcome 1", side: "right", up: true },
  { term: PSI, text: "the qubit’s state", side: "left" },
  { term: ZERO, text: "bit value 0", side: "right" },
  { term: ONE, text: "bit value 1", side: "right" },
];

const NARROW: Name[] = [
  { term: ALPHA, text: "amplitude of 0", side: "left", up: true },
  { term: BETA, text: "amplitude of 1", side: "left", up: true, far: true },
  { term: PSI, text: "state", side: "left" },
  // No room for two names here, so the two kets share one.
  { term: ZERO, text: "bit values 0 and 1", side: { to: ONE } },
];

const SPOKEN =
  "ket psi equals alpha times ket 0 plus beta times ket 1. Psi is the qubit's state. Alpha is the amplitude of outcome 0 and beta is the amplitude of outcome 1. Ket 0 and ket 1 stand for the bit values 0 and 1.";

/** The defining equation with its symbols named. `scale` is its size over 40px. */
function Equation({ left, scale, names, width, className }: { left: number; scale: number; names: Name[]; width: number; className: string }) {
  const baseline = names.some((n) => n.up && n.far) ? 100 : 72;
  return (
    <svg width={width} height={baseline + 56} role="img" aria-label={SPOKEN} fill={COLOR.ink} className={className}>
      {TERMS.map((term) => (
        <Tex key={term.tex} x={left + term.at * scale} y={baseline} anchor="middle" size={40 * scale} color={term.color}>
          {term.tex}
        </Tex>
      ))}
      {names.map((name) => {
        const x = left + name.term * scale;
        const from = name.up ? baseline - 40 * scale : baseline + 16 * scale;
        const to = name.up ? baseline - 40 * scale - (name.far ? 46 : 18) : baseline + 16 * scale + 22;
        if (typeof name.side === "object") {
          const end = left + name.side.to * scale;
          return (
            <g key={name.text}>
              <Leader
                points={[
                  [x, from],
                  [x, to],
                  [end, to],
                  [end, from],
                ]}
              />
              <Label x={(x + end) / 2} y={to + 20} anchor="middle">
                {name.text}
              </Label>
            </g>
          );
        }
        const out = name.side === "left" ? -14 : 14;
        return (
          <g key={name.text}>
            <Leader
              points={[
                [x, from],
                [x, to],
                [x + out, to],
              ]}
            />
            <Label x={x + out * 1.35} y={to + 5.5} anchor={name.side === "left" ? "end" : "start"}>
              {name.text}
            </Label>
          </g>
        );
      })}
    </svg>
  );
}

const A = 0.6;
const B = 0.8;

/** Squares on the two short sides of a right triangle whose long side is 1. */
function Squares({ unit, className }: { unit: number; className: string }) {
  const a = A * unit;
  const b = B * unit;
  const x = a + 2;
  const y = a + 4;
  const text = x + b + 14;
  const middle = y + b / 2;
  const style = { fontFamily: "var(--serif)", fontSize: 18 };
  return (
    <svg
      width={text + 72}
      height={y + b + 4}
      role="img"
      aria-label="A right triangle with a long side of length 1. The square on its side of length 0.6 has area 0.36, and the square on its side of length 0.8 has area 0.64."
      fill={COLOR.ink}
      className={className}
    >
      <g stroke={COLOR.edge} strokeWidth={STROKE.outline}>
        <rect x={x - a} y={y - a} width={a} height={a} fill={COLOR.zero} />
        <rect x={x} y={y} width={b} height={b} fill={COLOR.one} />
      </g>
      <path d={`M${x} ${y}V${y - a}L${x + b} ${y}Z`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
      <text x={x - a / 2} y={y - a / 2 + 6} textAnchor="middle" fill={COLOR.onFill} style={style}>
        {(A * A).toFixed(2)}
      </text>
      <text x={x + b / 2} y={y + b / 2 + 6} textAnchor="middle" fill={COLOR.onFill} style={style}>
        {(B * B).toFixed(2)}
      </text>
      <text x={x + b / 2 + 10} y={y - a / 2 - 6} style={style}>
        1
      </text>
      <Label x={text} y={middle - 28} muted>
        one valid
      </Label>
      <Label x={text} y={middle - 8} muted>
        pair:
      </Label>
      {[
        { name: "α", value: A, color: COLOR.zero },
        { name: "β", value: B, color: COLOR.one },
      ].map((side, i) => (
        <text key={side.name} x={text} y={middle + 18 + 24 * i} fill={side.color} style={style}>
          |<tspan fontStyle="italic">{side.name}</tspan>| = {side.value}
        </text>
      ))}
    </svg>
  );
}

/**
 * The qubit state, its symbols named, beside the two squares that add to 1.
 * Drawn once for a narrow column and once for a wide one.
 */
export function QubitEquation() {
  return (
    <div className="not-prose @container my-(--gap-figure)">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
        <Equation left={108} scale={1} width={536} names={WIDE} className="hidden @min-[536px]:block" />
        <Equation left={36} scale={0.775} width={280} names={NARROW} className="block @min-[536px]:hidden" />
        <Squares unit={200} className="hidden @min-[536px]:block" />
        <Squares unit={136} className="block @min-[536px]:hidden" />
      </div>
    </div>
  );
}
