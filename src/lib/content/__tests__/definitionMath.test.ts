import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GlossaryPage from "@/app/glossary/page";
import MapPage from "@/app/map/page";
import { SelectedConcept } from "@/components/map/SelectedConcept";
import { Term } from "@/components/mdx/Term";
import { splitMathSegments } from "@/components/problems/mathRuns";
import { renderMath } from "@/lib/math/renderMath.mjs";
import { buildSearchIndex } from "@/lib/search";
import { CONCEPT_NODES } from "../concepts";
import { definitionPreview, renderDefinition } from "../definitionMath";
import { DEFINITION_MATHML } from "../definitionMathTable";
import { GLOSSARY_TERMS } from "../glossary";
import { plainMath } from "../plainMath";

/**
 * Definitions and shorts write mathematics as `$...$` LaTeX, which every
 * surface either typesets on the server or writes out with `plainMath`.
 */
const AUTHORED: [string, string][] = [
  ...CONCEPT_NODES.map((node): [string, string] => [`concept ${node.id}`, node.definition]),
  ...GLOSSARY_TERMS.map((term): [string, string] => [`term ${term.id}`, term.definition]),
  ...GLOSSARY_TERMS.filter((term) => term.short).map((term): [string, string] => [
    `short ${term.id}`,
    term.short!,
  ]),
];

const mathIn = (text: string) =>
  splitMathSegments(text)
    .filter((segment) => segment.math)
    .map((segment) => segment.source.slice(1, -1));

/**
 * Anything that is math source rather than English when it sits in prose: a
 * stray delimiter or TeX character, a relation, Greek, a ket, an operator, a
 * raised or lowered character, a hat or bar on a letter, or a function call.
 */
const MATH_IN_PROSE =
  /[$\\^_{}|=<>\u0370-\u03FF⟨⟩‖√†⊗⊕≤≥≡≈∝→↔⊂⊆±−×·ℏℓℤ𝔽∑∫∞½¼\u00B2\u00B3\u00B9\u2070-\u209F\u1D62-\u1D6A\u02B3\u02E3\u2C7C\u0302\u0303\u0304\u20D7]|\b[A-Za-z]\(/u;

describe("math in definitions", () => {
  it("has definitions to check", () => {
    expect(AUTHORED.length).toBeGreaterThan(300);
    expect(AUTHORED.filter(([, text]) => mathIn(text).length > 0).length).toBeGreaterThan(80);
  });

  it("keeps all math source inside $...$", () => {
    const offenders = AUTHORED.flatMap(([id, text]) => {
      const prose = text.replace(/\$[^$]+\$/g, " ").normalize("NFD");
      const found = MATH_IN_PROSE.exec(prose);
      return found ? [`${id}: ${prose.slice(Math.max(0, found.index - 20), found.index + 20)}`] : [];
    });
    expect(offenders).toEqual([]);
  });

  it("leaves no variable standing bare in prose", () => {
    // "a unitary U", "f is 2-to-1": nothing in such a letter looks like TeX.
    // A lower-case letter on its own is a variable unless it is the article. A
    // capital is one when the same entry's math uses it, which leaves gate
    // names such as "the T gate" and upright names such as the class P alone.
    const offenders = AUTHORED.flatMap(([id, text]) => {
      const math = mathIn(text).join(" ").replace(/\\(text|mathrm)\{[^}]*\}|\\[A-Za-z]+/g, " ");
      const letters = new Set(math.match(/[A-Z]/g));
      letters.delete("A");
      const prose = text.replace(/\$[^$]+\$/g, " § ");
      const alone = /(?<![A-Za-z0-9'’+.-])[B-Zb-z](?![A-Za-z0-9'’+-]|\.[a-z])/g;
      return [...prose.matchAll(alone)]
        .filter(([letter]) => letter === letter.toLowerCase() || letters.has(letter))
        .map((found) => `${id}: ${prose.slice(Math.max(0, found.index - 20), found.index + 20)}`);
    });
    expect(offenders).toEqual([]);
  });

  it("has no control character left by a single backslash in a string", () => {
    // "\rangle" is a carriage return and "angle"; "\theta" is a tab and "heta".
    const offenders = AUTHORED.filter(([, text]) => /[\u0000-\u001F]/.test(text)).map(([id]) => id);
    expect(offenders).toEqual([]);
  });

  it("writes Greek letters and brackets as commands, not as bare words", () => {
    // "\a" is not an escape, so a lost second backslash leaves "alpha".
    const bare =
      /(?<![\\A-Za-z])(alpha|beta|gamma|delta|Delta|lambda|sigma|rho|psi|phi|chi|mu|omega|Omega|rangle|langle|sqrt|sum|otimes|dagger|hbar|varepsilon|varphi)(?![A-Za-z])/;
    const offenders = AUTHORED.flatMap(([id, text]) =>
      mathIn(text)
        .filter((tex) => bare.test(tex.replace(/\\(text|mathrm)\{[^}]*\}/g, "")))
        .map((tex) => `${id}: ${tex}`)
    );
    expect(offenders).toEqual([]);
  });

  it("has every formula typeset in the generated table, as the renderer draws it now", () => {
    // `renderMath` throws on TeX that does not parse, so this also checks that.
    const stale = AUTHORED.flatMap(([, text]) => mathIn(text)).filter(
      (tex) => DEFINITION_MATHML[tex] !== renderMath(tex)
    );
    expect(stale, "run: node scripts/generate-search-index.mjs").toEqual([]);
  });

  it("can be written out in plain text for search and other text-only places", () => {
    const offenders = AUTHORED.flatMap(([id, text]) => {
      const plain = plainMath(text);
      return /[$\\]/.test(plain) ? [`${id}: ${plain}`] : [];
    });
    expect(offenders).toEqual([]);
  });
});

describe("math on the surfaces that show a definition", () => {
  const shown = (element: ReactNode) => renderToStaticMarkup(element);

  it("/glossary typesets it", async () => {
    const html = shown(await GlossaryPage());
    expect(html).toContain("<math");
    expect(html).not.toContain("$");
  });

  it("/map typesets it in the list", async () => {
    const html = shown(await MapPage());
    expect(html).toContain("<math");
    expect(html).not.toContain("$");
  });

  it("the map's strip for a chosen concept shows what it is handed, typeset", () => {
    const node = CONCEPT_NODES.find((candidate) => candidate.id === "density-matrices")!;
    const concept = {
      id: node.id,
      name: node.title,
      title: node.title,
      track: "",
      step: 1,
      x: 0,
      top: 0,
      width: 0,
      definition: renderDefinition(node.definition),
      needs: [],
      route: [],
      leadsTo: [],
      lessons: [],
    };
    const html = shown(
      createElement(SelectedConcept, {
        concept,
        concepts: new Map([[concept.id, concept]]),
        onChoose: () => {},
        onClose: () => {},
      })
    );
    expect(html).toContain("<math");
    expect(html).not.toContain("$");
  });

  it("the term popover typesets every entry", () => {
    const raw = GLOSSARY_TERMS.filter((term) =>
      // `Term` requires children, which only the props object can type-check.
      // eslint-disable-next-line react/no-children-prop
      shown(createElement(Term, { id: term.id, children: "word" })).includes("$")
    ).map((term) => term.id);
    expect(raw).toEqual([]);
  });

  it("a formula missing from the table prints as plain text, never as TeX", () => {
    expect(renderDefinition("the ket $\\psi_9$ here")[1]).toEqual({ text: "ψ₉" });
  });

  it("search rows carry plain text, or markup where plain text would show source", () => {
    const entries = buildSearchIndex([], [], [], GLOSSARY_TERMS).filter((e) => e.type === "term");
    expect(entries).toHaveLength(GLOSSARY_TERMS.length);
    expect(entries.filter((entry) => /[$\\]/.test(entry.description))).toEqual([]);

    const previews = GLOSSARY_TERMS.flatMap((term) => definitionPreview(term.definition) ?? []);
    expect(previews.length).toBeGreaterThan(0);
    for (const html of previews) {
      expect(html).toContain("<math");
      expect(html).not.toContain("$");
      expect(html).not.toContain("annotation");
    }
  });
});
