import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * A lesson must not talk about the site or its code. "This platform's
 * lessons", "the platform's real applySwap" and "the platform's own
 * split-operator simulator" are the codebase describing itself to a reader who
 * has no use for that, and they go stale the moment the code changes.
 *
 * Fenced code blocks are excluded.
 *
 * `quantum-hardware/physical-qubit-platforms` is exempt for "the platform" and
 * "this platform" only: there the word means a physical qubit platform
 * (superconducting circuits, trapped ions, ...), which is the lesson's subject.
 */
const BANNED = /\b(?:this platform|the platform|this codebase|this repo|the engine)\b/gi;
const PLATFORM_ONLY = /\b(?:this platform|the platform)\b/i;
const LESSONS_DIR = path.join(process.cwd(), "src", "content", "lessons");
const PHYSICAL_PLATFORMS = path.join("quantum-hardware", "physical-qubit-platforms");

function mdxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return mdxFiles(full);
    return entry.name.endsWith(".mdx") ? [full] : [];
  });
}

describe("lessons never refer to the site or its code", () => {
  it("has no 'this platform', 'the platform', 'this codebase', 'this repo' or 'the engine' outside code fences", () => {
    const hits: string[] = [];
    for (const file of mdxFiles(LESSONS_DIR)) {
      const relative = path.relative(LESSONS_DIR, file);
      const exempt = relative.startsWith(PHYSICAL_PLATFORMS);
      const text = readFileSync(file, "utf8").replace(/^(```|~~~)[\s\S]*?^\1/gm, (block) =>
        block.replace(/[^\n]/g, "")
      );
      text.split("\n").forEach((line, i) => {
        for (const match of line.matchAll(BANNED)) {
          if (exempt && PLATFORM_ONLY.test(match[0])) continue;
          hits.push(`${relative}:${i + 1}: "${match[0]}"`);
        }
      });
    }
    expect(hits, hits.join("\n")).toEqual([]);
  });
});
