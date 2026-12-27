/* eslint-disable react/no-children-prop -- this is a raw `createElement` harness in a
   `.test.ts` file (vitest's `include` is `src/**\/*.test.ts`, and `.ts` files aren't
   parsed for JSX), and `Term`'s props type declares `children` as required, so
   `createElement`'s positional-children overload doesn't type-check here — passing
   `children` in the props object is the only way tsc accepts this call. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Term } from "@/components/mdx/Term";
import { RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { renderDefinition } from "@/lib/content/definitionMath";
import { GLOSSARY_TERMS } from "@/lib/content/glossary";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";

/**
 * `Term` is exercised for real across the lesson corpus by
 * `src/lib/content/__tests__/lessonRender.test.ts` once lesson authors adopt
 * it. These are the fast, component-local checks: the "fail loudly on a
 * mismatched id" contract (the whole point of addressing by id rather than
 * free-text title), and that a real id renders without throwing and carries
 * both the glossary definition and a link back to the full entry.
 */
/** The whole gloss as `Term` owes it to the reader: the entry's own words, with
 *  any `$...$` in them typeset rather than printed. */
function panelText(term: (typeof GLOSSARY_TERMS)[number]): string {
  const runs = renderDefinition(curlQuotes(term.short ?? term.definition));
  return renderToStaticMarkup(createElement(RenderedScrollableMathText, { runs }));
}

describe("Term", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("throws when id has no matching glossary entry, rather than rendering silently", () => {
    expect(() =>
      renderToStaticMarkup(createElement(Term, { id: "not-a-real-glossary-id", children: "some phrase" }))
    ).toThrow(/does not match any entry in GLOSSARY_TERMS/);
  });

  /**
   * The asymmetry is the whole point (see the component's "loud in dev,
   * survivable in prod" section). Authors are adding `<Term>` calls by hand
   * across 219 statically-generated lessons; one mistyped id should cost one
   * gloss, not the entire site's build. Dev and test still throw — that's the
   * test above, and `lessonRender.test.ts` — so this fallback is a backstop
   * that should never be reached, not a licence to ship bad ids.
   */
  describe("in a production build", () => {
    it("does not throw on an unknown id — it logs and renders the bare phrase", () => {
      vi.stubEnv("NODE_ENV", "production");
      const error = vi.spyOn(console, "error").mockImplementation(() => {});

      const html = renderToStaticMarkup(
        createElement(Term, { id: "not-a-real-glossary-id", children: "some phrase" })
      );

      expect(html).toContain("some phrase");
      expect(html).toContain('data-term-missing="not-a-real-glossary-id"');
      expect(error).toHaveBeenCalledTimes(1);
      expect(error.mock.calls[0][0]).toMatch(/does not match any entry in GLOSSARY_TERMS/);
    });

    it("degrades to plain text — no dangling checkbox, dfn or definition panel", () => {
      vi.stubEnv("NODE_ENV", "production");
      vi.spyOn(console, "error").mockImplementation(() => {});

      const html = renderToStaticMarkup(
        createElement(Term, { id: "not-a-real-glossary-id", children: "some phrase" })
      );

      // A gloss that can't resolve must not leave an orphan control behind in
      // the screen-reader forms list, nor a dotted underline promising a
      // definition that isn't there.
      expect(html).not.toContain('type="checkbox"');
      expect(html).not.toContain("<dfn");
      expect(html).not.toContain('role="definition"');
      expect(html).not.toContain("glossary definition");
    });

    it("still renders a valid id completely", () => {
      vi.stubEnv("NODE_ENV", "production");
      const term = GLOSSARY_TERMS[0];
      const html = renderToStaticMarkup(createElement(Term, { id: term.id, children: "the term" }));

      expect(html).toContain(panelText(term));
      expect(html).toContain('type="checkbox"');
    });
  });

  it("renders a real glossary id with its definition and a /glossary link, without throwing", () => {
    const term = GLOSSARY_TERMS[0];
    const html = renderToStaticMarkup(createElement(Term, { id: term.id, children: "the term" }));

    expect(html).toContain("the term");
    expect(html).toContain(panelText(term));
    expect(html).toContain(`/glossary#${term.id}`);
  });

  it("never renders a bare <details> (would silently split an enclosing <p>)", () => {
    const term = GLOSSARY_TERMS[0];
    const html = renderToStaticMarkup(createElement(Term, { id: term.id, children: "the term" }));
    expect(html).not.toContain("<details");
  });

  /**
   * The name and description. The control is named by the phrase alone, which
   * is hidden from reading order beside it, so that the sentence is heard once.
   * What it opens, and the canonical glossary title where the phrase differs,
   * are its description.
   *
   * Titles are matched against a plain-ASCII entry so the assertions compare
   * against literal HTML rather than fighting React's entity escaping.
   */
  const PLAIN_TITLE_TERM = GLOSSARY_TERMS.find((entry) => /^[A-Za-z0-9 ]+$/.test(entry.title));

  describe("accessible name", () => {
    it("is the phrase, read once", () => {
      const term = GLOSSARY_TERMS[0];
      const html = renderToStaticMarkup(createElement(Term, { id: term.id, children: "the term" }));
      const [, labelledby] = /type="checkbox"[^>]*aria-labelledby="([^"]+)"/.exec(html) ?? [];

      expect(html).toContain(`<dfn id="${labelledby}" aria-hidden="true" class="not-italic">the term</dfn>`);
    });

    it("describes the control with the canonical glossary title when the prose phrase differs", () => {
      expect(PLAIN_TITLE_TERM).toBeDefined();
      const term = PLAIN_TITLE_TERM!;
      const html = renderToStaticMarkup(
        createElement(Term, { id: term.id, children: "a phrase the author chose instead" })
      );

      expect(html).toContain(`${term.title}: glossary definition`);
      expect(html).toContain("a phrase the author chose instead");
    });

    it("does not repeat the title when the prose phrase already is the title", () => {
      expect(PLAIN_TITLE_TERM).toBeDefined();
      const term = PLAIN_TITLE_TERM!;
      // Lower-cased: prose almost never capitalises the way a glossary entry
      // does, and that must not count as a different phrase.
      const html = renderToStaticMarkup(
        createElement(Term, { id: term.id, children: term.title.toLowerCase() })
      );

      expect(html).toContain(">glossary definition<");
      expect(html).not.toContain(`${term.title}: glossary definition`);
    });

    it("falls back to including the title when children are not a plain string", () => {
      expect(PLAIN_TITLE_TERM).toBeDefined();
      const term = PLAIN_TITLE_TERM!;
      const html = renderToStaticMarkup(
        createElement(Term, {
          id: term.id,
          children: createElement("em", null, term.title.toLowerCase()),
        })
      );

      expect(html).toContain(`${term.title}: glossary definition`);
    });
  });

  describe("disclosure semantics", () => {
    it("exposes the phrase as a term and the panel as its definition", () => {
      const term = GLOSSARY_TERMS[0];
      const html = renderToStaticMarkup(createElement(Term, { id: term.id, children: "the term" }));

      expect(html).toContain("<dfn");
      expect(html).toContain('role="definition"');
    });

    it("stays a zero-JS native checkbox and never claims a state it cannot update", () => {
      const term = GLOSSARY_TERMS[0];
      const html = renderToStaticMarkup(createElement(Term, { id: term.id, children: "the term" }));

      expect(html).toContain('type="checkbox"');
      // Without scripts nothing can keep `aria-expanded` true to the box, and a
      // checkbox does not answer Enter as a button would. `TermKeys` adds the
      // role, the state and the key together once scripts run.
      expect(html).not.toContain("aria-expanded");
      expect(html).not.toContain('role="button"');
    });
  });
});
