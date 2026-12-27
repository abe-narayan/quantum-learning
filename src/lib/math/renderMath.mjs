/**
 * TeX to MathML, for every surface that renders on the server or at build time:
 * the MDX plugin, problem math, glossary and concept definitions, MathText and
 * QuantumStateDisplay. The browser draws the result with STIX Two Math
 * (app/fonts/SQMath.woff2) and downloads no renderer.
 *
 * Temml is a devDependency. No client component may reach this module
 * (lib/design/__tests__/clientBoundary.test.ts).
 *
 * Plain .mjs because next.config.ts loads the MDX plugin, and so this, by path.
 */
import temml from "temml";
import { glyphs, joinPieces } from "./glue.mjs";

/**
 * `\zero{…}` and `\one{…}` color a term that means outcome 0 or outcome 1.
 * `\term{id}{…}` names a term for a leader label (lib/math/LabeledEquation.tsx).
 */
const MACROS = {
  "\\zero": "\\class{u}{#1}",
  "\\one": "\\class{d}{#1}",
  "\\term": "\\id{#1}{#2}",
};

// TeX breaks a line only after a relation or a binary operator.
const BREAK = new Set("=≠≤≥<>≈≡∼≃≅∝→⟶⟹⟺⇒↦∈⊂⊆≪≫+−±∓×⋅⊗⊕∪∩");
/** An inline formula with more glyphs than this may break across lines. */
const LONG = 20;

/**
 * One inline formula is returned as one or more `<math>` elements joined by
 * `<wbr>`, because Chromium and Safari never break inside `<math>`. A display
 * formula is one `<math>`; the caller supplies the scrolling box around it.
 *
 * `before` and `after` are the brackets, quotes and punctuation that touch an
 * inline formula in the text (glue.mjs).
 *
 * Throws on TeX that does not parse.
 */
export function renderMath(tex, { display = false, before = "", after = "" } = {}) {
  const whole = parse(tex, display, "none").toMarkup();
  if (display) return whole;

  let pieces = [whole];
  if (glyphs(whole) > LONG) {
    const tree = parse(tex, false, "tex");
    const box = tree.children.length === 1 && !tree.children[0].type ? tree.children[0] : null;
    if (box) pieces = breakRows(box).map((row) => ((tree.children = [row]), tree.toMarkup()));
  }

  return joinPieces(pieces, before, after);
}

/** For authored strings rendered on request: a typo shows its source instead of
 *  failing the page. The corpus tests keep any such typo from shipping. */
export function renderMathOrSource(tex, options = {}) {
  try {
    return renderMath(tex, options);
  } catch {
    const source = tex.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return `${options.before ?? ""}<span class="math-error">${source}</span>${options.after ?? ""}`;
  }
}

// A sign or a spin arrow that is the whole label of a ket or bra is a name. As
// written it is spaced as a sum or a relation, and |+⟩ reads as three symbols.
const KET_NAME = /(?<=\|)(?:[+−-]|\\(?:up|down)arrow\s*)+(?=\\rangle)|(?<=\\langle\s*)(?:[+−-]|\\(?:up|down)arrow)(?=\s*\|)/g;

/** Source that Temml reads differently from TeX. */
const mend = (tex) =>
  tex
    // "digit, comma, digit" is one number to Temml, so the interval [0,1] would
    // print as the decimal 0,1. A thousands or decimal comma is written `{,}`.
    .replace(/(\d),(?=\d)/g, "$1,{}")
    // Temml's \! is an empty box, which would sit between the bar and the name.
    .replace(/(?<=\|)\\!(?=\\(?:up|down)arrow)/g, "")
    .replace(KET_NAME, (name) => name.replace(/\\[a-z]+|[^\s\\]/g, "{$&}"))

function parse(tex, displayMode, wrap) {
  const tree = temml.__renderToMathMLTree(mend(tex), {
    displayMode,
    wrap,
    trust: ({ command }) => command === "\\class" || command === "\\id",
    throwOnError: true,
    macros: { ...MACROS },
  });
  trimTrailingSpace(tree);
  polish(tree, displayMode);
  return tree;
}

/**
 * Temml's wrap:"tex" splits after every non-prefix `<mo>`, closing kets
 * included. Rows are joined back wherever TeX would not break.
 */
function breakRows(box) {
  const out = [];
  for (const row of box.children) {
    const previous = out[out.length - 1];
    const lone = row.children.length === 1 && row.children[0].type === "mo";
    if (previous && (lone || !BREAK.has(lastOperator(previous)))) previous.children.push(...row.children);
    else out.push(row);
  }
  return out;
}

function lastOperator(row) {
  const last = [...row.children].reverse().find((node) => node.type !== "mspace");
  return last?.type === "mo" ? last.children[0]?.text : null;
}

const textOf = (node) => node?.children?.[0]?.text;
const isNabla = (node) =>
  !!node &&
  ((node.type === "mo" && textOf(node) === "∇") || (/^m(sub|sup|subsup)$/.test(node.type) && isNabla(node.children[0])));

/** What Chromium, Firefox and Safari need from Temml's tree. */
function polish(node, display) {
  const children = node.children ?? [];
  // The invisible "apply function" operator gets no space, or Firefox puts a
  // second gap after sin, cos and ln.
  if (node.type === "mo" && textOf(node) === "\u2061") {
    Object.assign(node.attributes, { lspace: "0em", rspace: "0em" });
  }
  // \vec draws a full-size arrow. The combining arrow is as narrow as it looks.
  const accent = children[1];
  if (node.type === "mover" && textOf(accent) === "→" && accent.attributes.stretchy === "false") {
    accent.children[0].text = "\u20d7";
    accent.classes = [];
  }
  // A wide tilde has to be U+02DC, which Chromium stretches (sqmath.py).
  if (node.type === "mo" && node.attributes.stretchy === "true" && textOf(node) === "~") {
    node.children[0].text = "\u02dc";
  }
  // \boxed arrives with 3pt of padding in an inline style.
  if (node.style?.border) node.style.padding = display ? "10px 14px" : "1px 5px";
  // Temml takes a + or − after ∇² for a sign. It is a sum or a difference.
  let before = null;
  for (const child of children) {
    if (child.type === "mspace") continue;
    if (child.type === "mo" && child.attributes.form === "prefix" && /^[+−±∓]$/.test(textOf(child)) && isNabla(before)) {
      child.attributes.form = "infix";
    }
    before = child;
  }
  children.forEach((child) => polish(child, display));
  // A superscript is set from the top of its base, so on \vec L it flew level
  // with the arrow's tip and on \tilde A it ran into the tilde. TeX places it by
  // the letter alone.
  const base = children[0];
  const accented = base?.type === "mover" && base.children[1]?.attributes?.stretchy === "false";
  if (accented && (node.type === "msup" || node.type === "msubsup")) {
    const box = new base.constructor("mpadded", [base]);
    box.setAttribute("height", "0.7em");
    children[0] = box;
  }
}

/** An operator name with nothing after it, as in a sentence about `\arccos`,
 *  loses the space that would have set off its argument. */
function trimTrailingSpace(node) {
  const children = node.children ?? [];
  const last = children[children.length - 1];
  if (last?.type === "mspace") children.pop();
  else if (last && (last.type === "mrow" || !last.type)) trimTrailingSpace(last);
}
