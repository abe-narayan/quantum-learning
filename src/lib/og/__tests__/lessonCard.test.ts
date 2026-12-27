import { describe, expect, it } from "vitest";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { cardDetail, cardKicker, lessonCardAlt, lessonCardContent, lessonCardPath, plainText } from "../lessonCard";

/** Everything the lesson card is allowed to draw: the Barlow glyphs `plainText` keeps. */
const DRAWABLE = /^[ -~ -¬®-\u0113\u0116-\u012B\u012D-\u0131\u0133-\u0137\u0139-\u013E\u0140-\u0148\u014A-\u014D\u014F-\u017E–‘’“”…′−≤≥√π≈≠∞†]*$/u;

describe("plainText", () => {
  it("leaves ordinary text alone", () => {
    expect(plainText("T1 & T2 Decoherence")).toBe("T1 & T2 Decoherence");
    expect(plainText("Time Evolution and the Schrödinger Equation")).toBe("Time Evolution and the Schrödinger Equation");
  });

  it("strips LaTeX markup and keeps the content", () => {
    expect(plainText("The $\\alpha$ decay of $x^{2}$")).toBe("The alpha decay of x^2");
    expect(plainText("$$\\langle\\psi|\\phi\\rangle$$")).toBe("<psi|phi>");
    expect(plainText("a \\otimes b")).toBe("a x b");
  });

  it("spells out Greek letters and kets the card font cannot draw", () => {
    expect(plainText("ρ'=UρU†")).toBe("rho'=UrhoU†");
    expect(plainText("Encoding α|0⟩+β|1⟩")).toBe("Encoding alpha|0>+beta|1>");
    expect(plainText("(|00⟩ + |11⟩)/√2")).toBe("(|00> + |11>)/√2");
  });

  it("turns subscripts and superscripts into plain characters", () => {
    expect(plainText("H₀ + H′")).toBe("H0 + H′");
    expect(plainText("(E−H)⁻¹")).toBe("(E−H)−¹");
    expect(plainText("cos(θₐ−θ_b)")).toBe("cos(thetaa−theta_b)");
  });

  it("spells an arrow, which Barlow has no glyph for", () => {
    expect(plainText("Measure→correct")).toBe("Measure to correct");
    expect(plainText("A → B")).toBe("A to B");
  });

  it("drops any glyph it has no spelling for, and collapses the gap", () => {
    expect(plainText("a 😀 b")).toBe("a b");
  });

  it("leaves nothing on any of the 219 lessons that Satori would draw as a box", () => {
    for (const lesson of LESSON_METAS) {
      expect(plainText(lesson.title), lesson.slug).toMatch(DRAWABLE);
      expect(lessonCardContent(lesson).detail, lesson.slug).toMatch(DRAWABLE);
      expect(lessonCardContent(lesson).kicker, lesson.slug).toMatch(DRAWABLE);
    }
  });
});

describe("cardDetail", () => {
  it("states the level and length, and nothing from the description", () => {
    expect(cardDetail({ difficulty: "foundational", estimatedMinutes: 25 })).toBe(
      "Foundational lesson, about 25 minutes."
    );
  });

  it("fits every lesson", () => {
    for (const lesson of LESSON_METAS) {
      const { detail } = lessonCardContent(lesson);
      expect(detail, lesson.slug).toMatch(/^[A-Z][a-z]+ lesson, about \d+ minutes\.$/);
    }
  });
});

describe("the lesson card text", () => {
  it("names the track and the course in the kicker", () => {
    expect(cardKicker("qubits-and-quantum-states")).toContain("Qubits");
    expect(cardKicker("qubits-and-quantum-states")).toContain("·");
    expect(cardKicker("no-such-course")).toBe("StudyQuantum");
  });

  it("builds the alt text and the URL from the slug", () => {
    expect(lessonCardAlt("Bell States")).toBe("Share card for the StudyQuantum lesson: Bell States");
    expect(lessonCardPath("a/b/c")).toBe("/og/lessons/a/b/c");
  });

  it("contains no dash the reader-facing prose rule bans", () => {
    for (const lesson of LESSON_METAS) {
      const { kicker, title, detail } = lessonCardContent(lesson);
      expect(`${kicker}${title}${detail}`, lesson.slug).not.toMatch(/[‒—―]/);
    }
  });
});
