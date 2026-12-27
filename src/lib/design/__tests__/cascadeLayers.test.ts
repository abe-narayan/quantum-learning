import { describe, expect, it } from "vitest";
import { readGlobalsCss } from "./cssTokens";

/**
 * ============================================================
 * Cascade-layer discipline
 * ============================================================
 * `@import "tailwindcss"` establishes `@layer theme, base, components,
 * utilities;`. In the CSS cascade, unlayered rules beat every layered rule,
 * regardless of specificity or source order. So a bare `.foo { color: x }` in
 * globals.css outranks every Tailwind utility, including one deliberately
 * composed with it in the same `class` attribute. That has shipped silently
 * several times, so every rule in the stylesheet sits in a layer and there are
 * no exceptions.
 *
 * The extractor works on whole rules, not on class names. A guard that only
 * looked for `.class` missed live bugs written as `:focus-visible`, as
 * `h3[id$="-heading"]` and as attribute selectors. It reads the selector as
 * the text after the last top-level `;`, so the `@import` lines cannot swallow
 * the first rule, and it descends into `@media`, whose rules are just as
 * unlayered. A rule that sets only custom properties competes with no utility
 * and is not reported.
 */

const GLOBALS_CSS = readGlobalsCss();

/** Strips every `@layer ... { ... }` block so what remains is unlayered. */
function unlayeredCss(css: string): string {
  let out = "";
  let index = 0;

  while (index < css.length) {
    const layerAt = css.indexOf("@layer", index);
    if (layerAt === -1) {
      out += css.slice(index);
      break;
    }

    const brace = css.indexOf("{", layerAt);
    const semicolon = css.indexOf(";", layerAt);
    // `@layer a, b, c;` is a declaration, not a block. Nothing to strip.
    if (semicolon !== -1 && (brace === -1 || semicolon < brace)) {
      out += css.slice(index, semicolon + 1);
      index = semicolon + 1;
      continue;
    }
    if (brace === -1) {
      out += css.slice(index);
      break;
    }

    out += css.slice(index, layerAt);

    let depth = 0;
    let cursor = brace;
    for (; cursor < css.length; cursor += 1) {
      if (css[cursor] === "{") depth += 1;
      else if (css[cursor] === "}") {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    index = cursor + 1;
  }

  return out;
}

type CssRule = {
  /** Normalized selector text, whitespace collapsed. */
  selector: string;
  /** The at-rule preludes this rule sits inside, outermost first. */
  context: string[];
  /** Property names declared directly on this rule (not in nested blocks). */
  properties: string[];
};

/** Collapses whitespace so `html,\n  body` and `html, body` are one key. */
function normalize(text: string): string {
  return text.trim().replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ");
}

/** Property names declared directly in a rule body, ignoring nested blocks. */
function declaredProperties(body: string): string[] {
  const properties: string[] = [];
  let depth = 0;
  let buffer = "";

  const flush = () => {
    const match = buffer.match(/^\s*([-\w]+)\s*:/);
    if (match) properties.push(match[1]);
    buffer = "";
  };

  for (let i = 0; i < body.length; i += 1) {
    const char = body[i];
    if (char === "{") {
      depth += 1;
      buffer = "";
    } else if (char === "}") {
      depth -= 1;
      buffer = "";
    } else if (depth > 0) {
      continue;
    } else if (char === ";") {
      flush();
    } else {
      buffer += char;
    }
  }
  flush();

  return properties;
}

/**
 * Every style rule in `css`, at any at-rule depth, with the at-rule chain it
 * sits under. `@keyframes`, `@font-face`, `@property` and `@counter-style`
 * are not descended into: their contents are not selectors and cannot compete
 * with a utility.
 */
function rulesIn(css: string, context: string[] = []): CssRule[] {
  const rules: CssRule[] = [];
  let depth = 0;
  let start = 0;
  let openAt = -1;

  for (let i = 0; i < css.length; i += 1) {
    const char = css[i];
    if (char === "{") {
      if (depth === 0) openAt = i;
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        const raw = css.slice(start, openAt);
        const prelude = normalize(raw.slice(raw.lastIndexOf(";") + 1));
        const body = css.slice(openAt + 1, i);

        if (prelude.startsWith("@")) {
          if (!/^@(keyframes|font-face|property|counter-style)\b/.test(prelude)) {
            rules.push(...rulesIn(body, [...context, prelude]));
          }
        } else if (prelude) {
          rules.push({ selector: prelude, context, properties: declaredProperties(body) });
        }

        start = i + 1;
      }
      if (depth < 0) depth = 0;
    }
  }

  return rules;
}

/** Unlayered rules that declare something a Tailwind utility could also
 *  declare, named by at-rule path and selector. */
function utilityDefeatingRules(css: string): string[] {
  return rulesIn(unlayeredCss(css))
    .filter((rule) => rule.properties.some((property) => !property.startsWith("--")))
    .map((rule) => [...rule.context, rule.selector].join(" > "));
}

describe("cascade layers", () => {
  it("declares Tailwind's layer order (so `components` is a real layer)", () => {
    // Not literally in this file, it comes from `@import "tailwindcss"`, so
    // assert the import is present rather than the expansion.
    expect(GLOBALS_CSS).toContain('@import "tailwindcss"');
  });

  it("has no unlayered rule that can defeat a utility", () => {
    expect(
      utilityDefeatingRules(GLOBALS_CSS),
      "each of these outranks every Tailwind utility on the elements it matches. Move it into `@layer base` or `@layer components`",
    ).toEqual([]);
  });

  it("keeps the composable classes in the stylesheet it just checked", () => {
    // An empty or truncated globals.css would pass the test above.
    for (const selector of [".wrap", ".panel", ".prose", ".btn", ".rows", ".note"]) {
      expect(GLOBALS_CSS).toContain(selector);
    }
  });

  it("uses no CSS nesting, which this extractor deliberately does not follow", () => {
    // `rulesIn` treats a rule body as declarations and does not descend into a
    // nested style rule, so `body { & .foo { color: x } }` would hide `.foo`.
    // Teach it about nesting before using `&`.
    expect(GLOBALS_CSS, "add nesting support to `rulesIn` before using `&` here").not.toContain("&");
  });
});

/**
 * Does the extractor see what it claims to see? These are the shapes that
 * escaped an earlier version, written as CSS.
 */
const REGRESSION_FIXTURE = `
@import "tailwindcss";
@plugin "@tailwindcss/typography";

:root {
  color-scheme: dark;
  --depth-0: #05070c;
}

:focus-visible {
  outline: 2px solid var(--ink);
}

h3[id$="-heading"] {
  font-size: 0.75rem;
  letter-spacing: 0.08em;
}

[data-difficulty="master"] .prose p {
  margin-top: 1.1em;
}

[data-callout="note"] > p:first-child,
[data-callout="warning"] > p:first-child {
  font-family: var(--font-mono);
  text-transform: uppercase;
}

[data-tokens] {
  --accent: #d8a657;
}

@media (min-width: 48rem) {
  .card {
    padding: 2rem;
  }
}

@media print {
  body {
    background: white;
  }
}

@layer components {
  .panel {
    border: 1px solid var(--rule);
  }
}
`;

describe("cascade-layer extractor", () => {
  const found = utilityDefeatingRules(REGRESSION_FIXTURE);

  it.each([
    [":focus-visible", "a bare pseudo-class"],
    ['h3[id$="-heading"]', "an element plus an attribute-substring selector"],
    ['[data-difficulty="master"] .prose p', "an attribute selector with a descendant combinator"],
    [
      '[data-callout="note"] > p:first-child, [data-callout="warning"] > p:first-child',
      "a comma-separated child-combinator selector list",
    ],
    [":root", "the first rule in the file, once swallowed by the leading @import statements"],
    ["@media (min-width: 48rem) > .card", "a responsive media query"],
    ["@media print > body", "a print rule, which belongs in a layer like any other"],
  ])("sees %s (%s)", (selector) => {
    expect(found).toContain(selector);
  });

  it("does not report a token-only rule or a layered one", () => {
    // Pinned exactly, so a widening that starts flagging either fails here.
    expect(found).toHaveLength(7);
  });
});
