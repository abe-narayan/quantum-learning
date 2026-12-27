import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * ============================================================
 * The 44px hit area in the site chrome
 * ============================================================
 * Every link and button in the bar, the menus, search, the footer and the
 * theme switch is a box at least 44px (2.75rem, `h-11`) tall. A browser
 * measures that; this pins the classes that give it, because a control that
 * dropped them reads the same in review as one that never had them.
 *
 * It has grown past the chrome, because the same question is un-askable of
 * source anywhere it is asked: the breadcrumbs
 * and the glossary's alphabet are pinned below too.
 */

const read = (path: string) => readFileSync(resolve(import.meta.dirname, path), "utf8");
const NAVBAR = read("../Navbar.tsx");
const FOOTER = read("../Footer.tsx");
const THEME_SWITCH = read("../ThemeSwitch.tsx");
// The dialog, and the results it shares with /search.
const SEARCH = read("../../search/SearchOverlay.tsx") + read("../../search/SearchResults.tsx");
const LESSON_LAYOUT = read("../../lessons/LessonLayout.tsx");
const PROBLEM_LAYOUT = read("../../problems/ProblemLayout.tsx");
const COURSE_PAGE = read("../../../app/courses/[slug]/page.tsx");
const GLOSSARY_CSS = read("../../../app/glossary/glossary.css");

/** The `<nav aria-label="Breadcrumb">…</nav>` block of a layout, source text. */
const breadcrumbOf = (source: string) => {
  const start = source.indexOf('<nav aria-label="Breadcrumb"');
  expect(start, "no breadcrumb nav in this file").toBeGreaterThan(-1);
  const end = source.indexOf("</nav>", start);
  expect(end, "unterminated breadcrumb nav").toBeGreaterThan(start);
  return source.slice(start, end);
};

/** The value of a `const NAME =` class string in a source file. */
const classes = (source: string, name: string) => {
  const match = source.match(new RegExp(`const ${name} =\\s*(?:cn\\()?\\s*"([^"]+)"`));
  expect(match, `no class string called ${name}`).not.toBeNull();
  return match![1].split(" ");
};

describe("the chrome's controls", () => {
  it("gives every bar link, menu trigger, Search and Menu a 44px box", () => {
    expect(classes(NAVBAR, "BAR_ITEM")).toContain("h-11");
    expect(classes(NAVBAR, "SIDE_ITEM")).toEqual(expect.arrayContaining(["h-11", "min-w-11"]));
    // Both kinds of item use the shared strings.
    expect(NAVBAR).toContain("cn(BAR_ITEM");
    expect(NAVBAR).toContain("className={SIDE_ITEM}");
    expect(NAVBAR).toContain("cn(SIDE_ITEM");
  });

  it("keeps both brand links at a 44px box", () => {
    for (const source of [NAVBAR, FOOTER]) {
      const brandLink = source.slice(source.indexOf('href="/"'), source.indexOf("<Wordmark"));
      expect(brandLink).toContain("min-h-11");
    }
  });

  it("keeps menu rows 52px and footer links a full 44px row", () => {
    expect(classes(NAVBAR, "SHEET_TOP")).toContain("min-h-13");
    // The compact menu's two kinds of row and the desktop menu's rows.
    expect(NAVBAR.match(/group relative -mx-2\.5[^"]*min-h-13/g)).toHaveLength(3);
    expect(FOOTER).toContain('className="flex h-11 items-center');
  });

  it("keeps the theme switch and the search page's controls at 44px", () => {
    expect(THEME_SWITCH).toContain("relative flex h-11 min-w-18");
    // The radio covers its whole segment, so the segment is the target.
    expect(THEME_SWITCH).toContain("absolute inset-0 m-0 size-full");
    // Close, the kind links (rail and compact row) and "Show all".
    expect(SEARCH).toContain('cn("h-11 min-w-11');
    expect(SEARCH).toContain("flex min-h-11 w-full items-center justify-between");
    expect(SEARCH).toContain('className="flex min-h-11 items-center gap-1.5"');
    expect(SEARCH).toContain("mt-1 min-h-11");
  });
});

describe("undersized targets outside the chrome", () => {
  it("keeps every breadcrumb crumb a 44px target on all three layouts", () => {
    // `.tech-label` is 11px, so a crumb with no box of its own measures 13px
    // tall, and `gap-y-1` leaves 4px between the rows this nav wraps into on a
    // phone. WCAG 2.5.8's spacing exception needs a 24px circle centred on an
    // undersized target to reach no other target; at 13 + 4 those circles
    // overlap, so there was no exception to fall back on and the three
    // breadcrumbs were an AA failure across 800+ pages, not merely a miss
    // against this codebase's stricter 44px floor.
    //
    // Checked as "every crumb that is a link has the box", not "the file
    // mentions min-h-11 somewhere", because the failure mode is one crumb
    // added later without it — which is exactly how `LessonLayout` and the
    // course page came to differ from `ProblemLayout`, which already had it.
    for (const [name, source] of [
      ["LessonLayout", LESSON_LAYOUT],
      ["ProblemLayout", PROBLEM_LAYOUT],
      ["courses/[slug]/page", COURSE_PAGE],
    ] as const) {
      const crumbs = breadcrumbOf(source);
      const links = crumbs.match(/<Link\b/g)?.length ?? 0;
      expect(links, `${name} breadcrumb has no links`).toBeGreaterThan(0);
      // An inline trail has no boxes. Padding makes its links 44px high, and the
      // rows of a phone must be 44px apart or the lower link covers the upper.
      if (/\[&_a\]:py-3\.5/.test(crumbs)) {
        expect(crumbs, `${name} breadcrumb rows overlap on a phone`).toContain("max-[700px]:leading-11");
        continue;
      }
      const boxed = crumbs.match(/min-h-11/g)?.length ?? 0;
      expect(boxed, `${name} has a breadcrumb link with no 44px box`).toBe(links);
    }
  });

  it("keeps the glossary's letters at 44x44 on a phone and 44x40 beside the list", () => {
    // Four to a row beside the list, where the pointer is a mouse and 40 high
    // clears the 24px minimum; seven to a row and 44 high under a thumb.
    expect(GLOSSARY_CSS).toContain("grid-template-columns: repeat(4, 44px)");
    expect(GLOSSARY_CSS).toMatch(/\.gl-az > \* \{[^}]*height: 40px/);
    expect(GLOSSARY_CSS).toMatch(/\.gl-az > \* \{\s*width: auto;\s*height: 44px/);
  });
});
