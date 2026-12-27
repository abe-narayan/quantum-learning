/**
 * Every formula on the site, collected from its sources. The lesson scanner is
 * deliberately its own tiny reader of the MDX text, with no parser behind it,
 * so that it can disagree with the pipeline it is counting against.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { CONCEPT_NODES } from "@/lib/content/concepts";
import { COURSES, PILLARS } from "@/lib/content/curriculum";
import { GLOSSARY_TERMS } from "@/lib/content/glossary";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { getAllProblems } from "@/lib/problems/registry";

export type Formula = { where: string; tex: string; display: boolean };

const LESSONS = path.resolve(import.meta.dirname, "../../../content/lessons");

export function lessonFiles(): string[] {
  return readdirSync(LESSONS, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => path.join(LESSONS, file));
}

/** The MDX with everything removed where a `$` is not math. */
function prose(source: string): string {
  const kept: string[] = [];
  let depth = 0;
  let esm = false;
  for (const line of source.replace(/\r\n/g, "\n").split("\n")) {
    // An export or import block ends at a blank line outside all brackets.
    esm ||= /^(export|import)\s/.test(line);
    if (!esm) {
      kept.push(line);
      continue;
    }
    depth += (line.match(/[{[(]/g)?.length ?? 0) - (line.match(/[}\])]/g)?.length ?? 0);
    esm = depth > 0 || line.trim() !== "";
  }
  return kept
    .join("\n")
    .replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1[ \t]*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    // A caption written as a template literal is a string like any other.
    .replace(/ description=\{`([^`]*)`\}/g, (_, text: string) => text.replace(/\$\{[^}]*\}/g, "").replace(/\\\\/g, "\\"))
    // Inline code, and the template literals of figure data.
    .replace(/`[^`]*`/g, "");
}

const MATH = /\\\$|\$\$([\s\S]+?)\$\$|\$((?:\\[\s\S]|[^$\\])+?)\$/g;

export function lessonSourceFormulas(file: string): Formula[] {
  const where = path.relative(LESSONS, file).replace(/\\/g, "/");
  const found: Formula[] = [];
  for (const [, block, inline] of prose(readFileSync(file, "utf8")).matchAll(MATH)) {
    const tex = block ?? inline;
    // Block math is `$$` on lines of its own; inside a sentence it is inline.
    if (tex !== undefined) found.push({ where, tex: tex.trim(), display: block?.startsWith("\n") ?? false });
  }
  return found;
}

/** Every `$…$` in every string of a data structure. */
function inStrings(value: unknown, where: string, out: Formula[]): void {
  if (typeof value === "string") {
    for (const match of value.matchAll(/\$([^$]+)\$/g)) out.push({ where, tex: match[1], display: false });
  } else if (value && typeof value === "object") {
    for (const child of Object.values(value)) inStrings(child, where, out);
  }
}

/** Problems, glossary, concepts, courses, pillars and lesson metadata. */
export function dataFormulas(): Formula[] {
  const out: Formula[] = [];
  for (const problem of getAllProblems()) {
    inStrings(problem, `problem ${problem.meta.slug}`, out);
    for (const step of problem.solution.steps) {
      if (step.latex) out.push({ where: `problem ${problem.meta.slug}`, tex: step.latex, display: true });
    }
  }
  for (const term of GLOSSARY_TERMS) inStrings(term, `glossary ${term.id}`, out);
  for (const concept of CONCEPT_NODES) inStrings(concept, `concept ${concept.id}`, out);
  for (const course of COURSES) inStrings(course, `course ${course.slug}`, out);
  inStrings(PILLARS, "pillars", out);
  inStrings(LESSON_METAS, "lesson metadata", out);
  return out;
}
