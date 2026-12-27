import { createProcessor } from "@mdx-js/mdx";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { beforeAll, describe, expect, it } from "vitest";
import { renderMath } from "@/lib/math/renderMath.mjs";

/**
 * ============================================================
 * MDX corpus hazards
 * ============================================================
 * Static lint over all 219 lesson files for failure modes that are
 * *specifically bad here*: they produce no build error, no type error and no
 * console warning, so the only way anyone finds out is by opening the page.
 * With multiple authors editing the corpus, "we'll remember" is not a
 * control — each of these has already happened at least once.
 *
 * This deliberately complements, rather than duplicates,
 * `lessons.test.ts` (which compiles the corpus and validates frontmatter) and
 * `lessonImages.test.ts` (which enforces the CSP `img-src` allow-list).
 * Compiling a lesson does not catch any of the three hazards below: all three
 * compile perfectly and render wrongly.
 */

const LESSONS_DIR = path.resolve(import.meta.dirname, "../../../content/lessons");

/**
 * Every lesson's raw MDX source, found by walking the content directory.
 *
 * Deliberately *not* routed through `getAllLessonsMeta()`: that dynamically
 * imports and compiles all 219 MDX modules (and everything they import),
 * which costs ~150s. Every hazard checked here is a property of the source
 * text that survives compilation, so compiling buys nothing and would make
 * this lint too slow to run often — which is exactly when a lint stops being
 * used. The directory walk also lets the last test see non-`.mdx` strays,
 * which the loader's glob would hide.
 */
function readCorpus(): Array<{ slug: string; source: string }> {
  const files: Array<{ slug: string; source: string }> = [];

  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".mdx")) {
        files.push({
          slug: path.relative(LESSONS_DIR, full).replace(/\\/g, "/").replace(/\.mdx$/, ""),
          source: readFileSync(full, "utf8"),
        });
      }
    }
  }

  walk(LESSONS_DIR);
  return files;
}

const corpus = readCorpus();

/** The parts of an mdast (and embedded estree) node that the checks read. */
type Node = {
  type: string;
  name?: string | null;
  value?: unknown;
  children?: Node[];
  attributes?: Node[];
  position?: { start: { line: number }; end: { line: number } };
  data?: { estree?: unknown };
};
type TreeNode = Node & { value?: string };

let parsed: Array<{ slug: string; source: string; tree: Node }> | undefined;

/**
 * The corpus as syntax trees, from the same parser and remark plugins the
 * build uses. Parsing is not compiling: nothing is imported or evaluated.
 */
function parsedCorpus() {
  const processor = createProcessor({ remarkPlugins: [remarkGfm, remarkMath] });
  parsed ??= corpus.map((file) => ({ ...file, tree: processor.parse(file.source) as unknown as Node }));
  return parsed;
}

/** Every node in the tree, with the names of the JSX elements around it. */
function* walkTree(node: Node, inside: string[] = []): Generator<{ node: TreeNode; inside: string[] }> {
  yield { node: node as TreeNode, inside };
  const next = node.name ? [...inside, node.name] : inside;
  for (const child of node.children ?? []) yield* walkTree(child, next);
}

/** Attributes and object keys whose strings are addresses or identifiers, never prose. */
const NOT_PROSE =
  /^(className|id|key|href|src|url|d|viewBox|points|transform|fill|stroke|marker(Start|Mid|End)|style|type|value|correctValue|code|language|slug|prerequisites|related|termId|.*(Url|Href|Id|Ids|Slug))$/;

type Plain = (text: string) => string;
const asTyped: Plain = (text) => text;
/** A string as its typesetting component prints it: the math is not source. */
const mathTypeset: Plain = (text) => text.replace(/\$[^$\n]+\$/g, "x");

/**
 * String and template-literal text inside an estree, skipping the non-prose
 * keys. A template is read whole, so that `$${name}$` is one formula. The
 * constants named in `typeset` are handed to a component that typesets them.
 */
function* estreeStrings(node: unknown, typeset = new Set<string>(), plain = asTyped): Generator<string> {
  if (Array.isArray(node)) {
    for (const child of node) yield* estreeStrings(child, typeset, plain);
    return;
  }
  if (!node || typeof node !== "object") return;
  const n = node as Record<string, unknown> & { type?: string };
  if (n.type === "ImportDeclaration") return;
  // `lessonMeta` writes math as `$...$` and its surfaces typeset it;
  // `metadataMath.test.ts` owns those strings.
  if (n.type === "VariableDeclarator" && (n.id as { name?: string }).name === "lessonMeta") return;
  if (n.type === "VariableDeclarator" && typeset.has((n.id as { name?: string }).name!)) plain = mathTypeset;
  if (n.type === "Literal") {
    if (typeof n.value === "string") yield plain(n.value);
    return;
  }
  if (n.type === "TemplateLiteral" && plain === mathTypeset) {
    yield plain((n.quasis as { value: { cooked?: string } }[]).map((q) => q.value.cooked ?? "").join("x"));
    yield* estreeStrings(n.expressions, typeset, plain);
    return;
  }
  if (n.type === "Property" || n.type === "JSXAttribute") {
    const key = (n.type === "Property" ? n.key : n.name) as { name?: string; value?: string };
    if (NOT_PROSE.test(String(key.name ?? key.value))) return;
    yield* estreeStrings(n.value, typeset, plain);
    return;
  }
  for (const child of Object.values(n)) yield* estreeStrings(child, typeset, plain);
}

/** Components that typeset `$...$` in their own string props. */
const TYPESETS = new Set([
  "DerivationStep",
  "PredictBeforeReveal",
  "InteractiveSection",
  "EquationReveal",
  "MatrixGrid",
  "MatrixGridExplorer",
  "QuantumStateDisplay",
]);

/** Every identifier an estree mentions. */
function* identifiers(node: unknown): Generator<string> {
  if (!node || typeof node !== "object") return;
  const n = node as Record<string, unknown>;
  if (n.type === "Identifier") yield n.name as string;
  for (const child of Object.values(n)) yield* identifiers(child);
}

/** The exported constants a typesetting component is given, and the ones those are built from. */
function typesetExports(tree: Node): Set<string> {
  const inits = new Map<string, unknown>();
  const wanted: string[] = [];
  for (const { node } of walkTree(tree)) {
    if (node.type === "mdxjsEsm") {
      const { body } = node.data!.estree as {
        body: { declaration?: { declarations?: { id: { name: string }; init: unknown }[] } }[];
      };
      for (const statement of body) {
        for (const { id, init } of statement.declaration?.declarations ?? []) inits.set(id.name, init);
      }
    }
    if (TYPESETS.has(node.name ?? "")) {
      for (const attribute of node.attributes ?? []) {
        wanted.push(...identifiers((attribute.value as Node | null)?.data?.estree));
      }
    }
  }
  const found = new Set<string>();
  while (wanted.length) {
    const name = wanted.pop()!;
    if (found.has(name) || !inits.has(name)) continue;
    found.add(name);
    wanted.push(...identifiers(inits.get(name)));
  }
  return found;
}

/** Every string a lesson hands to the page without markdown or KaTeX seeing it. */
function* readerStrings(tree: Node): Generator<{ text: string; line: number }> {
  const typeset = typesetExports(tree);
  for (const { node, inside } of walkTree(tree)) {
    const line = node.position?.start.line ?? 0;
    // Their math is checked by lib/math; the rest of each string is checked here.
    const plain = TYPESETS.has(node.name ?? "") ? mathTypeset : asTyped;
    for (const text of estreeStrings(node.data?.estree, typeset)) yield { text, line };

    for (const attribute of node.attributes ?? []) {
      if (attribute.type !== "mdxJsxAttribute" || NOT_PROSE.test(attribute.name!)) continue;
      const value = attribute.value as string | Node | null;
      const at = attribute.position?.start.line ?? line;
      if (typeof value === "string") yield { text: plain(value), line: at };
      else for (const text of estreeStrings(value?.data?.estree)) yield { text: plain(text), line: at };
    }

    // Markdown text is what is left once markdown and math have been read, so
    // source still in it (`p_th` in a heading) prints as typed.
    if (node.type === "text") yield { text: node.value!, line };
    // SVG labels take no KaTeX, even as element children.
    if (node.type === "inlineMath" && inside.includes("text")) yield { text: `$${node.value}$`, line };
  }
}

const SOURCE_SHAPES: Array<[string, RegExp]> = [
  ["markdown bold", /\*\*[^*\s][^*]*\*\*/],
  ["markdown emphasis", /(?<![\w*])\*[A-Za-z][^*\n]*[A-Za-z.]\*(?![\w*])/],
  ["markdown link", /\[[^\]]+\]\((https?:|\/|#|\.)[^)\s]*\)/],
  ["markdown code", /`[^`\n]+`/],
  ["TeX command", /\\[A-Za-z]+/],
  ["TeX math delimiters", /\$[^$\n]+\$/],
  ["TeX superscript", /\^[^\s^]/],
  ["TeX subscript", /[\p{L}\p{N})\]⟩|†]_(\{|[\p{L}\p{N}])/u],
];

describe("MDX corpus hazards", () => {
  // Parsing every lesson takes seconds on an idle machine and minutes on a
  // busy one, so it is not charged to whichever test happens to ask first.
  beforeAll(() => void parsedCorpus(), 600_000);

  it("reads every authored lesson", () => {
    // Guards the guard: if the slug-to-path assumption above ever breaks, the
    // rest of this file would silently pass over an empty corpus.
    expect(corpus.length).toBeGreaterThan(200);
    for (const { slug, source } of corpus) {
      expect(source.length, `${slug} is empty`).toBeGreaterThan(0);
    }
  });

  /**
   * HAZARD 1 — `//` inside a top-level `export` block.
   *
   * MDX parses top-level `export` statements as ESM, but the surrounding
   * document is still markdown-ish; a `//` line comment inside such a block
   * terminates the export early and silently swallows *every subsequent
   * export in the file*. The lesson then has no `lessonMeta`, the route
   * resolves to nothing, and the page 404s with no error anywhere in the
   * build. Block comments are fine — only `//` triggers it.
   */
  it("has no `//` comments inside top-level export blocks", () => {
    const offenders: string[] = [];

    for (const { slug, source } of corpus) {
      const lines = source.split(/\r?\n/);
      let depth = 0;
      let inExport = false;

      lines.forEach((line, index) => {
        if (!inExport && /^export\s/.test(line)) inExport = true;
        if (!inExport) return;

        // Strip string literals before counting braces or looking for `//`,
        // so a URL ("https://...") or a brace inside prose can't fool us.
        const stripped = line
          .replace(/"(?:[^"\\]|\\.)*"/g, '""')
          .replace(/'(?:[^'\\]|\\.)*'/g, "''")
          .replace(/`(?:[^`\\]|\\.)*`/g, "``");

        if (/(^|[^:])\/\//.test(stripped)) {
          offenders.push(`${slug}:${index + 1}`);
        }

        depth += (stripped.match(/[{[(]/g) ?? []).length;
        depth -= (stripped.match(/[}\])]/g) ?? []).length;
        if (depth <= 0) {
          depth = 0;
          inExport = false;
        }
      });
    }

    expect(offenders, "`//` inside an MDX export block silently 404s the lesson").toEqual([]);
  });

  /**
   * HAZARD 2 — `$$` sharing a line with formula content inside a JSX
   * component.
   *
   * Display math delimited by `$$` is fine in plain markdown. Inside a custom
   * JSX component's children, a `$$` that shares its line with the formula
   * breaks the MDX parser's closing-tag detection, and the component swallows
   * the rest of the document. The fix is always the same: put `$$` on its own
   * line. One authoring pass introduced five of these in a single run, which
   * is why this is checked mechanically rather than by review.
   */
  it("never puts `$$` on the same line as formula content inside a JSX component", () => {
    const offenders: string[] = [];

    for (const { slug, source } of corpus) {
      const lines = source.split(/\r?\n/);
      let jsxDepth = 0;

      lines.forEach((line, index) => {
        const trimmed = line.trim();

        if (jsxDepth > 0 && trimmed.includes("$$")) {
          // Legal: a line that is exactly `$$` (opening or closing a block).
          const isBareDelimiter = trimmed === "$$";
          // Legal: a complete single-line inline block, `$$ x = y $$`.
          const isSelfContained = /^\$\$[^$]+\$\$$/.test(trimmed);
          if (!isBareDelimiter && !isSelfContained) {
            offenders.push(`${slug}:${index + 1}`);
          }
        }

        // Track only *custom component* tags (capitalised), which is the case
        // that breaks. Self-closing tags never open a child scope.
        for (const match of line.matchAll(/<(\/?)([A-Z][A-Za-z0-9]*)\b[^>]*?(\/?)>/g)) {
          const [, closing, , selfClosing] = match;
          if (selfClosing === "/") continue;
          jsxDepth += closing === "/" ? -1 : 1;
        }
        if (jsxDepth < 0) jsxDepth = 0;
      });
    }

    expect(
      offenders,
      "`$$` sharing a line with content inside a JSX component breaks closing-tag detection",
    ).toEqual([]);
  });

  /**
   * HAZARD 3 — TeX in an `EquationReveal` term.
   *
   * `terms[].symbol` and `terms[].gloss` are typeset by the component: math goes
   * between `$` signs. They are JavaScript strings, so a TeX backslash is
   * written twice; a single one is silently dropped or turned into a control
   * character. TeX outside `$` reaches the reader as source (HAZARD 9).
   */
  it("writes EquationReveal terms as math the component can typeset", () => {
    const offenders: string[] = [];

    for (const { slug, source } of corpus) {
      for (const [block] of source.matchAll(/<EquationReveal\b[\s\S]*?<\/EquationReveal>/g)) {
        for (const [, field, , raw] of block.matchAll(/\b(symbol|gloss):\s*(["'])((?:[^\\]|\\.)*?)\2/g)) {
          const lone = raw.replace(/\\\\/g, "").match(/\\[^"'\\]/);
          const parts = raw.replace(/\\(.)/g, "$1").split("$");
          let problem = "";
          if (lone) problem = `single backslash ${lone[0]}`;
          else if (parts.length % 2 === 0) problem = "unpaired $";
          else {
            try {
              parts.filter((_, i) => i % 2 === 1).forEach((tex) => renderMath(tex));
            } catch (error) {
              problem = String(error);
            }
          }
          if (problem) offenders.push(`${slug}: ${field} ${raw} (${problem})`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  /**
   * HAZARD 4 — editor/build temp files left in tracked content.
   *
   * Atomic-write tooling leaves `*.tmp.<pid>.<hash>` siblings behind when a
   * write is interrupted. They are invisible to the lesson loader (it only
   * globs `.mdx`) but they do get committed, and a half-written copy of a
   * lesson sitting next to the real one is a genuine hazard for whoever
   * greps the corpus next.
   */

  /**
   * HAZARD 5 — a lesson uses a component that is neither imported in that file
   * nor registered globally.
   *
   * MDX resolves an unknown capitalised tag to `undefined` at render time, so
   * the failure surfaces as a React error on that one page — not as a build
   * error, and not on any page a spot-check is likely to open. With 219
   * lessons, 66 globally-registered components, and per-file imports in every
   * single file, "did I import that?" is not something review reliably
   * catches. This is the check that would have caught the seven new
   * visualization components being used before they were registered.
   */
  it("only uses components that are registered globally or imported locally", () => {
    const registry = readFileSync(
      path.resolve(import.meta.dirname, "../../../mdx-components.tsx"),
      "utf8",
    );

    // The `components` map's keys: either `Name,` shorthand or `Name: X,`.
    const registered = new Set<string>();
    const mapBody = registry.slice(registry.indexOf("const components"), registry.indexOf("export function useMDXComponents"));
    for (const match of mapBody.matchAll(/^\s{2}([A-Z][A-Za-z0-9]*)\s*[,:]/gm)) {
      registered.add(match[1]);
    }

    // Tags MDX/markdown provides itself, plus the ones the pipeline injects.
    const BUILT_IN = new Set(["Fragment"]);

    const offenders: string[] = [];
    // Guards the guard. The scan strips code fences and quoted strings before
    // looking for tags (see below), and an over-eager strip would silently
    // leave nothing to check — a test that can no longer fail. Track what was
    // actually seen and assert it is a plausible number.
    const seenAcrossCorpus = new Set<string>();

    for (const { slug, source } of corpus) {
      const localImports = new Set<string>();
      for (const match of source.matchAll(/^import\s+(?:\{([^}]*)\}|([A-Za-z0-9_]+))\s+from/gm)) {
        if (match[1]) {
          for (const name of match[1].split(",")) {
            const cleaned = name.replace(/\bas\b.*$/, "").replace(/\btype\b/, "").trim();
            if (cleaned) localImports.add(cleaned);
          }
        } else if (match[2]) {
          localImports.add(match[2]);
        }
      }

      // Strip fenced code, inline code and quoted strings before looking for
      // tags. Lessons legitimately write expectation values in ASCII as
      // `<A>` / `<H>` inside prop strings and prose, which is notation, not
      // JSX — scanning the raw source reports those as missing components.
      const scannable = source
        .replace(/```[\s\S]*?```/g, "")
        .replace(/`[^`\n]*`/g, "")
        .replace(/"(?:[^"\\]|\\.)*"/g, '""')
        .replace(/'(?:[^'\\]|\\.)*'/g, "''");

      const used = new Set<string>();
      for (const match of scannable.matchAll(/<([A-Z][A-Za-z0-9]*)[\s/>]/g)) {
        used.add(match[1]);
      }

      for (const name of used) {
        seenAcrossCorpus.add(name);
        if (registered.has(name) || localImports.has(name) || BUILT_IN.has(name)) continue;
        offenders.push(`${slug} uses <${name}> but neither imports nor has it registered`);
      }
    }

    // The mapping is deliberately small now: it keeps only broadly-used
    // components, and narrowly-used ones are imported explicitly by the
    // lessons that use them (see the policy comment in src/mdx-components.tsx
    // and the ≤30 budget in src/lib/design/__tests__/mdxMapping.test.ts).
    // This bound only guards against the parser silently matching nothing.
    expect(registered.size, "parsed no components out of mdx-components.tsx").toBeGreaterThan(15);
    expect(
      seenAcrossCorpus.size,
      "the tag scan found almost no components — the strip step is probably too aggressive",
    ).toBeGreaterThan(30);
    expect(offenders, "an unregistered component renders as undefined at runtime, with no build error").toEqual([]);
  });

  /**
   * HAZARD 6 — a `|` inside `$...$` in a table row.
   *
   * A table splits on every bare `|` before it looks for math, so `$|1,0\rangle$`
   * becomes two cells holding half a formula each. Write `\lvert`, `\rvert` or
   * `\vert`. An escaped `\|` stays in its cell and is TeX's double bar, so it
   * is left alone.
   */
  it("has no bare `|` inside math in a table row", () => {
    const offenders: string[] = [];
    let tables = 0;

    for (const { slug, source, tree } of parsedCorpus()) {
      const lines = source.split(/\r?\n/);
      for (const { node } of walkTree(tree)) {
        if (node.type !== "table") continue;
        tables += 1;
        for (let n = node.position!.start.line; n <= node.position!.end.line; n += 1) {
          const spans = lines[n - 1].match(/(?<!\\)\$(?:\\.|[^$\\])*\$/g) ?? [];
          if (spans.some((span) => /(?<!\\)\|/.test(span))) offenders.push(`${slug}:${n}`);
        }
      }
    }

    expect(tables, "parsed almost no tables").toBeGreaterThan(50);
    expect(offenders, "a bare `|` in math splits the table cell").toEqual([]);
  });

  /**
   * HAZARD 7 — a table whose rows do not all have the header's cell count.
   * Short rows are padded and long ones truncated without a word, so content
   * moves under the wrong heading or disappears.
   */
  it("gives every table row the same number of cells as its header", () => {
    const offenders: string[] = [];

    for (const { slug, source, tree } of parsedCorpus()) {
      const tableLines = new Set<number>();
      for (const { node } of walkTree(tree)) {
        if (node.type !== "table") continue;
        const { start, end } = node.position!;
        for (let n = start.line; n <= end.line; n += 1) tableLines.add(n);
        const [header, ...rows] = node.children!;
        for (const row of rows) {
          if (row.children!.length !== header.children!.length) {
            offenders.push(
              `${slug}:${row.position!.start.line} has ${row.children!.length} cells, header has ${header.children!.length}`,
            );
          }
        }
      }

      // A delimiter row whose header does not match it is not a table at all:
      // the whole block prints as a paragraph full of pipes.
      source
        .replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\n]/g, ""))
        .split(/\r?\n/)
        .forEach((line, index) => {
          if (/^\s*\|(\s*:?-+:?\s*\|)+\s*$/.test(line) && !tableLines.has(index + 1)) {
            offenders.push(`${slug}:${index + 1} looks like a table but does not parse as one`);
          }
        });
    }

    expect(offenders).toEqual([]);
  });

  /**
   * HAZARD 8 — `\*` in math. It is a markdown escape, not a TeX command, so
   * KaTeX prints it in red as literal source. Write `^*`.
   */
  it("has no `\\*` in math", () => {
    const offenders: string[] = [];
    let formulas = 0;

    for (const { slug, tree } of parsedCorpus()) {
      for (const { node } of walkTree(tree)) {
        if (node.type !== "inlineMath" && node.type !== "math") continue;
        formulas += 1;
        // An even run of backslashes before `*` is a line break, then a star.
        if (/(?<!\\)(\\\\)*\\\*/.test(node.value!)) {
          offenders.push(`${slug}:${node.position!.start.line} ${node.value!.slice(0, 40)}`);
        }
      }
    }

    expect(formulas, "parsed almost no math").toBeGreaterThan(1000);
    expect(offenders, "`\\*` is not a TeX command").toEqual([]);
  });

  /**
   * HAZARD 9 — markdown or TeX source as plain text: a JSX string prop, a
   * string inside a `{...}` expression or an exported constant, the text of an
   * SVG label, or lesson text outside `$...$`. None of these pass through
   * markdown or KaTeX, so the reader sees `**not**`, `E_n` or `e^{-ixt}`
   * exactly as typed. Use Unicode (Eₙ, x², ψ), or in lesson text `$...$`.
   */
  it("passes no markdown or TeX source as plain text", () => {
    const offenders: string[] = [];
    let strings = 0;

    for (const { slug, tree } of parsedCorpus()) {
      for (const { text, line } of readerStrings(tree)) {
        strings += 1;
        const hit = SOURCE_SHAPES.find(([, pattern]) => pattern.test(text));
        if (hit) offenders.push(`${slug}:${line} ${hit[0]}: ${text.match(hit[1])![0].slice(0, 60)}`);
      }
    }

    expect(strings, "found almost no strings to check").toBeGreaterThan(2000);
    expect(offenders, "this source reaches the reader as typed").toEqual([]);
  });

  // A formula cut into pieces of `$...$` and Unicode leaves `∇_R` between
  // them, which no shape above sees because `∇` is not a letter.
  it("has no `_` outside `$...$` in a string prop", () => {
    const offenders: string[] = [];
    for (const { slug, tree } of parsedCorpus()) {
      for (const { node } of walkTree(tree)) {
        const plain = TYPESETS.has(node.name ?? "") ? mathTypeset : asTyped;
        for (const attribute of node.attributes ?? []) {
          if (attribute.type !== "mdxJsxAttribute" || NOT_PROSE.test(attribute.name!)) continue;
          const value = attribute.value as string | Node | null;
          const texts = typeof value === "string" ? [value] : [...estreeStrings(value?.data?.estree)];
          for (const text of texts) {
            if (plain(text).includes("_")) offenders.push(`${slug}: ${attribute.name}: ${text.slice(0, 80)}`);
          }
        }
      }
    }
    expect(offenders, "an underscore reaches the reader as typed").toEqual([]);
  });

  it("recognises each source shape it looks for, and leaves plain text alone", () => {
    const found = (text: string) => SOURCE_SHAPES.some(([, pattern]) => pattern.test(text));
    for (const bad of [
      "is **not** expressible",
      "see [the lesson](/lessons/a/b)",
      "call `solve`",
      "this is *not* so",
      "levels E_n",
      "e^{-ixt} and Ham. sim",
      "x^2",
      "the state \\psi",
      "energy $E$",
    ]) {
      expect(found(bad), bad).toBe(true);
    }
    for (const good of ["Eₙ = ħω(n + ½)", "a C*-algebra and ψ* = ψ", "[X, Z] (they anticommute)", "costs O(1/ε)"]) {
      expect(found(good), good).toBe(false);
    }
  });

  it("leaves no editor temp files in the lesson corpus", () => {
    const strays: string[] = [];

    function walk(dir: string) {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (!entry.name.endsWith(".mdx")) {
          strays.push(path.relative(LESSONS_DIR, full).replace(/\\/g, "/"));
        }
      }
    }

    walk(LESSONS_DIR);
    expect(strays, "non-.mdx files found in the lesson corpus").toEqual([]);
  });
});
