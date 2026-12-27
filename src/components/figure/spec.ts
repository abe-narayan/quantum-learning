/**
 * The numbers every figure is drawn with (docs/DESIGN_SYSTEM.md, section 5).
 * All lengths are CSS pixels, because figures are drawn at true size.
 */

export const STROKE = { line: 1, outline: 1.75, curve: 2.25 } as const;
export const BEAM = { wide: 9, narrow: 7 } as const;
/** Dashes mean "a level" and nothing else. */
export const LEVEL_DASH = "6 4";
export const ARROWHEAD = { length: 11, width: 6 } as const;
export const TEXT = { label: 16, math: 18 } as const;
export const DOT_RADIUS = { wide: 1.45, narrow: 1.05 } as const;
/** Stroke width of the halo under a label that may cross a line. */
export const HALO = 5;
export const TICK_LENGTH = 6;
export const EXTENSION_OPACITY = 0.5;

export const COLOR = {
  ink: "var(--fig-ink)",
  ink2: "var(--ink-2)",
  edge: "var(--fig-edge)",
  zero: "var(--fig-zero)",
  one: "var(--fig-one)",
  apparatus: "var(--fig-apparatus)",
  classical: "var(--fig-classical)",
  onFill: "var(--fig-on-fill)",
  fill: "var(--fig-fill)",
  fill2: "var(--fig-fill-2)",
  panel: "var(--panel)",
  page: "var(--page)",
  /* Whatever is behind: .panel sets --ground, elsewhere it is the page. */
  ground: "var(--ground, var(--page))",
} as const;

/** What a mark sits on: a white panel, the page, or ("ground") whichever it is. */
export type Ground = "panel" | "page" | "ground";

/** The two widths drawn on the server: a phone, and the desktop figure column inside a panel. */
export const SERVER_WIDTHS = [350, 900] as const;
/** Below this drawing width a figure uses its narrow geometry. */
export const NARROW = 600;
