/**
 * Turns the straight quotes lessons are typed with into curly ones at build
 * time: in prose, and in the string props that components print. Code, math and
 * HTML attributes are left alone. A ' after a lone capital or Greek letter is
 * a prime (H', ψ'), not an apostrophe.
 *
 * Loaded by absolute path from next.config.ts, and by vitest.config.mts.
 */

/** Props whose string value a component puts on the page. */
const PRINTED_PROPS = new Set([
  "annotation",
  "caption",
  "credit",
  "date",
  "description",
  "explanation",
  "footnote",
  "label",
  "place",
  "prompt",
  "question",
  "source",
  "title",
  "tryThisHint",
]);

/** JSX elements whose contents are typed characters. */
const VERBATIM = new Set(["code", "pre", "kbd", "samp", "script", "style"]);

/** A quote after nothing, a space, a bracket, a dash or another opening quote
 *  opens. Anywhere else it closes, or is an apostrophe. */
const OPENS_AFTER = /^$|[\s([{\u002D\u2013\u2014/\u201C\u2018"']/;

const PRIMED = /(?<!\p{L})[A-Z\u0391-\u03C9]$/u;
const LETTER = /\p{L}/u;

/**
 * @param {string} text
 * @param {string} [before] the character the text follows
 * @returns {string} the text with curly quotes; `$...$` math is not touched
 */
export function curlQuotes(text, before = "") {
  let previous = before;
  // Whether a single quote is waiting to be closed.
  let quoted = false;
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, index) => {
      if (index % 2 === 1) {
        previous = "$";
        return part;
      }
      let out = "";
      for (let i = 0; i < part.length; i += 1) {
        let char = part[i];
        if (char === '"') {
          char = OPENS_AFTER.test(previous) ? "\u201C" : "\u201D";
        } else if (char === "'") {
          const next = part[i + 1] ?? "";
          // '90s is an apostrophe although nothing precedes it.
          if (OPENS_AFTER.test(previous) && !/\d/.test(next)) {
            char = "\u2018";
            quoted = true;
          } else if (!quoted && !LETTER.test(next) && PRIMED.test(out)) {
            char = "\u2032";
          } else {
            char = "\u2019";
            if (!LETTER.test(next)) quoted = false;
          }
        }
        out += char;
        previous = char;
      }
      return out;
    })
    .join("");
}

/** `options={[{ label: "…" }]}` is printed too, and arrives as code. */
function curlLabels(node) {
  if (!node || typeof node !== "object") return;
  if (node.type === "Property" && node.key.name === "label" && typeof node.value.value === "string") {
    node.value.value = curlQuotes(node.value.value);
    node.value.raw = JSON.stringify(node.value.value);
    return;
  }
  for (const child of Object.values(node)) curlLabels(child);
}

/** Text whose quotes pair up only within itself. */
const BLOCKS = new Set(["paragraph", "heading", "tableCell", "mdxJsxFlowElement"]);

function visit(node, state) {
  if (node.type === "text") {
    node.value = curlQuotes(node.value, state.previous);
    state.previous = node.value.at(-1) ?? state.previous;
    return;
  }
  if (node.type === "inlineCode" || node.type === "inlineMath" || node.type === "mdxTextExpression") {
    state.previous = "x";
    return;
  }
  if (node.type === "break") state.previous = " ";

  if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
    if (VERBATIM.has(node.name)) {
      state.previous = "x";
      return;
    }
    // Components only: `title` on an HTML element is an attribute.
    if (/^[A-Z]/.test(node.name ?? "")) {
      for (const attribute of node.attributes) {
        if (PRINTED_PROPS.has(attribute.name) && typeof attribute.value === "string") {
          attribute.value = curlQuotes(attribute.value);
        }
        if (attribute.name === "options") curlLabels(attribute.value?.data?.estree);
      }
    }
  }

  const block = BLOCKS.has(node.type);
  if (block) state.previous = "";
  for (const child of node.children ?? []) visit(child, state);
  if (block) state.previous = "";
}

export default function remarkCurlyQuotes() {
  return (tree) => visit(tree, { previous: "" });
}
