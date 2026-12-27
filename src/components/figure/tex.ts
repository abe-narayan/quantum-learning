/**
 * A very small TeX-like reader for math inside an SVG. It takes Unicode input
 * with `_` and `^` for scripts ("|ψ⟩", "V_0", "p̂", "e^{iθ}") and nothing else:
 * no backslash commands. Letters are italic; digits, brackets, operators,
 * capital Greek and function names are upright.
 */
export type TexRun = {
  text: string;
  italic: boolean;
  /** Baseline offset in ems of the base size, positive downward. */
  shift: number;
  /** Size relative to the base. */
  scale: number;
};

const SUBSCRIPT_SHIFT = 0.22;
const SUPERSCRIPT_SHIFT = -0.4;
const SCRIPT_SCALE = 0.72;
const UPRIGHT_WORD = /^(?:sin|cos|tan|exp|log|ln|max|min|Re|Im)(?![A-Za-z])/;
const ITALIC = /^[A-Za-zα-ωϑϕϖϱϵ]/;

export function parseTex(source: string): TexRun[] {
  // Decomposed, so an accented letter is a letter followed by its mark.
  const s = source.normalize("NFD");
  const runs: TexRun[] = [];
  let i = 0;

  function atom(shift: number, scale: number) {
    const word = UPRIGHT_WORD.exec(s.slice(i))?.[0];
    // One character with its combining marks, which must share a tspan.
    const text = word ?? /^.\p{M}*/su.exec(s.slice(i))![0];
    i += text.length;
    const italic = !word && ITALIC.test(text);
    const shown = text === "-" ? "−" : text;
    const last = runs[runs.length - 1];
    if (last && last.italic === italic && last.shift === shift && last.scale === scale) last.text += shown;
    else runs.push({ text: shown, italic, shift, scale });
  }

  function sequence(shift: number, scale: number, braced: boolean) {
    while (i < s.length) {
      const c = s[i];
      if (braced && c === "}") {
        i += 1;
        return;
      }
      if (c !== "_" && c !== "^") {
        atom(shift, scale);
        continue;
      }
      i += 1;
      const next = shift + (c === "_" ? SUBSCRIPT_SHIFT : SUPERSCRIPT_SHIFT) * scale;
      if (s[i] === "{") {
        i += 1;
        sequence(next, scale * SCRIPT_SCALE, true);
      } else if (i < s.length) {
        atom(next, scale * SCRIPT_SCALE);
      }
    }
  }

  sequence(0, 1, false);
  return runs;
}
