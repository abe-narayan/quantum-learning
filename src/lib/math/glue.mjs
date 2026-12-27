/**
 * Keeping punctuation beside an inline formula. Chrome breaks a line between
 * `<math>` and the character next to it even across a word joiner, so the
 * character has to move inside one `white-space: nowrap` span with the formula.
 *
 * No renderer in here: client code may import it.
 */

const OPENING = /[([“‘]+$/;
const CLOSING = /^[.,;:!?)\]’”]+/;

/** An unbreakable piece with more glyphs than this may not fit a phone's
 *  column, so it is marked to take its own line there and scroll. */
const UNBREAKABLE = 26;

/**
 * Splits the punctuation that touches a formula off its neighbouring text.
 * @param {string} previous
 * @param {string} next
 */
export function takePunctuation(previous = "", next = "") {
  const before = previous.match(OPENING)?.[0] ?? "";
  const after = next.match(CLOSING)?.[0] ?? "";
  return { previous: previous.slice(0, previous.length - before.length), next: next.slice(after.length), before, after };
}

/**
 * The pieces of one inline formula, with a line break allowed between any two.
 * @param {string[]} pieces
 */
export function joinPieces(pieces, before = "", after = "") {
  return pieces
    .map((piece, index) => {
      const head = index === 0 ? before : "";
      const tail = index === pieces.length - 1 ? after : "";
      const name = glyphs(piece) > UNBREAKABLE ? "math-wide math-scroll" : head || tail ? "math-glue" : "";
      return name ? `<span class="${name}">${head}${piece}${tail}</span>` : piece;
    })
    .join("<wbr>");
}

/**
 * Math typed as Unicode in a plain string must not break inside: not at a
 * spaced operator, and not after the bar of a ket, where Unicode allows it.
 * @param {string} text
 */
export const glueUnicodeMath = (text) =>
  text.replace(/ ([=≈≠≤≥∝+−×]) /g, "\u00a0$1\u00a0").replace(/\|(?=\S)/g, "|\u2060");

/** @param {string} markup */
export const glyphs = (markup) => [...markup.replace(/<[^>]+>/g, "")].length;
