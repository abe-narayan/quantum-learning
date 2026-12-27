/**
 * The `$...$` math in concept and glossary definitions, typeset for every
 * surface that shows one: `/glossary`, `/map`, the lesson term popover and the
 * search results. The browser draws the MathML itself.
 *
 * The MathML is looked up, not rendered. `Term` is compiled into all the lesson
 * pages through `mdx-components.tsx`, which may not reach a renderer
 * (`lib/design/__tests__/clientBoundary.test.ts`), so
 * `scripts/generate-search-index.mjs` renders every formula ahead of time into
 * `definitionMathTable.ts`. `__tests__/definitionMath.test.ts` fails when
 * that file is behind the text.
 *
 * Imports are relative: the generator loads this under plain Node.
 */
import { splitMathSegments, typesetRuns, type MathRuns } from "../../components/problems/mathRuns";
import { joinPieces } from "../math/glue.mjs";
import { DEFINITION_MATHML } from "./definitionMathTable";
import { plainMath } from "./plainMath";

/** A formula the generator has not seen yet prints as plain text, never TeX. */
export function renderDefinition(text: string): MathRuns {
  return typesetRuns(text, ({ source, wide }, { before, after }) => {
    const html = DEFINITION_MATHML[source.slice(1, -1)];
    if (!html) return { text: `${before}${plainMath(source)}${after}` };
    return { html: before || after ? joinPieces(html.split("<wbr>"), before, after) : html, wide };
  });
}

/** A search row clamps the description to a line or two; this fills the widest. */
const PREVIEW_CHARS = 120;

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * The first line of a definition as HTML, for a search result row, or
 * `undefined` when the plain description will do. It will for most: `ρ`, `|ψ⟩`
 * or `T₂` read correctly as characters. Markup is needed only where plain text
 * would have to fall back on `^` or `_`, and every reader of search downloads
 * each byte of it.
 */
export function definitionPreview(
  definition: string,
  /** Defaults to the glossary's table. The generator passes `renderMath`, which
   *  also covers the lesson and course descriptions it previews. */
  typeset: (tex: string) => string | undefined = (tex) => DEFINITION_MATHML[tex]
): string | undefined {
  let html = "";
  let length = 0;
  let needed = false;
  let cut = false;
  for (const segment of splitMathSegments(definition)) {
    if (length >= PREVIEW_CHARS) {
      cut = true;
      break;
    }
    if (segment.math) {
      const plain = plainMath(segment.source);
      needed ||= /[\^_]/.test(plain);
      html += typeset(segment.source.slice(1, -1)) ?? escapeHtml(plain);
      length += plain.length;
    } else {
      const text = segment.source.slice(0, PREVIEW_CHARS - length);
      cut ||= text.length < segment.source.length;
      html += escapeHtml(text);
      length += text.length;
    }
  }
  return needed ? html + (cut ? "…" : "") : undefined;
}
