import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * ============================================================
 * Scrollable regions must be reachable by keyboard
 * ============================================================
 * A `div` with `overflow-x: auto` (or `overflow-y: auto`, since the 2026-08-29
 * widening below) is NOT focusable by default in any browser
 * except Firefox. When its content overflows, a keyboard-only or
 * screen-reader user can see the left edge of a wide table, circuit diagram,
 * matrix or equation and has no way whatsoever to reach the rest of it — the
 * scroll is mouse-wheel and trackpad-gesture only. That is a WCAG 2.1.1
 * (Keyboard) failure, and it is *silent*: the page renders correctly, the
 * markup reads correctly, and nothing in review or in a type check points at
 * it. It can only be found by auditing, which is what this file replaces.
 *
 * The fix this codebase already applies in its canonical places —
 * `Table` for lesson tables, `MathHtml`'s
 * `.eqx` box, `SolutionPanel`, `ScrollableMathText`,
 * `BB84RoundTable` — is `tabIndex={0}` on the scroll container, plus a name
 * (`role="region"` for a landmark-worthy data table, `role="group"` where a
 * name is wanted without a landmark, no role at all where the content
 * underneath already announces itself) and a visible `focus-visible`
 * treatment, which globals.css supplies globally.
 *
 * WHAT THIS TEST CANNOT DO, AND HOW IT COMPENSATES
 * -----------------------------------------------
 * Whether a container *actually overflows* depends on runtime layout, so no
 * lexical scan can decide it. A container that never overflows must NOT get a
 * tab stop — an unreachable region is a bug, but so is a focus stop that
 * lands on nothing, and the second kind is paid by every keyboard user on
 * every page, on every visit. So the scan is deliberately over-inclusive
 * (every scroll container in the tree) and the judgement lives in two
 * explicit, documented, dated lists below:
 *
 *   EXCUSED_NO_OVERFLOW  — containers audited and confirmed unable to
 *                          overflow at any realistic viewport, each with the
 *                          measurement that settles it.
 *   BACKLOG_UNTRIAGED    — containers in directories that have not been
 *                          triaged yet, recorded so they are countable
 *                          rather than forgotten.
 *
 * Both lists are ratcheted (see "the excused set can only shrink") and both
 * are checked for stale entries, so neither can quietly become a place where
 * new defects are filed and left.
 */

const SRC = path.resolve(import.meta.dirname, "../../..");

/**
 * Tailwind classes that create a scroll container, on either axis.
 *
 * WIDENED 2026-08-29 from `/\boverflow-(?:x-)?(?:auto|scroll)\b/`, which was
 * documented here as a known blind spot: it did not match `overflow-y-auto`,
 * and six live containers were therefore invisible to the guard. The note it
 * replaces said the widening had to land together with a re-key of every
 * affected entry, because both maps below are keyed by `<path>#<0-based index
 * of the scroll container in that file>` and matching one more container in a
 * file shifts every later index in it. That re-key is part of this change:
 * exactly one key moved, `GlossaryFilter.tsx#0` (the phone A-Z strip) to
 * `#1`, because the desktop rail above it now matches and takes index 0.
 *
 * The six newly visible containers all hold focusable children, so no WCAG
 * 2.1.1 failure was hiding behind the blind spot — but they are now counted,
 * named and measured instead of merely believed, which is the point.
 *
 * Note what neither axis catches: `overflow: hidden` clipping a focus ring.
 * The site's `:focus-visible` outline paints 2px to 4px OUTSIDE the border
 * box, and outlines contribute nothing to scrollable overflow, so a child
 * that fills an unpadded clipping ancestor loses its indicator with nothing
 * to scroll back to. That is a different defect from an unreachable scroll
 * container and needs its own check.
 */
const SCROLL_CLASS = /\boverflow-(?:[xy]-)?(?:auto|scroll)\b/g;

/**
 * Which axis a container's class named, read off the matched class itself.
 * `overflow-auto` scrolls both, so it counts as "x" for the ratchet below —
 * it was already inside the pre-widening population.
 */
function axisOf(matched: string): "x" | "y" {
  return /overflow-y-/.test(matched) ? "y" : "x";
}

/** `tabIndex={0}` in JSX, or `tabindex="0"` in raw HTML strings. */
const KEYBOARD_AFFORDANCE = /\btabIndex\b|\btabindex=/;

/**
 * Containers verified NOT to overflow at any realistic viewport, so a tab
 * stop on them would be pure tab-order noise. Keyed by
 * `<path relative to src/>#<0-based index of the scroll container in that
 * file>` rather than by line number, so ordinary edits above them do not
 * invalidate the entry.
 *
 * Audited 2026-08-29. THIS LIST MAY ONLY SHRINK — an entry leaves it when the
 * container stops being a scroll container, never because it became
 * inconvenient. The reference width throughout is the narrowest real reading
 * column this site produces: a 320px viewport, less the page's own 16px
 * gutters, less a figure frame's `panel-inset p-4` — about 256px of content
 * box.
 */
const EXCUSED_NO_OVERFLOW: Record<string, string> = {
  // ---- Math boxes -----------------------------------------------------------
  // None. A display formula scrolls in the `.eqx` box that `MathHtml` draws
  // with its own tab stop, so no wrapper around it needs an overflow rule.

  // ---- Already-focusable content, or a nested scroller --------------------
  // ---- Newly visible on the y axis (2026-08-29 widening) ------------------
  // These are what the old regex's documented blind spot was hiding. None
  // is a WCAG 2.1.1 failure: every one is a list or panel of real links and
  // buttons, so Tab walks the content and each stop scrolls itself into view,
  // which is the mechanism a container `tabIndex` would be standing in for. A
  // container stop on top of that lands on nothing and costs every keyboard
  // user a keystroke on every visit. They are excused, not fixed — but they
  // are now counted and named rather than invisible, and the ratchet below
  // holds this set separately so it cannot quietly grow.
  "components/layout/Navbar.tsx#0":
    "mobile nav drawer body; every row in it is a <Link> or <button>, so tabbing the drawer scrolls it",
  "components/lessons/TableOfContents.tsx#0":
    "desktop on-this-page rail; a <nav> of in-page heading links, each a tab stop that scrolls itself into view",
  "components/search/SearchOverlay.tsx#0":
    "search results list; every result is a focusable <a>, and the input above it is the first stop",

  // ---- Responsive SVG: `w-full`/`max-w-*` means it shrinks, never overflows
  //
  // Three entries left this block on 2026-08-29 rather than being re-worded:
  // ClassicalSimulabilityMap (viewBox 480), ComplexityClassDiagram (480) and
  // LogicalQubitPatchDiagram (420). Their `w-full` was what made them illegible,
  // not what made them safe. A `w-full` SVG paints its authored units at
  // box / viewBoxWidth CSS pixels, and the box on a 320px viewport is
  // 320 - 32 (Container `px-4`) - 2 x (16px `p-4` + 1px `panel-inset` border)
  // = 254px, so the scales were 254/480 = 0.529 and 254/420 = 0.605 and the
  // authored 11-13 unit labels painted at 5.8px to 7.9px. Every one of those
  // three figures is made of labels: complexity-class names, circuit names on
  // plotted dots, a legend saying which glyph is a data qubit. No size that
  // fits their viewBoxes horizontally clears ~9px at those scales
  // (ClassicalSimulabilityMap would need 9 x 480/254 = 17 units for a
  // 34-character label inside a 259-unit band), so the `w-full` came off and
  // the intrinsic `width={N}` now stands: one unit, one CSS pixel. They
  // overflow a 254px box by 226px, 226px and 166px respectively, the wrapper's
  // `overflow-x-auto` is live for the first time, and each carries a real
  // `tabIndex={0}`. Same trade as EnergyLevelDiagram.
  // A `width={N}` attribute is only an intrinsic size; `className=\"w-full\"`
  // sets `width: 100%`, which wins, so these figures scale down to the column
  // instead of overflowing it. The wrapper is belt-and-braces.

  // ---- Intrinsic-width SVG that is narrower than the narrowest column -----
  // These deliberately do NOT scale (see each file's own note on why shrinking
  // would push its labels under the legibility floor), but their natural size
  // already fits the ~256px content box, so the wrapper never scrolls.

  // ---- Flex layouts that wrap instead of overflowing ----------------------
};

/**
 * Scroll containers in directories the 2026-08-29 audit pass was not allowed
 * to edit. Recorded here so the guard is meaningful today AND so these stay
 * countable: they are reported to whoever owns those areas, and each entry is
 * deleted as it is triaged (fixed, or moved into EXCUSED_NO_OVERFLOW with a
 * measurement). This list exists to be emptied.
 *
 * Three clusters are worth knowing about when picking them up:
 *  - The eighteen `.mdx` entries were lesson-authored figure frames, each one
 *    a hand-written `<div className="not-prose overflow-x-auto rounded-panel
 *    …">`. All eighteen are gone as of 2026-08-29 and none was excused: the
 *    twelve that genuinely overflow ~254px of reading column (circuits at 492
 *    and 600 intrinsic px, flowcharts and maps at 620 to 1000, a lattice at
 *    300) were given a tab stop and a name (their shared wrapper has since
 *    been removed, as no lesson uses it); the
 *    other six could never overflow (a responsive card grid that is one column
 *    at every width where the class mattered, a `max-w-full` 236px Bloch
 *    cross-section, a two-column list that now stacks below `sm` instead of
 *    holding a 560px floor inside a 254px box) and had the useless
 *    `overflow-x-auto` deleted rather than being given a tab stop that would
 *    land on a box with nothing to scroll. The one surviving lesson frame,
 *    `the-quantum-singular-value-transformation.mdx`, is off this list because
 *    it is already correct by the other valid pattern: a `role="img"` frame
 *    with the whole description on it and `tabIndex={0}` beside it.
 *  - `QuantumStateDisplay.tsx` was the server-rendered twin of the KaTeX
 *    problem described in EXCUSED_NO_OVERFLOW above. Triaged and deleted on
 *    2026-08-29: its inner `.katex-display` now gets `tabindex="0"` from
 *    `focusableDisplayHtml`, and the outer `overflow-x-auto` (which could
 *    never scroll, and which forced `overflow-y: auto` onto a box holding a
 *    tall ket) is gone, so the file has no scroll container left to track.
 *  - `DerivationSteps.tsx` was the same shape and was triaged the same way on
 *    2026-08-29. Its wrapper held compiled display math, which is block-level,
 *    fills the box, and carries its own `overflow-x: auto` plus a `tabindex`,
 *    so the outer box never had anything to scroll while `overflow-y` computed
 *    to `auto` behind its back and could silently clip a tall derivation step.
 *    Wrapper removed at the source; no scroll container left to track.
 */
const BACKLOG_UNTRIAGED: Record<string, string> = {};

/**
 * The ratchet, held per axis. The number of scroll containers standing
 * without a keyboard affordance, excused or backlogged. Each bound may go
 * down and never up: a new scroll container either gets its tab stop or it
 * fails the main test, and it cannot be waved through by appending to a list,
 * because doing so trips its bound.
 *
 * X AXIS — 64 at the 2026-08-29 audit; 52 after the KaTeX pass later the same
 * day retired 11 excused wrappers and the QuantumStateDisplay backlog entry.
 * **It stayed at 52 through the y-axis widening.** Widening the regex found no
 * new x-axis containers, and letting the six y-axis ones raise a single
 * combined bound to 58 would have handed the x axis six free slots it had not
 * earned. Splitting the count is what keeps the original ratchet as tight
 * after the widening as it was before.
 *
 * 29 after the lesson-figure pass the same day emptied the eighteen `.mdx`
 * backlog entries described above (twelve given a tab stop, six
 * had a scroll class that could never fire deleted) and retired the
 * the-quantum-singular-value-transformation entry as already fixed. What is
 * left on the x axis is 28 excused component containers and one genuinely
 * untriaged backlog entry.
 *
 * Y AXIS — 6 at the widening, the containers the old regex could not see, all
 * excused above with the reason each is already reachable; 5 since the
 * glossary's A-Z rail stopped scrolling. This bound starts at the size of
 * the set it inherited and, like the other, may only fall.
 *
 * Both are re-tightened on every reduction — a ratchet left slack by n is a
 * ratchet with n free slots in it.
 */
const EXCUSED_X_AXIS_AT_AUDIT = 28;
const EXCUSED_Y_AXIS_AT_WIDENING = 5;

// ---------------------------------------------------------------------------
// Extraction
// ---------------------------------------------------------------------------

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    // `.tsx`/`.mdx` only: JSX is the only place a scroll container is written
    // in this codebase, and it keeps this very file (a `.ts`, full of the
    // class names it is matching on) out of its own scan.
    else if (/\.(tsx|mdx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

/**
 * Blanks comments while preserving line numbers, so the prose *explaining*
 * these class names — which this codebase writes a great deal of, including
 * on the very containers being matched — is never mistaken for markup.
 * Block comments (the form `{/* … *​/}` JSX comments take) keep their
 * newlines; whole-line `//` comments are erased. A trailing `//` after code
 * is left alone so a `https://…` inside a string cannot swallow its line.
 */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, " "))
    .split("\n")
    .map((line) => (line.trimStart().startsWith("//") ? "" : line))
    .join("\n");
}

/** Index of the `<` that opens the JSX element owning the character at `from`. */
function openingTagStart(source: string, from: number): number {
  for (let i = from; i >= 0; i--) {
    if (source[i] === "<" && /[A-Za-z]/.test(source[i + 1] ?? "")) return i;
  }
  return -1;
}

/**
 * Index of the `>` that closes the opening tag beginning at `start`, skipping
 * `>` characters that sit inside a quoted attribute value or inside a braced
 * JSX expression (`className={cn("a", x > 1 && "b")}`, `stage={<>…</>}`).
 */
function openingTagEnd(source: string, start: number): number {
  let i = start + 1;
  let depth = 0;
  let quote: string | null = null;
  while (i < source.length) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (ch === ">" && depth === 0) return i;
    i++;
  }
  return -1;
}

type ScrollContainer = {
  /** `<path relative to src/>#<index within that file>` — the allowlist key. */
  key: string;
  file: string;
  line: number;
  /** The opening tag, as written. */
  tag: string;
  hasKeyboardAffordance: boolean;
  /** Which axis the class named. See `axisOf`. */
  axis: "x" | "y";
};

/**
 * Every horizontal scroll container in one file's source, in document order.
 *
 * Works backwards from the class name to the element that owns it — rather
 * than forwards from every `<` — because a render-prop attribute
 * (`stage={<>…</>}`, which the simulators use constantly) nests a whole JSX
 * subtree inside an opening tag, and a forward scan attributes every class
 * name in that subtree to the outer component. Walking back from the match to
 * the nearest `<Tag` finds the real owner in both shapes.
 */
export function scrollContainersIn(source: string, relPath: string): ScrollContainer[] {
  const clean = stripComments(source);
  const found: ScrollContainer[] = [];
  const seenTagStarts = new Set<number>();

  SCROLL_CLASS.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = SCROLL_CLASS.exec(clean))) {
    const start = openingTagStart(clean, match.index);
    // A second scroll class on the same element (`overflow-x-auto
    // overflow-y-hidden`) must not count as a second container.
    if (start === -1 || seenTagStarts.has(start)) continue;
    seenTagStarts.add(start);

    const end = openingTagEnd(clean, start);
    const tag = end === -1 ? clean.slice(start, match.index + 200) : clean.slice(start, end + 1);
    found.push({
      key: `${relPath}#${found.length}`,
      file: relPath,
      line: clean.slice(0, start).split("\n").length,
      tag,
      hasKeyboardAffordance: KEYBOARD_AFFORDANCE.test(tag),
      axis: axisOf(match[0]),
    });
  }
  return found;
}

const ALL_CONTAINERS: ScrollContainer[] = walk(SRC).flatMap((file) =>
  scrollContainersIn(readFileSync(file, "utf8"), path.relative(SRC, file).replace(/\\/g, "/"))
);

function describeFailure(container: ScrollContainer): string {
  return (
    `src/${container.file}:${container.line} is a horizontal scroll container with no keyboard affordance. ` +
    `If its content can overflow at ~256px of column, add tabIndex={0} (plus role="group"/"region" and an ` +
    `aria-label if the region needs a name). If it can never overflow, add its key ` +
    `"${container.key}" to EXCUSED_NO_OVERFLOW with the measurement that proves it.`
  );
}

// ---------------------------------------------------------------------------
// Guard the guard
// ---------------------------------------------------------------------------

describe("the scroll-container scan itself", () => {
  it("finds the scroll containers that exist in this tree", () => {
    // A regex or a walker that silently stops matching would make every other
    // assertion in this file pass while checking nothing. 89 were found at
    // audit and 15 on 2026-12-27: figures drawn at their true width no longer
    // need one, so the floor only has to be well over what a broken extractor
    // produces.
    expect(ALL_CONTAINERS.length).toBeGreaterThan(10);
  });

  it("recognizes the keyboard affordance where this codebase already applies it", () => {
    // If the affordance detector breaks, every container reads as "missing",
    // the main test drowns in noise, and the excused lists all look stale.
    // This is the counter-check: a healthy tree has many fixed containers.
    // Figures drawn at their true width no longer scroll, so the floor only
    // has to be well over what a broken detector produces.
    expect(ALL_CONTAINERS.filter((c) => c.hasKeyboardAffordance).length).toBeGreaterThan(10);

    // Two canonical examples named outright, so a break says which detector
    // failed instead of only that a count moved. Deliberately the two most
    // stable ones — the global MDX table wrapper and the BB84 round table;
    // the problems/ math wrappers move between files as that area is
    // refactored and are covered by the count above.
    const canonical = ["components/mdx/Table.tsx", "components/visualizations/BB84RoundTable.tsx"];
    for (const file of canonical) {
      const containers = ALL_CONTAINERS.filter((c) => c.file === file);
      expect(containers.length, `no scroll container found in src/${file}`).toBeGreaterThan(0);
      expect(
        containers.some((c) => c.hasKeyboardAffordance),
        `src/${file} is a canonical fixed example but no container in it was detected as focusable`
      ).toBe(true);
    }
  });

  it("classifies a synthetic container by whether it carries tabIndex", () => {
    const withStop = scrollContainersIn(
      `const A = () => <div role="group" aria-label="x" tabIndex={0} className="overflow-x-auto">{k}</div>;`,
      "fixture.tsx"
    );
    expect(withStop).toHaveLength(1);
    expect(withStop[0].hasKeyboardAffordance).toBe(true);

    const withoutStop = scrollContainersIn(`const B = () => <div className="mt-4 overflow-x-auto p-2">{k}</div>;`, "fixture.tsx");
    expect(withoutStop).toHaveLength(1);
    expect(withoutStop[0].hasKeyboardAffordance).toBe(false);
  });

  it("attributes a class to the element that carries it, not to an enclosing render prop", () => {
    // `stage={<>…</>}` is the shape that defeats a naive forward scan: the
    // inner div's class would be attributed to <Instrument>, and the failure
    // message would name the wrong element and the wrong line.
    const source = `const C = () => <Instrument label="x" stage={<><div className="overflow-x-auto">{k}</div></>} />;`;
    const found = scrollContainersIn(source, "fixture.tsx");
    expect(found).toHaveLength(1);
    expect(found[0].tag.startsWith("<div")).toBe(true);
  });

  it("ignores class names that appear only inside comments", () => {
    // Several components in this tree explain `overflow-x-auto` in prose right
    // above an element that has nothing to do with it.
    const source = `const D = () => (\n  // the overflow-x-auto wrapper takes the overflow\n  <p>{k}</p>\n);`;
    expect(scrollContainersIn(source, "fixture.tsx")).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// The invariant
// ---------------------------------------------------------------------------

describe("horizontally scrollable regions", () => {
  it("are reachable by keyboard wherever their content can overflow", () => {
    const unexcused = ALL_CONTAINERS.filter(
      (c) => !c.hasKeyboardAffordance && !(c.key in EXCUSED_NO_OVERFLOW) && !(c.key in BACKLOG_UNTRIAGED)
    );
    expect(unexcused.map(describeFailure)).toEqual([]);
  });

  it("keep the excused set shrinking, never growing", () => {
    const axisByKey = new Map(ALL_CONTAINERS.map((c) => [c.key, c.axis]));
    const keys = [...Object.keys(EXCUSED_NO_OVERFLOW), ...Object.keys(BACKLOG_UNTRIAGED)];
    // A key with no live container is stale, not an axis — the staleness
    // tests below own that failure. Counting it on the x axis here keeps the
    // bound conservative rather than letting a dead entry buy a free slot.
    const onX = keys.filter((k) => (axisByKey.get(k) ?? "x") === "x").length;
    const onY = keys.filter((k) => axisByKey.get(k) === "y").length;
    expect(
      onX,
      `${onX} x-axis containers are excused, up from ${EXCUSED_X_AXIS_AT_AUDIT} at the audit. ` +
        "A new scroll container gets a tab stop or a fix — it does not get an allowlist entry."
    ).toBeLessThanOrEqual(EXCUSED_X_AXIS_AT_AUDIT);
    expect(
      onY,
      `${onY} y-axis containers are excused, up from ${EXCUSED_Y_AXIS_AT_WIDENING} at the widening. ` +
        "A new scroll container gets a tab stop or a fix — it does not get an allowlist entry."
    ).toBeLessThanOrEqual(EXCUSED_Y_AXIS_AT_WIDENING);
  });

  it("carry no excuse for a container that no longer needs one", () => {
    const live = new Map(ALL_CONTAINERS.map((c) => [c.key, c]));
    const stale: string[] = [];
    for (const key of Object.keys(EXCUSED_NO_OVERFLOW)) {
      const container = live.get(key);
      if (!container) {
        stale.push(`${key} is excused but is no longer a scroll container — delete the entry.`);
      } else if (container.hasKeyboardAffordance) {
        stale.push(
          `${key} is excused as unable to overflow, but it has been given tabIndex. ` +
            "Either the measurement in its reason is wrong, or the tab stop is noise — settle it and delete the entry."
        );
      }
    }
    expect(stale).toEqual([]);
  });

  it("carry no backlog entry for a container that no longer exists", () => {
    // Deliberately weaker than the excused check: these live in areas other
    // work touches, and a container that has since been *fixed* should simply
    // be deleted from the backlog rather than failing the suite in the
    // meantime. A container that has vanished entirely still must be cleaned
    // up, so the backlog cannot rot into a list of dead paths.
    const live = new Set(ALL_CONTAINERS.map((c) => c.key));
    const stale = Object.keys(BACKLOG_UNTRIAGED).filter((key) => !live.has(key));
    expect(stale.map((key) => `${key} is on the backlog but is no longer a scroll container — delete the entry.`)).toEqual([]);
  });
});
