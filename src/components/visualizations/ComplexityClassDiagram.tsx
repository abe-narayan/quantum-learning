"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE, TEXT } from "@/components/figure/spec";

export type ComplexityClassSpec = { id: string; label: string };

type Classes = {
  /** The outermost class: every other class shown is a proven subset of it. */
  outer: ComplexityClassSpec;
  /** A class proven to sit inside `outer` and to contain every lens drawn. */
  ring?: ComplexityClassSpec;
  /** Left lens (BQP). With both lenses, both outlines are dashed. */
  lensA?: ComplexityClassSpec;
  /** Right lens (NP). Alone, its outline is solid. */
  lensB?: ComplexityClassSpec;
  /** A class proven to sit inside every lens drawn (P). */
  core?: ComplexityClassSpec;
  /** The open question about how the two lenses relate. */
  openLabel?: string;
  /** A problem marked on the boundary of `ring`. */
  markedPoint?: { label: string; note?: string };
};

const CORE_RADIUS = 15;

function Region({ cx, cy, rx, ry, dashed = false }: { cx: number; cy: number; rx: number; ry: number; dashed?: boolean }) {
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="none"
      stroke={COLOR.ink}
      strokeWidth={STROKE.outline}
      strokeDasharray={dashed ? LEVEL_DASH : undefined}
    />
  );
}

function ClassName({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontWeight={600}>
      {children}
    </text>
  );
}

function draw({ outer, ring, lensA, lensB, core, openLabel, markedPoint }: Classes, { width }: Frame) {
  const two = Boolean(lensA && lensB);
  const cx = width / 2;
  // The ring is 2.05 lens widths across on each side, and must fit the box.
  const rx = Math.min(104, (width - 20) / (two ? 4.1 : 3));
  const ry = Math.round(rx * 0.78);
  const ringRx = rx * (two ? 2.05 : 1.5);
  const ringRy = ry * 1.75;
  const cy = ring ? 40 + ringRy : 48 + ry;
  const ringBottom = cy + ringRy;
  const marked = ring && markedPoint ? markedPoint : undefined;
  const height = Math.round(ring ? ringBottom + (marked ? 62 : 14) : cy + ry + 52);
  // Two dashed lenses overlap, each pushed 0.6 of its half width off centre.
  const shift = two ? rx * 0.6 : 0;

  return {
    height,
    content: (
      <>
        <rect x={1} y={1} width={width - 2} height={height - 2} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <text x={14} y={26} fontWeight={600}>
          {outer.label}
        </text>

        {ring && (
          <>
            <Region cx={cx} cy={cy} rx={ringRx} ry={ringRy} />
            <ClassName x={cx} y={cy - ringRy + 24}>
              {ring.label}
            </ClassName>
          </>
        )}

        {lensA && (
          <>
            <Region cx={cx - shift} cy={cy} rx={rx} ry={ry} dashed={two} />
            <ClassName x={cx - rx} y={cy + 5.5}>
              {lensA.label}
            </ClassName>
          </>
        )}
        {lensB && (
          <>
            <Region cx={cx + shift} cy={cy} rx={rx} ry={ry} dashed={two} />
            <ClassName x={two ? cx + rx : cx} y={cy + 5.5}>
              {lensB.label}
            </ClassName>
          </>
        )}

        {core && (
          <>
            <circle cx={cx} cy={cy} r={CORE_RADIUS} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
            <ClassName x={cx} y={cy + 5.5}>
              {core.label}
            </ClassName>
          </>
        )}

        {openLabel && two && (
          <text
            x={cx}
            y={cy + ry + 24}
            textAnchor="middle"
            /* `pre` keeps the wide gap between two questions, which SVG would collapse. */
            style={{ fontFamily: "var(--serif)", fontSize: TEXT.math, whiteSpace: "pre" }}
          >
            {openLabel}
          </text>
        )}

        {marked && (
          <>
            <circle cx={cx} cy={ringBottom} r={5} fill={COLOR.ink} />
            <Label x={cx} y={ringBottom + 26} anchor="middle">
              {marked.label}
            </Label>
            {marked.note && (
              <Label x={cx} y={ringBottom + 48} anchor="middle" muted>
                {marked.note}
              </Label>
            )}
          </>
        )}
      </>
    ),
  };
}

/**
 * Containment between complexity classes, as nested regions. It draws only what
 * it is told: a solid outline is a containment the caller asserts is proven.
 * When both lenses are given their outlines are dashed, because how they sit
 * against each other is open. `ring` encloses every lens, so passing it asserts
 * both `lensA` and `lensB` are inside it (BQP and NP are both inside QMA).
 */
export function ComplexityClassDiagram({
  footnote,
  ariaLabel,
  ...classes
}: Classes & { footnote?: string; ariaLabel: string }) {
  const { outer, lensA, lensB, core } = classes;
  const key =
    lensA && lensB
      ? `Everything drawn lies in ${outer.label}${core ? `, and ${core.label} lies in both ${lensA.label} and ${lensB.label}` : ""}. Those containments are proven. ${lensA.label} and ${lensB.label} are dashed because how they sit against each other is open.`
      : undefined;
  return (
    <Figure
      className="not-prose"
      caption={
        (key || footnote) && (
          <>
            {key}
            {key && footnote && " "}
            {footnote}
          </>
        )
      }
    >
      <FigureCanvas label={ariaLabel} widths={[330, 520]} draw={(frame) => draw(classes, frame)} />
    </Figure>
  );
}
