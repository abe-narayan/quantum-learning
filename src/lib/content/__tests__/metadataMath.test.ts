import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { generateMetadata as courseMetadata } from "@/app/courses/[slug]/page";
import { generateMetadata as lessonMetadata } from "@/app/lessons/[...slug]/page";
import { LessonLayout } from "@/components/lessons/LessonLayout";
import { MathText } from "@/components/ui/MathText";
import { renderMath } from "@/lib/math/renderMath.mjs";
import { buildSearchIndex } from "@/lib/search";
import { buildCourseSchema, buildLessonSchema } from "@/lib/structuredData";
import { COURSES, PILLARS } from "../curriculum";
import { LESSON_METAS } from "../lessonMeta.generated";
import { plainMath } from "../plainMath";

/**
 * Math in course and lesson metadata. The math pipeline never sees these
 * strings, so they are written as `$...$` and each surface renders them itself.
 * Nothing fails on its own when one is typed as ASCII ("psi(x)", "E_0 =
 * hbar*omega/2") or loses a backslash in a JavaScript string.
 */

const STRINGS: { where: string; text: string }[] = [
  ...PILLARS.map((p) => ({ where: `pillar ${p.slug}`, text: p.description })),
  ...COURSES.map((c) => ({ where: `course ${c.slug}`, text: c.description })),
  ...LESSON_METAS.flatMap((lesson) =>
    [
      { field: "title", text: lesson.title },
      { field: "description", text: lesson.description },
      ...lesson.objectives.map((text, i) => ({ field: `objective ${i}`, text })),
      ...(lesson.related ?? []).map((r, i) => ({ field: `related note ${i}`, text: r.note })),
    ].map(({ field, text }) => ({ where: `${lesson.slug} ${field}`, text }))
  ),
];

const MATH = /\$([^$]+)\$/g;

/** Keyboard stand-ins for notation, looked for outside `$...$`. */
const TYPED: { name: string; pattern: RegExp }[] = [
  { name: "spelled-out symbol", pattern: /\b(psi|phi|hbar|omega|theta|2theta|sigma|rho|lambda|epsilon|alpha|beta|gamma|kappa|pi|subseteq|otimes)\b|\bDelta [A-Za-z]\b/ },
  { name: "caret or underscore", pattern: /[\^_]/ },
  { name: "ASCII relation or arrow", pattern: />=|<=|!=|->|==/ },
  { name: "ASCII ket or bra", pattern: /\|[^\s|⟩]{0,8}>|<[^\s<>|]{1,8}\|/ },
  { name: "ASCII operator", pattern: /\*|sqrt\(|\b\d+x\d+\b|-(dagger|hat)\b|\b(bra|ket) 0\b|exp\(-|\b[a-z]\.[a-z]-mod|\([A-Z]>[A-Z]\)|\) [-+] [A-Z]\(/i },
  { name: "subscript typed inline", pattern: /\b([LSJ][xyz]|R[xyz]|p0|m[jLS])\b|\b[KZ][0-9]/ },
  { name: "LaTeX outside $", pattern: /\\/ },
];

const offenders = (test: (text: string) => string | null) =>
  STRINGS.flatMap(({ where, text }) => {
    const problem = test(text);
    return problem ? [`${where}: ${problem}`] : [];
  });

describe("math in course and lesson metadata", () => {
  it("covers the corpus", () => {
    expect(STRINGS.length).toBeGreaterThan(1000);
  });

  it("has no control character left by an unescaped backslash", () => {
    expect(offenders((text) => (/[\u0000-\u001f\u007f]/.test(text) ? JSON.stringify(text) : null))).toEqual([]);
  });

  it("types no mathematics outside $...$", () => {
    expect(
      offenders((text) => {
        const prose = text.replace(MATH, " ");
        const hit = TYPED.find(({ pattern }) => pattern.test(prose));
        return hit ? `${hit.name} in ${JSON.stringify(text)}` : null;
      })
    ).toEqual([]);
  });

  it("draws each Greek letter the way the lesson's own text does", () => {
    const uses = (tex: string, name: string) =>
      tex.match(new RegExp(`\\\\${name}(?![A-Za-z])`, "g"))?.length ?? 0;
    const mismatched = LESSON_METAS.flatMap((lesson) => {
      const source = readFileSync(path.join(process.cwd(), "src/content/lessons", `${lesson.slug}.mdx`), "utf8");
      const start = source.indexOf("export const lessonMeta");
      const body = source.slice(0, start) + source.slice(source.indexOf("\n};", start));
      const meta = [lesson.description, ...lesson.objectives, ...(lesson.related ?? []).map((r) => r.note)].join(" ");
      return [["phi", "varphi"], ["varphi", "phi"], ["epsilon", "varepsilon"], ["varepsilon", "epsilon"]]
        .filter(([mine, other]) => uses(meta, mine) && uses(body, other) > uses(body, mine))
        .map(([mine, other]) => `${lesson.slug}: \\${mine} where the text writes \\${other}`);
    });
    expect(mismatched).toEqual([]);
  });

  it("pairs every $ and renders every formula", () => {
    expect(
      offenders((text) => {
        if (text.replace(MATH, "").includes("$")) return `unpaired $ in ${JSON.stringify(text)}`;
        for (const [, tex] of text.matchAll(MATH)) {
          try {
            renderMath(tex);
          } catch (error) {
            return `${JSON.stringify(tex)}: ${(error as Error).message}`;
          }
        }
        return null;
      })
    ).toEqual([]);
  });

  it("writes every formula out in plain Unicode for text-only surfaces", () => {
    expect(
      offenders((text) => (/[$\\]|[\^_]\{/.test(plainMath(text)) ? plainMath(text) : null))
    ).toEqual([]);
  });
});

describe("plainMath", () => {
  it.each([
    ["$E_0=\\hbar\\omega/2$", "E₀=ħω/2"],
    ["$\\psi(x)$ and $\\phi(k)$", "ψ(x) and φ(k)"],
    ["$U_f|x\\rangle|-\\rangle=(-1)^{f(x)}|x\\rangle$", "U_f|x⟩|−⟩=(−1)^(f(x))|x⟩"],
    ["$T_\\phi$ and $p_{\\text{th}}$", "T_φ and p_th"],
    ["$[L_x,L_y]=i\\hbar L_z$, $\\sum_x R_z$", "[Lx,Ly]=iħLz, Σₓ Rz"],
    ["$T_2 \\le 2T_1$, $L=r\\times p$", "T₂ ≤ 2T₁, L=r×p"],
    ["$2^n$, $O(\\sqrt{N})$, $\\hat p=-i\\hbar\\,d/dx$", "2ⁿ, O(√N), p\u0302=−iħ d/dx"],
    ["$\\cos\\theta$, $\\sum_i \\alpha_i U_i$", "cos θ, Σᵢ αᵢ Uᵢ"],
    ["$U^\\dagger$ on $L^2(\\mathbb{R})$", "U† on L²(ℝ)"],
    ["$\\mathsf{BQP}\\subseteq\\mathsf{PSPACE}$, $I(A\\rangle B)$", "BQP⊆PSPACE, I(A⟩B)"],
    ["no math, costs 16×2ⁿ bytes", "no math, costs 16×2ⁿ bytes"],
  ])("%s", (input, output) => {
    expect(plainMath(input)).toBe(output);
  });
});

describe("surfaces that print metadata", () => {
  const sample = "Derive $E_0=\\hbar\\omega/2$";
  const lesson = { ...LESSON_METAS[0], description: sample, objectives: [sample] };

  it("typesets the math in the lesson head and its notes", () => {
    const [, required, elsewhere] = LESSON_METAS;
    const html = renderToStaticMarkup(
      // `LessonLayout` requires children, which only the props object can type-check.
      // eslint-disable-next-line react/no-children-prop
      createElement(LessonLayout, {
        meta: {
          ...lesson,
          prerequisites: [required.slug],
          related: [
            { slug: required.slug, note: sample },
            { slug: elsewhere.slug, note: sample },
          ],
        },
        slug: lesson.slug,
        course: COURSES.find((c) => c.slug === lesson.course),
        allLessons: LESSON_METAS,
        renderMath: (text: string) => createElement(MathText, { text }),
        children: null,
      })
    );
    // Lede, objective, prerequisite note, related note.
    expect(html.match(/<math/g)).toHaveLength(4);
    expect(html).not.toContain("$");
  });

  it("gives the meta description Unicode", async () => {
    const slug = "quantum-mechanics/angular-momentum-and-spin/angular-momentum-commutation-relations";
    const pages = [
      await lessonMetadata({ params: Promise.resolve({ slug: slug.split("/") }) }),
      await courseMetadata({ params: Promise.resolve({ slug: "angular-momentum-and-spin" }) }),
    ];
    for (const page of pages) {
      expect(page.description).toContain("ħ");
      expect(page.description).not.toMatch(/[$\\]/);
    }
  });

  it("gives structured data and the search index Unicode", () => {
    const course = { ...COURSES[0], description: sample };
    const described = [
      buildCourseSchema(course, "https://example.org/c").description,
      buildLessonSchema({ ...lesson, courseTitle: course.title }).description,
      ...buildSearchIndex([lesson], [], [course], [])
        .filter((entry) => entry.type === "lesson" || entry.type === "course")
        .map((entry) => entry.description),
    ];
    for (const description of described) expect(description).toBe("Derive E₀=ħω/2");
  });

  it("prints no course or lesson description raw in any component", () => {
    const root = path.join(process.cwd(), "src");
    const raw = readdirSync(root, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".tsx") && !file.includes("__tests__"))
      .filter((file) =>
        /(\{\s*|description:\s*|text=\{)(course|lesson|meta|next|rootCourse|intuitionLesson|lesson\.lessonMeta)\.description\b/.test(
          readFileSync(path.join(root, file), "utf8")
            // Both of these convert what they are handed.
            .replace(/<MathText\s+text=\{[^}]*\}/g, "")
            .replace(/buildLessonSchema\(\{[\s\S]*?\}\)/g, "")
        )
      );
    expect(raw).toEqual([]);
  });
});
