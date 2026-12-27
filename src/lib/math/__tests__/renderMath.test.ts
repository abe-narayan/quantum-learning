import { compile, run } from "@mdx-js/mdx";
import { createElement, type ReactNode } from "react";
import * as runtime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import remarkMath from "remark-math";
import { describe, expect, it } from "vitest";
import rehypeMath from "@/lib/mdx/rehypeMath.mjs";
import { MathHtml } from "../MathHtml";
import { renderMath, renderMathOrSource } from "../renderMath.mjs";

const count = (haystack: string, needle: string) => haystack.split(needle).length - 1;
const text = (html: string) => html.replace(/<[^>]+>/g, "");

describe("renderMath", () => {
  it("returns bare MathML, with no TeX copy and no name of its own", () => {
    const html = renderMath("E = h\\nu");
    expect(html.startsWith("<math>")).toBe(true);
    expect(html).not.toMatch(/annotation|aria-label|katex/);
  });

  it("splits a long inline formula only after relations and binary operators", () => {
    const html = renderMath("\\langle\\psi|Z|\\psi\\rangle = |\\alpha|^2 - |\\beta|^2 = \\cos^2\\theta - \\sin^2\\theta");
    const pieces = html.split("<wbr>");
    expect(pieces.length).toBeGreaterThan(2);
    // No piece ends on a ket or a bar, where TeX would not break either.
    for (const piece of pieces.slice(0, -1)) expect(text(piece).slice(-1)).toMatch(/[=−+]/);
  });

  it("keeps a short formula whole", () => {
    expect(renderMath("a + b")).not.toContain("<wbr>");
  });

  it("marks a long unbreakable piece so a phone can give it a line", () => {
    expect(renderMath("\\exp\\left(-iHt - \\lambda W t - \\mu V t - \\kappa U t - \\nu S t - \\xi R t\\right)")).toContain(
      'class="math-wide math-scroll"'
    );
  });

  it("glues the punctuation that touches a formula to it", () => {
    expect(renderMath("x", { before: "(", after: ")." })).toBe(
      '<span class="math-glue">(<math><mi>x</mi></math>).</span>'
    );
  });

  it("colors the two outcomes and names a term for a leader label", () => {
    expect(renderMath("\\zero{|0\\rangle} + \\one{|1\\rangle}")).toMatch(/class="u".*class="d"/);
    expect(renderMath("\\term{t-a}{\\alpha}")).toContain('id="t-a"');
  });

  it("sets a sign or a spin arrow in a ket or bra as a name, with no gap", () => {
    const braced = (tex: string) => renderMath(tex);
    expect(renderMath("|+\\rangle")).toBe(braced("|{+}\\rangle"));
    expect(renderMath("\\langle -|")).toBe(braced("\\langle {-}|"));
    expect(renderMath("|\\uparrow\\downarrow\\rangle")).toBe(braced("|{\\uparrow}{\\downarrow}\\rangle"));
    expect(renderMath("|\\!\\uparrow\\rangle")).toBe(braced("|{\\uparrow}\\rangle"));
    expect(renderMath("|\\!\\downarrow\\rangle")).not.toContain("margin-left");
    // A sum inside a ket is still a sum.
    expect(renderMath("|n+1\\rangle")).toContain("<mo>+</mo>");
  });

  it("places a superscript on an accented letter by the letter", () => {
    for (const tex of ["\\vec L^{\\,2}", "\\tilde A^2", "\\hat p_x^2"]) {
      expect(renderMath(tex), tex).toContain('<mpadded height="0.7em"><mover>');
    }
    expect(renderMath("\\widehat{AB}^2")).not.toContain("mpadded");
    expect(renderMath("x^2")).not.toContain("mpadded");
  });

  it("writes a wide tilde as the character that stretches", () => {
    expect(renderMath("\\widetilde{xyz}")).toContain("\u02dc</mo>");
  });

  it("throws on TeX that does not parse, and shows the source where asked to be lenient", () => {
    expect(() => renderMath("a^{")).toThrow();
    expect(renderMathOrSource("a<b^{", { after: "." })).toBe('<span class="math-error">a&lt;b^{</span>.');
  });
});

describe("rehypeMath, through MDX", () => {
  async function render(md: string): Promise<{ out: string; messages: number }> {
    const compiled = await compile(
      { value: md },
      { outputFormat: "function-body", remarkPlugins: [remarkMath], rehypePlugins: [rehypeMath] }
    );
    const mod = await run(compiled, { ...runtime, baseUrl: import.meta.url });
    const Box = ({ children }: { children?: ReactNode }) => createElement("div", null, children);
    const element = createElement(mod.default, { components: { MathHtml, Box } as never });
    return { out: renderToStaticMarkup(element), messages: compiled.messages.length };
  }

  it("puts a display formula in a box the keyboard can scroll, and inline math in none", async () => {
    const { out } = await render("So $E = h\\nu$ here.\n\n$$\na = b\n$$\n\n$$\nc = d\n$$\n");
    expect(count(out, 'class="eqx" tabindex="0"')).toBe(2);
    expect(count(out, "tabindex")).toBe(2);
    expect(count(out, "<math")).toBe(3);
    expect(out).not.toContain("aria-label");
  });

  it("typesets math inside JSX components and in math fences", async () => {
    const { out } = await render("<Box>\n  Inline $x$ and\n\n  $$\n  a = b\n  $$\n</Box>\n\n```math\nc = d\n```\n");
    expect(count(out, "<math")).toBe(3);
  });

  it("moves brackets and full stops into the formula's own span", async () => {
    const { out } = await render("so ($x$), and $y$.");
    expect(out).toContain('<span class="math-glue">(<math><mi>x</mi></math>),</span>');
    expect(out).toContain('<span class="math-glue"><math><mi>y</mi></math>.</span>');
    expect(text(out)).toBe("so (x), and y.");
  });

  it("reports malformed TeX on the file without failing the build", async () => {
    const { out, messages } = await render("$a^{$\n");
    expect(messages).toBe(1);
    expect(out).toContain("math-error");
  });
});
