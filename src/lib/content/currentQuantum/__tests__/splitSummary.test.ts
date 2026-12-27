import { describe, expect, it } from "vitest";
import { getAllCurrentQuantumEntries } from "../registry";
import { splitSummary, toSentences } from "../splitSummary";

describe("splitting a Current Quantum summary", () => {
  const entries = getAllCurrentQuantumEntries();

  it("loses no text between the shown part and the folded part", () => {
    for (const { slug, summary } of entries) {
      const { lead, rest } = splitSummary(summary);
      expect(rest ? `${lead} ${rest}` : lead, slug).toBe(summary);
    }
  });

  it("never takes the dot of an abbreviation for the end of a shown sentence", () => {
    // "U.S. Army" is split after "U.S." by the segmenter, which would leave
    // half a sentence above "Read more".
    for (const { slug, summary } of entries) {
      for (const sentence of toSentences(summary).slice(0, 2)) {
        expect(sentence.trim(), slug).not.toMatch(/\b(U\.S|Phys|Rev|Lett|Dr|St|al|vs)\.$/);
      }
    }
  });
});
