/**
 * Schrödinger's box after 20 minutes: the two complete situations whose
 * superposition describes it, each with its weight. Drawn on the server.
 */
import type { ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { Arrow, Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { survivalChance } from "@/lib/quantum/halfLife";

const MINUTES = 20;
const HALF_LIFE = 60;
const ALIVE = survivalChance(MINUTES, HALF_LIFE);

const outline = { fill: COLOR.ground, stroke: COLOR.ink, strokeWidth: STROKE.outline, strokeLinejoin: "round" } as const;
const bare = { ...outline, fill: "none" } as const;

/* Each drawing stands on y = 0, is centered on x = 0 and is at most 50 high. */
function Atom({ decayed }: { decayed: boolean }) {
  return (
    <>
      <circle cx={decayed ? -10 : 0} cy={-22} r={decayed ? 9 : 11} {...outline} />
      {decayed && (
        <>
          <Arrow from={[3, -27]} to={[19, -35]} width={STROKE.line} />
          <circle cx={24} cy={-37.5} r={3} fill={COLOR.ink} />
        </>
      )}
    </>
  );
}

function Counter({ decayed }: { decayed: boolean }) {
  return (
    <g stroke={COLOR.edge} strokeWidth={STROKE.outline}>
      <rect x={-24} y={-36} width={48} height={36} fill={COLOR.apparatus} />
      <path d="M-15 -9a15 15 0 0 1 30 0" fill="none" />
      <line x1={0} y1={-9} x2={decayed ? 10 : -10} y2={-20} />
    </g>
  );
}

/* The hammer turns about its left end and falls toward the flask. */
function Hammer({ decayed }: { decayed: boolean }) {
  return (
    <>
      <g transform={`translate(-20 -12) rotate(${decayed ? 0 : -52})`}>
        <line x1={0} y1={0} x2={34} y2={0} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <rect x={29} y={-11} width={11} height={22} {...outline} />
      </g>
      <path d="M-26 0L-20 -12L-14 0Z" {...outline} />
    </>
  );
}

function Flask({ decayed }: { decayed: boolean }) {
  if (!decayed) {
    return (
      <>
        <path d="M-12 -16L-17 -4Q-18 0 -14 0H14Q18 0 17 -4L12 -16Z" fill={COLOR.fill2} />
        <path d="M-5 -44V-30L-17 -4Q-18 0 -14 0H14Q18 0 17 -4L5 -30V-44M-8 -44H8" {...bare} />
      </>
    );
  }
  return (
    <>
      <path d="M-32 0Q-26 -4 -16 -4H16Q26 -4 32 0Z" fill={COLOR.fill2} />
      <path d="M-17 -4Q-18 0 -14 0H14Q18 0 17 -4L13 -14L8 -9L2 -13L-5 -8L-11 -18Z" {...bare} />
      <path d="M-5 7V-7M5 4V-7M-8 -7H8M-5 7L0 3L5 4" transform="translate(29 -6) rotate(80)" {...bare} />
    </>
  );
}

const HEAD = "M-10 -37V-51L-4 -46H4L10 -51V-37C10 -30 5 -27 0 -27C-5 -27 -10 -30 -10 -37Z";

function Cat({ decayed }: { decayed: boolean }) {
  if (!decayed) {
    return (
      <>
        <path d="M12 -3C25 -2 27 -13 21 -21" {...bare} />
        <path d="M-13 0C-17 -14 -10 -26 -7 -31H7C10 -26 17 -14 13 0Z" {...outline} />
        <path d={HEAD} {...outline} />
      </>
    );
  }
  return (
    <>
      <path d="M25 -2C32 -2 34 -6 40 -3" {...bare} />
      <path d="M-15 0C-20 -14 4 -21 18 -15C28 -10 30 0 25 0Z" {...outline} />
      <path d="M-6 0L-15 -5M17 0L9 -6" {...bare} />
      <path d={HEAD} transform="translate(14 -3.5) rotate(-80)" {...outline} />
    </>
  );
}

const PARTS = [
  { name: "atom", states: ["not decayed", "decayed"], short: ["not decayed", "decayed"], draw: Atom },
  { name: "counter", states: ["silent", "has clicked"], short: ["silent", "clicked"], draw: Counter },
  { name: "hammer", states: ["up", "down"], short: ["up", "down"], draw: Hammer },
  { name: "flask", states: ["whole", "broken"], short: ["whole", "broken"], draw: Flask },
  { name: "cat", states: ["alive", "dead"], short: ["alive", "dead"], draw: Cat },
] as const;

const WEIGHTS = [ALIVE, 1 - ALIVE].map((w) => w.toFixed(2));

/* A box with its weight above it. */
function Box({ x, y, width, height, weight, children }: { x: number; y: number; width: number; height: number; weight: string; children: ReactNode }) {
  return (
    <g>
      <Label x={x + 1} y={y + 16}>
        weight <tspan fontWeight={600}>{weight}</tspan>
      </Label>
      <rect x={x + 1} y={y + 26} width={width - 2} height={height} {...bare} strokeLinejoin="miter" />
      {children}
    </g>
  );
}

/* Wide: one box above the other, the chain from left to right. */
function wide(width: number) {
  const inside = 122;
  const step = 26 + inside + 18;
  const column = (i: number) => ((i + 0.5) * width) / PARTS.length;
  return {
    height: step + 26 + inside + 2,
    content: [false, true].map((decayed, row) => {
      const top = row * step + 26;
      return (
        <Box key={row} x={0} y={row * step} width={width} height={inside} weight={WEIGHTS[row]}>
          {PARTS.map(({ name, states, draw: Part }, i) => (
            <g key={name}>
              <g transform={`translate(${column(i)} ${top + 66})`}>
                <Part decayed={decayed} />
              </g>
              <Label x={column(i)} y={top + 88} anchor="middle" muted>
                {name}
              </Label>
              <Label x={column(i)} y={top + 108} anchor="middle">
                {states[row]}
              </Label>
              {decayed && i > 0 && (
                <Arrow from={[column(i - 0.5) - 11, top + 46]} to={[column(i - 0.5) + 11, top + 46]} width={STROKE.line} />
              )}
            </g>
          ))}
        </Box>
      );
    }),
  };
}

/* Phone: the boxes side by side, the chain from top to bottom. */
function tall(width: number) {
  const gap = 10;
  const row = 96;
  const inside = PARTS.length * row + 4;
  const boxWidth = (width - gap) / 2;
  return {
    height: 26 + inside + 2,
    content: [false, true].map((decayed, side) => {
      const x = side * (boxWidth + gap);
      const middle = x + boxWidth / 2;
      return (
        <Box key={side} x={x} y={0} width={boxWidth} height={inside} weight={WEIGHTS[side]}>
          {PARTS.map(({ name, short, draw: Part }, i) => (
            <g key={name}>
              <g transform={`translate(${middle} ${26 + i * row + 66})`}>
                <Part decayed={decayed} />
              </g>
              <Label x={middle} y={26 + i * row + 86} anchor="middle">
                {`${name} ${short[side]}`}
              </Label>
            </g>
          ))}
        </Box>
      );
    }),
  };
}

export function CatBoxChain() {
  return (
    <Figure
      className="not-prose"
      caption={`One box, ${MINUTES} minutes after it was closed, for an atom with a half-life of ${HALF_LIFE} minutes. The theory describes it by a superposition of these two complete situations. Neither contains a half-dead cat. The drawing is not to scale.`}
    >
      <StaticSheets
        id="cat-box-chain"
        label={`Two situations for the same box. With weight ${WEIGHTS[0]}: the atom has not decayed, the counter is silent, the hammer is up, the flask is whole and the cat is alive. With weight ${WEIGHTS[1]}: the atom has decayed, the counter has clicked, the hammer is down, the flask is broken and the cat is dead.`}
        draw={({ width }) => (width >= 500 ? wide(width) : tall(width))}
      />
    </Figure>
  );
}
