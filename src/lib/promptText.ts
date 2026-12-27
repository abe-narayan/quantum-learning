/**
 * A problem prompt as plain Unicode text, for its meta description and JSON-LD.
 *
 * Prompts use more of LaTeX (fractions, matrices) than the course and lesson
 * strings `content/plainMath.ts` covers. An unknown command is left in with its
 * backslash, which `__tests__/metaDescriptions.test.ts` rejects, so a new one is
 * noticed rather than silently dropped.
 */

import { clampDescription } from "./pageMetadata";

const SYMBOLS: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", varepsilon: "ε", epsilon: "ε",
  zeta: "ζ", eta: "η", theta: "θ", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν",
  xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", varphi: "φ",
  chi: "χ", psi: "ψ", omega: "ω", Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ",
  Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω", hbar: "ħ", ell: "ℓ",
  infty: "∞", partial: "∂", nabla: "∇", sum: "Σ", prod: "Π", int: "∫",
  dagger: "†", prime: "′", circ: "∘", langle: "⟨", rangle: "⟩", cdot: "·",
  cdots: "⋯", ldots: "…", dots: "…", mid: "|", lvert: "|", rvert: "|",
  lVert: "‖", rVert: "‖", "|": "‖", "{": "{", "}": "}", "%": "%", "#": "#",
  ",": " ", ";": " ", ":": " ", " ": " ", quad: " ", qquad: " ", "!": "",
  uparrow: "↑", downarrow: "↓", Vert: "‖",
  left: "", right: "", big: "", Big: "", bigl: "", bigr: "", Bigl: "", Bigr: "",
  displaystyle: "",
};

/** Relations and binary operators, set off by spaces. */
const OPERATORS: Record<string, string> = {
  approx: "≈", equiv: "≡", ne: "≠", neq: "≠", ge: "≥", geq: "≥", le: "≤", leq: "≤",
  ll: "≪", gg: "≫", sim: "~", simeq: "≃", propto: "∝", in: "∈", subset: "⊂",
  cup: "∪", cap: "∩", to: "→", rightarrow: "→", longrightarrow: "→", mapsto: "↦",
  Rightarrow: "⇒", implies: "⇒", iff: "⇔", leftrightarrow: "↔", pm: "±", mp: "∓",
  times: "×", oplus: "⊕", otimes: "⊗",
};

const FUNCTIONS = new Set([
  "cos", "sin", "tan", "cot", "sec", "arccos", "arcsin", "arctan", "cosh", "sinh", "tanh",
  "exp", "log", "ln", "min", "max", "lim", "arg", "gcd", "det", "dim", "Pr", "Re", "Im",
]);
const ACCENTS: Record<string, string> = {
  hat: "\u0302", dot: "\u0307", bar: "\u0304", overline: "\u0304", tilde: "\u0303", vec: "\u20d7",
};
/** Commands that only change how their argument looks. */
const FONTS = new Set(["mathrm", "mathbf", "mathcal", "boldsymbol", "zero", "one"]);
const DOUBLE_STRUCK: Record<string, string> = { C: "ℂ", F: "𝔽", N: "ℕ", R: "ℝ", Z: "ℤ" };
type Scripts = Record<"^" | "_", Record<string, string>>;

/** The scripts every reader of the text gets: `spoken` knows how to say these. */
const PLAIN_SCRIPTS: Scripts = {
  "^": {
    "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷",
    "8": "⁸", "9": "⁹", "-": "⁻", "+": "⁺",
  },
  _: {
    "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇",
    "8": "₈", "9": "₉",
  },
};

/** Each character of `from`, mapped to the one in the same place in `to`. */
function pairs(from: string, to: string): Record<string, string> {
  const scripted = [...to];
  return Object.fromEntries([...from].map((c, k) => [c, scripted[k]]));
}

/** Adds the letters, brackets and signs Unicode has. For text that is only seen:
 *  a screen reader says many of these badly or not at all. */
const RICH_SCRIPTS: Scripts = {
  "^": {
    ...PLAIN_SCRIPTS["^"],
    ...pairs("abcdefghijklmnoprstuvwxyz−=()∘", "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ⁻⁼⁽⁾°"),
  },
  _: {
    ...PLAIN_SCRIPTS._,
    ...pairs("aehijklmnoprstuvx+-−=()", "ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ₊₋₋₌₍₎"),
  },
};

/** Whether one pair of brackets already encloses the whole of `s`. */
function isBracketed(s: string): boolean {
  if (!s.startsWith("(")) return false;
  for (let i = 0, depth = 0; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")" && --depth === 0) return i === s.length - 1;
  }
  return false;
}

function wrap(s: string): string {
  return isBracketed(s) || /^[\p{L}\p{M}\p{N}.√]+$/u.test(s) ? s : `(${s})`;
}

function script(mark: "^" | "_", value: string, scripts: Scripts): string {
  if (value === "†") return value;
  const table = scripts[mark];
  // TeX ignores spaces in math, so "i = 0" is written like "i=0".
  const chars = [...value.replace(/ /g, "")];
  if (chars.every((c) => c in table)) return chars.map((c) => table[c]).join("");
  // "e^iπ" would read as (e^i)π, so a longer exponent is always bracketed.
  if (mark === "^" && chars.length > 1 && !isBracketed(value)) return `^(${value})`;
  return mark + wrap(value);
}

function texToPlain(tex: string, scripts: Scripts): string {
  let i = 0;
  let out = "";

  const skipSpaces = () => {
    while (tex[i] === " ") i++;
  };

  /** The raw source of the `{...}` group, or the single token, at `i`. */
  function rawArgument(): string {
    skipSpaces();
    if (tex[i] !== "{") {
      const token = /^(\\([a-zA-Z]+|.)|.)/s.exec(tex.slice(i))?.[0] ?? "";
      i += token.length;
      return token;
    }
    const start = ++i;
    for (let depth = 1; i < tex.length; i++) {
      if (tex[i] === "\\") i++;
      else if (tex[i] === "{") depth++;
      else if (tex[i] === "}" && --depth === 0) return tex.slice(start, i++);
    }
    return tex.slice(start);
  }

  const argument = () => texToPlain(rawArgument(), scripts).trim();

  function matrix(): string {
    const env = rawArgument();
    const end = tex.indexOf(`\\end{${env}}`, i);
    const body = tex.slice(i, end);
    i = end + `\\end{${env}}`.length;
    const rows = body.split("\\\\").map((row) => row.split("&").map((cell) => texToPlain(cell, scripts).trim()).join(", "));
    return `[${rows.join("; ")}]`;
  }

  function command(): string {
    const name = /^([a-zA-Z]+|.)/s.exec(tex.slice(i))?.[0] ?? "";
    i += name.length;
    // TeX swallows the space that ends a command name.
    if (/^[a-zA-Z]/.test(name)) skipSpaces();

    if (name === "frac" || name === "tfrac" || name === "dfrac") {
      const top = argument();
      const fraction = `${wrap(top)}/${wrap(argument())}`;
      // "ħω/2Z" would read as ħω over 2Z, so a fraction times a letter is bracketed.
      const next = /^\s*(?:([a-zA-Z])|\\([a-zA-Z]+))/.exec(tex.slice(i));
      return next && /^\p{L}/u.test(next[1] ?? SYMBOLS[next[2]] ?? "") ? `(${fraction})` : fraction;
    }
    if (name === "sqrt") return `√${wrap(argument())}`;
    if (name === "text" || name === "operatorname") return rawArgument();
    if (FONTS.has(name)) return argument();
    if (name === "mathbb") {
      const letter = rawArgument();
      return DOUBLE_STRUCK[letter] ?? letter;
    }
    if (name in ACCENTS) return `${argument()}${ACCENTS[name]}`;
    if (name === "ket") return `|${argument()}⟩`;
    if (name === "bra") return `⟨${argument()}|`;
    if (name === "pmod") return ` (mod ${argument()})`;
    if (name === "bmod") return " mod ";
    if (name === "begin") return matrix();
    if (name in OPERATORS) return ` ${OPERATORS[name]} `;
    if (FUNCTIONS.has(name)) {
      // "k\tan" must not come out as the word "ktan".
      const lead = /[\p{L}\p{N}]$/u.test(out) ? " " : "";
      return /^[a-zA-Z\\]/.test(tex.slice(i)) ? `${lead}${name} ` : `${lead}${name}`;
    }
    return SYMBOLS[name] ?? `\\${name}`;
  }

  while (i < tex.length) {
    const c = tex[i];
    if (c === "\\") {
      i++;
      out += command();
      // TeX swallows the space after a command name; keep it before an operator.
      if (tex[i - 1] === " " && /^[=+<>-]\s/.test(tex.slice(i))) out += " ";
    } else if (c === "{") {
      out += texToPlain(rawArgument(), scripts);
    } else if (c === "^" || c === "_") {
      i++;
      out += script(c, argument(), scripts);
    } else {
      out += c === "~" ? " " : c;
      i++;
    }
  }
  return out;
}

export function promptToPlain(text: string, { richScripts = false } = {}): string {
  const scripts = richScripts ? RICH_SCRIPTS : PLAIN_SCRIPTS;
  return text
    .replace(/\$\$?([^$]+)\$\$?/g, (_, tex: string) => texToPlain(tex, scripts).trim())
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    // A few prompts write `e^{-iHt}` outside any math delimiters.
    .replace(/([\^_])\{([^{}]*)\}/g, (_, mark: "^" | "_", value: string) => script(mark, value, scripts))
    .replace(/\s+/g, " ")
    .trim();
}

/** A formula, in math delimiters or a braced script written without them. */
const FORMULA = /\$\$?[^$]+\$\$?|[^\s$]*[\^_]\{[^{}]*\}/g;

/** A script that had no Unicode form and is still spelled out. */
const SPELLED_SCRIPT = /[\^_]/;

/** A spelled-out script with its brackets, which reads as source. A bare "N_T" still reads. */
const RAW_SCRIPT = /[\^_]\(/;

/** Names the problem by its title and where it is from. */
function namedDescription(title: string, { lesson, course }: ProblemSource): string {
  const where = lesson ? ` from the lesson “${lesson}”` : course ? ` from the course ${course}` : "";
  return clampDescription(`A practice problem${where}: ${title}${/[.?!]$/.test(title) ? "" : "."}`);
}

/** The titles of the lesson and course a problem belongs to. */
type ProblemSource = { lesson?: string; course?: string };

/**
 * A very short prompt says little on its own, so it is led by the title. One
 * that would show a spelled-out script stops before that formula instead, if
 * enough of it is left to describe the problem. If not, and the script would
 * show with its brackets, the problem is named.
 */
export function problemDescription(title: string, prompt: string, source: ProblemSource): string {
  const read = (text: string) => promptToPlain(text, { richScripts: true });
  const plain = read(prompt);
  const description = clampDescription(plain.length < 40 ? `${title}: ${plain}` : plain);
  if (!SPELLED_SCRIPT.test(description)) return description;

  const formula = [...prompt.matchAll(FORMULA)].find((match) => SPELLED_SCRIPT.test(read(match[0])));
  const head = formula
    ? read(prompt.slice(0, formula.index))
        // The cut can fall inside bold text, or after a bracket or a hyphen.
        .replace(/\*\*/g, "")
        .replace(/[\s,;:([-]+$/, "")
    : "";
  if (head.length >= 70) return clampDescription(/[.?!]$/.test(head) ? head : `${head}…`);
  return RAW_SCRIPT.test(description) ? namedDescription(title, source) : description;
}
