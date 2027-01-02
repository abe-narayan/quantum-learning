import { beforeAll, describe, expect, it } from "vitest";
import { generateMetadata as courseMetadata } from "@/app/courses/[slug]/page";
import { generateMetadata as lessonMetadata } from "@/app/lessons/[...slug]/page";
import { generateMetadata as problemMetadata } from "@/app/problems/[slug]/page";
import { COURSES } from "@/lib/content/curriculum";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { metadata as apex } from "@/app/apex/page";
import { metadata as computing } from "@/app/computing/page";
import { metadata as glossary } from "@/app/glossary/page";
import { metadata as learn } from "@/app/learn/page";
import { metadata as mechanics } from "@/app/mechanics/page";
import { metadata as problems } from "@/app/problems/page";
import { metadata as simulators } from "@/app/simulators/page";
import { metadata as teachers } from "@/app/teachers/page";
import { clampDescription, SITE_NAME, titleTag } from "@/lib/pageMetadata";
import { SITE_DESCRIPTION } from "@/lib/structuredData";
import { plainMath } from "@/lib/content/plainMath";
import { problemDescription, promptToPlain } from "@/lib/promptText";
import { PROBLEMS } from "@/lib/problems/registry.generated";

const HUBS = [apex, computing, glossary, learn, mechanics, problems, simulators, teachers];

describe("promptToPlain", () => {
  it.each([
    ["$\\frac{1}{\\sqrt{2}}(|00\\rangle+|11\\rangle)$", "1/√2(|00⟩+|11⟩)"],
    ["$\\text{Tr}(\\rho_A^2)=1-C^2/2$", "Tr(ρ_A²)=1-C²/2"],
    ["$Z=\\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}$", "Z=[1, 0; 0, -1]"],
    ["$\\Delta x\\,\\Delta p \\ge \\hbar/2$", "Δx Δp ≥ ħ/2"],
    ["$e^{i\\pi/4}$ and $\\cos^2\\theta$", "e^(iπ/4) and cos²θ"],
    ["U=e^{-iHt}", "U=e^(-iHt)"],
    ["$\\vec p_{\\text{meas}}$ in $\\mathbb{C}^2$", "p\u20d7_meas in ℂ²"],
    ["$E_0^{(2)}$", "E₀^(2)"],
    ["$|\\Phi^+\\rangle$", "|Φ⁺⟩"],
    ["$|00\\rangle + |11\\rangle$, $\\hbar = m = 1$", "|00⟩ + |11⟩, ħ = m = 1"],
    ["$\\langle +|\\psi\\rangle$", "⟨+|ψ⟩"],
    ["$H=\\frac{\\hbar\\omega}{2}Z$", "H=(ħω/2)Z"],
    ["$k\\tan(ka)$ and $2\\cos\\theta$", "k tan(ka) and 2 cos θ"],
  ])("reads %s", (tex, plain) => {
    expect(promptToPlain(tex)).toBe(plain);
  });

  it.each([
    ["$A=\\sum_{i=0}^{4}\\alpha_i U_i$", "A=Σᵢ₌₀⁴αᵢ Uᵢ", "A=Σ_(i=0)⁴α_i U_i"],
    ["$\\theta=60^{\\circ}$", "θ=60°", "θ=60^(∘)"],
    ["$\\rho_{AB}^{(n)}$", "ρ_AB⁽ⁿ⁾", "ρ_AB^(n)"],
  ])("writes the letter scripts of %s only when asked", (tex, rich, plain) => {
    expect(promptToPlain(tex, { richScripts: true })).toBe(rich);
    expect(promptToPlain(tex)).toBe(plain);
  });
});

describe("problemDescription", () => {
  const lead = "Explain in one or two sentences why the following expression is the one to use here.";

  const from = { lesson: "Lesson", course: "Course" };
  const short = "Apply $U^{2^{3}}$ to the state and say what you measure.";

  it("stops before a formula it would have to spell out", () => {
    expect(problemDescription("Title", `${lead} $U^{2^{3}}$ is applied.`, from)).toBe(lead);
    const open = lead.slice(0, -1);
    expect(problemDescription("Title", `${open} ($U^{2^{3}}$) applied.`, from)).toBe(`${open}…`);
  });

  it("names the problem when too little would be left", () => {
    expect(problemDescription("Title", short, from)).toBe("A practice problem from the lesson “Lesson”: Title.");
    expect(problemDescription("Why?", short, { course: "Course" })).toBe("A practice problem from the course Course: Why?");
  });

  it("keeps a script that needs no brackets", () => {
    expect(problemDescription("Title", "Count the $N_T$ gates in the circuit and say which is largest.", from)).toContain("N_T");
  });
});

describe("clampDescription", () => {
  it("leaves a short description alone", () => {
    expect(clampDescription("Short and complete.")).toBe("Short and complete.");
  });

  it("cuts at a whole word and says it was cut", () => {
    const out = clampDescription("word ".repeat(60));
    expect(out.length).toBeLessThan(160);
    expect(out).toMatch(/word…$/);
  });

  it("cuts a run with no spaces too", () => {
    expect(clampDescription("x".repeat(200))).toBe(`${"x".repeat(158)}…`);
  });

  it("stops at a sentence that ends far enough in", () => {
    const first = `${"a".repeat(100)}.`;
    expect(clampDescription(`${first} ${"Next words ".repeat(20)}`)).toBe(first);
  });
});

describe("meta descriptions", () => {
  // What each problem page serves, not a second call that could pass it other names.
  const descriptions: [string, string][] = [];
  beforeAll(async () => {
    for (const { meta } of PROBLEMS) {
      const page = await problemMetadata({ params: Promise.resolve({ slug: meta.slug }) });
      descriptions.push([meta.slug, page.description!]);
    }
  });

  it("gives every problem a short plain-text description of its own", () => {
    const bad = descriptions.filter(
      ([, d]) => d.length >= 160 || d.length < 20 || /[$\\]|[\^_]\{/.test(d) || d.startsWith("Practice problem:"),
    );
    expect(bad).toEqual([]);
    expect(new Set(descriptions.map(([, d]) => d)).size).toBe(PROBLEMS.length);
  });

  // A formula with no Unicode form is left off, or the problem is named instead.
  it("spells out a bracketed script in no description", () => {
    const spelled = descriptions.filter(([, d]) => /[\^_]\(/.test(d));
    expect(spelled.map(([slug]) => slug)).toEqual([]);
  });

  it("puts that description in the social tags too", async () => {
    const [slug, expected] = descriptions[0];
    const meta = await problemMetadata({ params: Promise.resolve({ slug }) });
    expect(meta.openGraph?.description).toBe(expected);
    expect(meta.twitter?.description).toBe(expected);
  });

  it("shortens long lesson descriptions in the meta tags", async () => {
    for (const { slug } of LESSON_METAS) {
      const meta = await lessonMetadata({ params: Promise.resolve({ slug: slug.split("/") }) });
      expect(meta.description!.length, slug).toBeLessThan(160);
    }
    const lesson = LESSON_METAS.reduce((a, b) => (b.description.length > a.description.length ? b : a));
    const meta = await lessonMetadata({ params: Promise.resolve({ slug: lesson.slug.split("/") }) });
    expect(meta.description).toBe(clampDescription(plainMath(lesson.description)));
    expect(meta.openGraph?.description).toBe(meta.description);
    expect(meta.twitter?.description).toBe(meta.description);
  });

  it("shortens every course description in the meta tags", async () => {
    for (const course of COURSES) {
      const meta = await courseMetadata({ params: Promise.resolve({ slug: course.slug }) });
      expect(meta.description!.length, course.slug).toBeLessThan(160);
      expect(meta.openGraph?.description).toBe(meta.description);
    }
  });
});

describe("the tags of the hub pages and the home page", () => {
  it.each([
    ["/", SITE_DESCRIPTION],
    ...HUBS.map(({ alternates, description }) => [String(alternates?.canonical), description!]),
  ])("%s is described in 155 characters or fewer", (_, description) => {
    expect(description.length, description).toBeLessThanOrEqual(155);
  });
});

describe("titleTag", () => {
  const room = 60 - ` · ${SITE_NAME}`.length;

  it("leaves the site's name off only where the two would pass 60 characters", () => {
    expect(titleTag("x".repeat(room))).toBe("x".repeat(room));
    expect(titleTag("x".repeat(room + 1))).toEqual({ absolute: "x".repeat(room + 1) });
  });

  it("is what a lesson and a problem serve, with the name kept in the social title", async () => {
    const long = PROBLEMS.find(({ meta }) => meta.title.length > room)!.meta;
    const page = await problemMetadata({ params: Promise.resolve({ slug: long.slug }) });
    expect(page.title).toEqual({ absolute: long.title });
    expect(page.openGraph?.title).toBe(`${long.title} · ${SITE_NAME}`);
    for (const lesson of LESSON_METAS) {
      const { title } = await lessonMetadata({ params: Promise.resolve({ slug: lesson.slug.split("/") }) });
      expect(title, lesson.slug).toEqual(titleTag(lesson.searchTitle ?? lesson.title));
    }
  });
});
