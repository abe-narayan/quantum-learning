import { describe, expect, it } from "vitest";
import { bibtex, plainCitation } from "../CiteThis.format";

const page = {
  title: "Why Complex Amplitudes?",
  url: "https://studyquantum.org/lessons/quantum-mechanics/classical-to-quantum/why-complex-amplitudes",
  accessed: "2026-12-26",
};

describe("citations", () => {
  it("writes a plain citation without doubling the title's own stop", () => {
    expect(plainCitation(page)).toBe(
      "“Why Complex Amplitudes?” StudyQuantum, " + page.url + ". Accessed December 26, 2026.",
    );
    expect(plainCitation({ ...page, title: "Stationary States" })).toContain("“Stationary States.” ");
  });

  it("writes a BibTeX entry keyed by the page", () => {
    expect(bibtex(page)).toBe(
      [
        "@misc{studyquantum-why-complex-amplitudes,",
        "  author       = {{StudyQuantum}},",
        "  title        = {{Why Complex Amplitudes?}},",
        `  howpublished = {\\url{${page.url}}},`,
        "  note         = {Accessed 2026-12-26}",
        "}",
      ].join("\n"),
    );
  });

  it("escapes what LaTeX would read as a command", () => {
    expect(bibtex({ ...page, title: "Spin & 50% of {x_1}" })).toContain(
      "title        = {{Spin \\& 50\\% of \\{x\\_1\\}}},",
    );
  });
});
