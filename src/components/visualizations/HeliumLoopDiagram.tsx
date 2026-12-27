"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, ArrowHead, Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const wire = { fill: "none", stroke: COLOR.ink, strokeWidth: STROKE.outline } as const;
const vessel = { fill: "none", stroke: COLOR.ink, strokeWidth: STROKE.outline } as const;

/* Helium-3 atoms, placed by hand: crowded in the concentrated phase and the
   vapor, sparse in the dilute phase. Offsets are from the vessel's right edge. */
const RICH = [[12, 12], [34, 26], [58, 10], [20, 44], [46, 52], [72, 34], [96, 16], [86, 54], [118, 40], [108, 62], [30, 66], [66, 66]];
const SPARSE = [[26, 20], [74, 44], [116, 14]];

const atom = (x: number, y: number) => <circle key={`${x}-${y}`} cx={x} cy={y} r={3} fill={COLOR.ink} />;

/** A numbered step of the helium-3's journey. */
function Step({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <Label x={x} y={y + 5.5} anchor="middle">
        {String(n)}
      </Label>
    </g>
  );
}

function draw({ width }: Frame) {
  const right = width - 8;
  const inlet = 40; // the line bringing helium-3 down
  const outlet = 84; // the line taking the dilute phase up to the still
  const pumped = 196; // the vapor line from the still to the pump
  const top = 376; // mixing chamber
  const boundary = 446;
  const floor = 516;
  // On a narrow drawing the concentrated phase's atoms close up, clear of its label.
  const spread = Math.min(1, (right - 240) / 126);

  return {
    height: 566,
    content: (
      <>
        <rect x={16} y={2} width={width - 40} height={40} fill={COLOR.apparatus} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
        <Label x={16 + (width - 40) / 2} y={28} anchor="middle" color={COLOR.edge}>
          pumps, at room temperature
        </Label>

        {/* Liquids: the still's, then the two phases in the mixing chamber. */}
        <rect x={60} y={228} width={156} height={32} fill={COLOR.fill} />
        <rect x={10} y={top} width={right - 10} height={boundary - top} fill={COLOR.fill2} />
        <rect x={10} y={boundary} width={right - 10} height={floor - boundary} fill={COLOR.fill} />
        <line x1={10} y1={boundary} x2={right} y2={boundary} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <rect x={60} y={190} width={156} height={70} {...vessel} />
        <line x1={60} y1={228} x2={216} y2={228} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <rect x={10} y={top} width={right - 10} height={floor - top} {...vessel} />

        {/* Down: condensed, pre-cooled, into the concentrated phase. */}
        <path d={`M${inlet} 42V96l-10 6 20 10-20 10 20 10-10 6V404`} {...wire} strokeLinejoin="round" />
        <ArrowHead from={[inlet, 56]} tip={[inlet, 80]} />
        <ArrowHead from={[inlet, 150]} tip={[inlet, 180]} />
        <ArrowHead from={[inlet, 380]} tip={[inlet, 404]} />
        {/* Up: through the dilute phase to the still, then pumped as gas. */}
        <path d={`M${outlet} 492V260`} {...wire} />
        <ArrowHead from={[outlet, 492]} tip={[outlet, 352]} />
        <path d={`M${pumped} 190V42`} {...wire} />
        <ArrowHead from={[pumped, 190]} tip={[pumped, 92]} />
        {/* Heat exchangers: the warm line down gives heat to the cold line up. */}
        {[292, 310, 328].map((y) => (
          <path key={y} d={`M${inlet} ${y}H${outlet}`} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        ))}

        {[[86, 206], [116, 214], [146, 202], [176, 212], [130, 196]].map(([x, y]) => atom(x, y))}
        {[[104, 244], [160, 250]].map(([x, y]) => atom(x, y))}
        {RICH.map(([dx, dy]) => atom(right - 8 - dx * spread, top + 4 + dy * 0.9))}
        {SPARSE.map(([dx, dy]) => atom(right - 8 - dx, boundary + 8 + dy))}

        {/* Heat: ³He crossing the boundary takes it from the chip below. */}
        <Arrow from={[right - 160, boundary - 18]} to={[right - 160, boundary + 26]} />
        <Arrow from={[right - 20, floor + 34]} to={[right - 20, floor + 2]} />
        <Label x={right - 30} y={floor + 40} anchor="end">
          heat from the chip
        </Label>

        <Label x={inlet + 20} y={106}>
          ³He condenses
        </Label>
        <Label x={inlet + 20} y={126}>
          and is pre-cooled
        </Label>
        <Label x={pumped + 10} y={122}>
          ³He gas
        </Label>
        <text x={226} y={200} fontWeight={600}>
          still
        </text>
        <Label x={226} y={222}>
          0.7–1 K
        </Label>
        <Label x={226} y={244}>
          ³He boils off
        </Label>
        <Label x={outlet + 14} y={308}>
          heat
        </Label>
        <Label x={outlet + 14} y={328}>
          exchangers
        </Label>
        <text x={width - 8} y={top - 12} textAnchor="end" fontWeight={600}>
          mixing chamber
        </text>
        <Label x={outlet + 14} y={top + 28}>
          concentrated ³He
        </Label>
        <Label x={outlet + 14} y={boundary - 10}>
          boundary
        </Label>
        {/* The label face has no superscript 4, so it is set in the math face. */}
        <Label x={outlet + 14} y={floor - 30}>
          {"dilute: "}
          <tspan style={{ fontFamily: "var(--serif)" }}>⁴</tspan>He with
        </Label>
        <Label x={outlet + 14} y={floor - 10}>
          about 6.6% ³He
        </Label>

        <Step x={inlet - 24} y={116} n={1} />
        <Step x={right - 138} y={boundary + 14} n={2} />
        <Step x={outlet - 22} y={354} n={3} />
        <Step x={pumped - 22} y={175} n={4} />
      </>
    ),
  };
}

/** The helium-3 loop of a dilution refrigerator: mixing chamber, still and pumps. */
export function HeliumLoopDiagram() {
  return (
    <Figure caption="Follow the ³He, drawn as dots. 1: pumps push it back in as gas, and it condenses on the way down. 2: in the mixing chamber it crosses from the concentrated phase into the dilute one below, which absorbs heat. 3: it moves through the dilute liquid up to the still. 4: warmed there, mostly ³He boils off and is pumped round again. Schematic: the vessels, the number of atoms and the condensing stage are not to scale.">
      <FigureCanvas
        widths={[350, 520]}
        label="The helium-3 loop. Pumps at room temperature send helium-3 down a line where it condenses and passes heat exchangers into the upper, concentrated phase of the mixing chamber. It crosses the phase boundary into the dilute phase, mostly helium-4, absorbing heat from the chip, travels up a second line to the still at 0.7 to 1 K, boils off there and returns to the pumps."
        draw={draw}
      />
    </Figure>
  );
}
