/**
 * Course and lesson metadata writes its mathematics as `$...$` LaTeX. HTML
 * surfaces render it with `components/ui/MathText`; everything that can only
 * show text (meta description, JSON-LD, share cards, the search index, the
 * client-side lists) goes through `plainMath`, which writes the same formula
 * out in Unicode.
 *
 * Only the notation those strings use is covered. An unknown command comes
 * through with its backslash, which `__tests__/metadataMath.test.ts` rejects,
 * so a new one is added here when a string first needs it.
 *
 * No imports: `scripts/generate-search-index.mjs` loads this under plain Node.
 */

/** Letters and names. A space after one of these only ends the command. */
const SYMBOLS: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε",
  theta: "θ", kappa: "κ", lambda: "λ", mu: "μ", pi: "π", rho: "ρ", sigma: "σ",
  tau: "τ", phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
  hbar: "ħ", ell: "ℓ", sum: "Σ", int: "∫", infty: "∞", dagger: "†",
  langle: "⟨", rangle: "⟩", "{": "{", "}": "}", "|": "‖",
};

/** Relations and operators. The author's spacing around these is kept. */
const OPERATORS: Record<string, string> = {
  le: "≤", ge: "≥", ne: "≠", approx: "≈", sim: "~", propto: "∝", equiv: "≡",
  to: "→", pm: "±", times: "×", cdot: "·", otimes: "⊗", oplus: "⊕",
  in: "∈", subset: "⊂", subseteq: "⊆", ldots: "…", mid: "|", bmod: "mod",
};

const FUNCTIONS = new Set(["cos", "sin", "tan", "exp", "log", "ln", "min", "max", "det", "Pr"]);

const ACCENTS: Record<string, string> = { hat: "\u0302", bar: "\u0304", tilde: "\u0303" };

const BLACKBOARD: Record<string, string> = { R: "ℝ", C: "ℂ", Z: "ℤ", N: "ℕ", F: "𝔽" };

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷",
  "8": "⁸", "9": "⁹", "+": "⁺", "−": "⁻", "(": "⁽", ")": "⁾", m: "ᵐ", n: "ⁿ", x: "ˣ",
};

const SUBSCRIPT: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇",
  "8": "₈", "9": "₉", "+": "₊", "−": "₋", "=": "₌", a: "ₐ", i: "ᵢ", j: "ⱼ",
  k: "ₖ", l: "ₗ", m: "ₘ", n: "ₙ",
};

/** One argument starting at `at`: a `{...}` group, a command, or a character. */
function argument(tex: string, at: number): { body: string; end: number } {
  let i = at;
  while (tex[i] === " ") i += 1;
  if (tex[i] === "{") {
    let depth = 0;
    for (let j = i; j < tex.length; j += 1) {
      if (tex[j] === "\\") j += 1;
      else if (tex[j] === "{") depth += 1;
      else if (tex[j] === "}" && --depth === 0) return { body: tex.slice(i + 1, j), end: j + 1 };
    }
  }
  const command = /^\\([A-Za-z]+|.)/.exec(tex.slice(i));
  const body = command ? command[0] : (tex[i] ?? "");
  return { body, end: i + body.length };
}

/** A sub- or superscript in Unicode where every character has a form. */
function script(mark: "^" | "_", body: string): string {
  const text = convert(body);
  // A word subscript (`p_{\text{th}}`) stays a word.
  const isWord = /^\\(text|mathrm)\b/.test(body);
  const table = mark === "^" ? SUPERSCRIPT : SUBSCRIPT;
  const chars = Array.from(text);
  if (!isWord && chars.every((c) => c in table)) return chars.map((c) => table[c]).join("");
  // U†, J± and H^⊗n are how these are written without a second line.
  if (mark === "^" && (text === "†" || text === "′")) return text;
  if (mark === "_" && text === "±") return text;
  // Components are typed bare (Lx, Rz): y and z have no subscript form.
  if (mark === "_" && /^[xyz]$/.test(text)) return text;
  return chars.length > 1 && !isWord && !text.startsWith("⊗") ? `${mark}(${text})` : `${mark}${text}`;
}

function convert(tex: string): string {
  let out = "";
  let i = 0;
  while (i < tex.length) {
    const char = tex[i];
    if (char === "\\") {
      const name = /^\\([A-Za-z]+|.)/.exec(tex.slice(i))![1];
      i += 1 + name.length;
      if (name in SYMBOLS) {
        out += SYMBOLS[name];
        const next = /^ (?:\\([A-Za-z]+)|[A-Za-z0-9])/.exec(tex.slice(i));
        if (next && (next[1] === undefined || next[1] in SYMBOLS)) i += 1;
      } else if (name in OPERATORS) {
        // `r\times p` is "r×p": a space only after would be lopsided.
        if (!out.endsWith(" ") && tex[i] === " ") i += 1;
        out += OPERATORS[name];
      } else if (FUNCTIONS.has(name)) {
        out += name;
        if (/^(\\(?!left|right)|[A-Za-z0-9])/.test(tex.slice(i).trimStart())) {
          out += " ";
          while (tex[i] === " ") i += 1;
        }
      } else if (name in ACCENTS || ["sqrt", "text", "operatorname", "mathrm", "mathsf", "mathbb"].includes(name)) {
        const { body, end } = argument(tex, i);
        i = end;
        const inner = name === "text" || name === "operatorname" ? body : convert(body);
        if (name in ACCENTS) out += inner + ACCENTS[name];
        else if (name === "sqrt") out += Array.from(inner).length > 1 ? `√(${inner})` : `√${inner}`;
        else if (name === "mathbb") out += BLACKBOARD[inner] ?? inner;
        else out += inner;
      } else if (name === "," || name === ";" || name === " ") {
        out += " ";
      } else if (name !== "!" && name !== "left" && name !== "right") {
        out += `\\${name}`;
      }
    } else if (char === "^" || char === "_") {
      const { body, end } = argument(tex, i + 1);
      i = end;
      // A sum over x is the one place a bare x would read as a product.
      out += char === "_" && body === "x" && out.endsWith("Σ") ? "ₓ" : script(char, body);
    } else if (char === "{") {
      const { body, end } = argument(tex, i);
      i = end;
      out += convert(body);
    } else {
      out += char === "-" ? "−" : char === "'" ? "′" : char;
      i += 1;
    }
  }
  return out;
}

/** `text` with every `$...$` segment written out in Unicode. */
export function plainMath(text: string): string {
  return text.replace(/\$([^$]+)\$/g, (_, tex: string) => convert(tex));
}
