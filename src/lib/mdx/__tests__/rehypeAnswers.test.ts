import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { compile, run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import rehypeAnswers from "../rehypeAnswers.mjs";

async function render(md: string): Promise<string> {
  const compiled = await compile(md, { outputFormat: "function-body", rehypePlugins: [rehypeAnswers] });
  const { default: Content } = await run(String(compiled), { ...runtime, baseUrl: import.meta.url });
  return renderToStaticMarkup(createElement(Content));
}

const answered = (label: string) => `1. A question?

   <details className="answer-reveal">
   <summary>${label}</summary>

   The worked answer.

   </details>
`;

describe("rehypeAnswers", () => {
  it("labels the summary for both states and wraps the answer", async () => {
    const html = await render(answered("Answer"));
    expect(html).toContain(
      '<summary><span class="show">Show answer</span><span class="hide">Hide answer</span></summary>',
    );
    expect(html).toMatch(/<\/summary><div class="answer-body">\s*<p>The worked answer\.<\/p>\s*<\/div><\/details>/);
    expect(html).toContain('<ol class="panel practice">');
  });

  it("reads the same for every kind of answer, and leaves other labels alone", async () => {
    expect(await render(answered("A defensible answer"))).toContain(">Show answer<");
    expect(await render(answered("Why this is true"))).toContain("<summary>Why this is true</summary>");
  });

  it("leaves a list without answers alone", async () => {
    expect(await render("1. Just a step.")).toContain("<ol>");
  });
});
