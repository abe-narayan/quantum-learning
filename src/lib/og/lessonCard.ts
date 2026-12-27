import { getCourse, getPillar } from "@/lib/content/curriculum";
import { DIFFICULTY_LABEL, type LessonMetaWithSlug } from "@/lib/content/types";

/**
 * Pure helpers behind every lesson's share card. The route handler that draws
 * it is src/app/og/lessons/[...slug]/route.tsx; the lesson page points its
 * `openGraph.images` and `twitter.images` at `lessonCardPath`.
 *
 * Satori (`next/og`) draws with the Barlow files in `./fonts` and cannot run
 * KaTeX, so text reaching a card must be plain and made only of glyphs that
 * font has. Descriptions may hold `$...$` LaTeX and are not drawn here; no
 * title does. Titles and course names can still use characters Barlow lacks,
 * and Satori draws a missing glyph as an empty box. `plainText` turns those
 * into ASCII spellings and drops anything still unsupported, so a card never
 * shows a box.
 */

/** Greek letters and math symbols Barlow lacks, as the plain text a reader would say. */
const SPELLED: Record<string, string> = {
  α: "alpha", β: "beta", γ: "gamma", δ: "delta", ε: "epsilon", θ: "theta", λ: "lambda",
  μ: "mu", ρ: "rho", σ: "sigma", φ: "phi", ψ: "psi", ω: "omega",
  Δ: "Delta", Σ: "Sigma", Φ: "Phi", Ψ: "Psi", Ω: "Omega",
  "⟩": ">", "⟨": "<", "⊗": "x", "∝": "~", "⊆": "within", "⊂": "within", "→": " to ",
};

/**
 * Characters Barlow Regular and Medium both have a glyph for (read from their
 * cmaps): ASCII, Latin-1 without the soft hyphen, Latin Extended-A up to U+017E
 * apart from the few letters the gaps below leave out, and the punctuation and
 * math listed after it.
 */
const SUPPORTED =
  /[ -~\u00A0-\u00AC\u00AE-\u0113\u0116-\u012B\u012D-\u0131\u0133-\u0137\u0139-\u013E\u0140-\u0148\u014A-\u014D\u014F-\u017E–‘’“”…′−≤≥√π≈≠∞†]/u;

/** `$a^2$`, `\alpha`, `{x}` and friends reduced to readable plain text. */
export function plainText(input: string): string {
  const unmarked = input
    .replace(/\$+/g, "")
    .replace(/\\langle\b/g, "<")
    .replace(/\\rangle\b/g, ">")
    .replace(/\\otimes\b/g, "x")
    .replace(/\\([A-Za-z]+)/g, "$1")
    .replace(/[{}`*]/g, "");
  return Array.from(unmarked)
    .map((ch) => {
      if (SUPPORTED.test(ch)) return ch;
      // Subscripts and superscripts decompose to their base characters.
      const spelled = SPELLED[ch] ?? ch.normalize("NFKD");
      return Array.from(spelled)
        .filter((c) => SUPPORTED.test(c))
        .join("");
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * The line under the title states facts every lesson has, not the lesson's
 * description. Descriptions are written for the lesson index and some name the
 * code they build on (`radial1s/radial2s/radial2p`, `psinlm=...`), which reads
 * as noise on a card pasted into a chat app.
 */
export function cardDetail(meta: Pick<LessonMetaWithSlug, "difficulty" | "estimatedMinutes">): string {
  return `${DIFFICULTY_LABEL[meta.difficulty]} lesson, about ${meta.estimatedMinutes} minutes.`;
}

/** Track and course, e.g. "Quantum Computing · Qubits & Quantum States". */
export function cardKicker(courseSlug: string): string {
  const course = getCourse(courseSlug);
  if (!course) return "StudyQuantum";
  const pillar = getPillar(course.pillar);
  return plainText(pillar ? `${pillar.title} · ${course.title}` : course.title);
}

export function lessonCardContent(
  meta: Pick<LessonMetaWithSlug, "title" | "course" | "difficulty" | "estimatedMinutes">
) {
  return {
    kicker: cardKicker(meta.course),
    title: plainText(meta.title),
    detail: cardDetail(meta),
  };
}

/** Site-root-relative URL of a lesson's card; a relative URL resolves against `metadataBase`. */
export function lessonCardPath(slug: string): string {
  return `/og/lessons/${slug}`;
}

export function lessonCardAlt(title: string): string {
  return `Share card for the StudyQuantum lesson: ${plainText(title)}`;
}
