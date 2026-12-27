const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });

export function toSentences(text: string): string[] {
  return Array.from(segmenter.segment(text), (part) => part.segment);
}

/** The two sentences an entry shows, and what it folds under "Read more". */
export function splitSummary(summary: string): { lead: string; rest: string } {
  const sentences = toSentences(summary);
  return { lead: sentences.slice(0, 2).join("").trim(), rest: sentences.slice(2).join("").trim() };
}
