/**
 * The whole site's math, converted: every formula parses, every lesson keeps as
 * many formulas as its source has, and the font has every character used.
 */
import { compile } from "@mdx-js/mdx";
import { readFileSync } from "node:fs";
import path from "node:path";
import { brotliDecompressSync } from "node:zlib";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { beforeAll, describe, expect, it } from "vitest";
import remarkCurlyQuotes from "@/lib/mdx/remarkCurlyQuotes.mjs";
import rehypeMath from "@/lib/mdx/rehypeMath.mjs";
import { renderMath, renderMathOrSource } from "../renderMath.mjs";
import { dataFormulas, lessonFiles, lessonSourceFormulas } from "./corpus";

/** Every character drawn inside a `<math>`, with where it was first seen. */
const used = new Map<string, string>();
function collect(html: string, where: string) {
  for (const [math] of html.matchAll(/<math[\s\S]*?<\/math>/g)) {
    const drawn = math
      .replace(/<[^>]+>/g, "")
      .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
    for (const character of drawn) if (!used.has(character)) used.set(character, where);
  }
}

type Node = { name?: string; attributes?: { name: string; value: unknown }[]; children?: Node[] };

/** Components that typeset the `$...$` in their own strings. */
const TYPESETS = new Set([
  "DerivationStep",
  "EquationReveal",
  "InteractiveSection",
  "MatrixGrid",
  "MatrixGridExplorer",
  "PredictBeforeReveal",
  "QuantumStateDisplay",
]);

function attributeFormulas(node: Node): string[] {
  return (node.attributes ?? []).flatMap(({ value }) => {
    // `options` and `terms` are expressions, where a TeX backslash is written twice.
    const source =
      typeof value === "string" ? value : String((value as { value?: string } | null)?.value ?? "").replace(/\\\\/g, "\\");
    return [...source.matchAll(/\$([^$]+)\$/g)].map((match) => match[1]);
  });
}

describe("lesson math", () => {
  const problems: string[] = [];
  const miscounted: string[] = [];
  let total = 0;

  beforeAll(async () => {
    for (const file of lessonFiles()) {
      const where = path.basename(file);
      let typeset = 0;
      const tally = () => (tree: Node) => {
        const visit = (node: Node) => {
          if (node.name === "MathHtml") {
            typeset += 1;
            collect(String(node.attributes![0].value), where);
          }
          if (TYPESETS.has(node.name ?? "")) {
            for (const tex of attributeFormulas(node)) {
              typeset += 1;
              try {
                collect(renderMath(tex), where);
              } catch (error) {
                problems.push(`${where}: ${tex}: ${(error as Error).message}`);
              }
            }
          }
          node.children?.forEach(visit);
        };
        visit(tree);
      };
      const compiled = await compile(
        { value: readFileSync(file, "utf8"), path: file },
        { remarkPlugins: [remarkGfm, remarkMath, remarkCurlyQuotes], rehypePlugins: [rehypeMath, tally] }
      );
      problems.push(...compiled.messages.map((message) => `${where}:${message.line} ${String(message.cause)}`));
      const written = lessonSourceFormulas(file).length;
      if (written !== typeset) miscounted.push(`${where}: ${written} in the source, ${typeset} typeset`);
      total += typeset;
    }
  }, 600_000);

  it("converts without error", () => {
    expect(problems).toEqual([]);
  });


  it("has as many formulas on each page as in its source", () => {
    expect(miscounted).toEqual([]);
    expect(total).toBeGreaterThan(30_000);
  });
});

describe("problem, glossary, concept and course math", () => {
  it("converts without error", () => {
    const formulas = dataFormulas();
    expect(formulas.length).toBeGreaterThan(1000);
    const offenders = formulas.flatMap(({ where, tex, display }) => {
      try {
        collect(renderMath(tex, { display }), where);
        return [];
      } catch (error) {
        return [`${where}: ${tex}: ${(error as Error).message}`];
      }
    });
    expect(offenders).toEqual([]);
  });
});

describe("numbers", () => {
  it("reads digit, comma, digit as a list, never as one number", () => {
    // `[0,1]` must not print as the decimal 0,1. A comma inside a number is
    // written `{,}`.
    const offenders = [...lessonFiles().flatMap(lessonSourceFormulas), ...dataFormulas()].flatMap(
      ({ where, tex, display }) =>
        !tex.includes("{,}") && /<mn>[^<]*,[^<]*<\/mn>/.test(renderMathOrSource(tex, { display }))
          ? [`${where}: ${tex}`]
          : []
    );
    expect(offenders).toEqual([]);
  });
});

const FONT = path.resolve(import.meta.dirname, "../../../app/fonts/SQMath.woff2");
/** A table's index among the tags WOFF2 knows by number. */
const CMAP = 0;
const MATH = 31;

/** One table of a woff2 file. cmap and MATH are stored untransformed. */
function woff2Table(file: string, wanted: number): Buffer {
  const bytes = readFileSync(file);
  let at = 48;
  const base128 = () => {
    let value = 0;
    for (;;) {
      const byte = bytes[at++];
      value = value * 128 + (byte & 127);
      if (byte < 128) return value;
    }
  };
  const tables = Array.from({ length: bytes.readUInt16BE(12) }, () => {
    const flags = bytes[at++];
    const tag = flags & 63;
    // 63 means the four letters follow, for a tag without a number.
    if (tag === 63) at += 4;
    let length = base128();
    // glyf (10) and loca (11) are transformed at version 0, others otherwise.
    const version = flags >> 6;
    if (tag === 10 || tag === 11 ? version === 0 : version !== 0) length = base128();
    return { tag, length };
  });
  const data = brotliDecompressSync(bytes.subarray(at, at + bytes.readUInt32BE(20)));
  let offset = 0;
  for (const table of tables) {
    if (table.tag === wanted) return data.subarray(offset, offset + table.length);
    offset += table.length;
  }
  throw new Error(`no table ${wanted} in ${file}`);
}

/** The code points a woff2 file has glyphs for. */
function woff2Codepoints(file: string): Set<number> {
  const cmap = woff2Table(file, CMAP);
  const found = new Set<number>();
  for (let i = 0; i < cmap.readUInt16BE(2); i += 1) {
    const subtable = cmap.subarray(cmap.readUInt32BE(8 + 8 * i));
    // Format 4, ranges within 16 bits, is all a small cut of a font may have.
    if (subtable.readUInt16BE(0) === 4) {
      const size = subtable.readUInt16BE(6);
      for (let segment = 0; segment < size; segment += 2) {
        const last = subtable.readUInt16BE(14 + segment);
        const first = subtable.readUInt16BE(16 + size + segment);
        for (let code = first; code <= last && code < 0xffff; code += 1) found.add(code);
      }
    }
    // Format 12, groups of (first, last, glyph). It covers all of Unicode.
    if (subtable.readUInt16BE(0) !== 12) continue;
    for (let group = 0; group < subtable.readUInt32BE(12); group += 1) {
      const first = subtable.readUInt32BE(16 + 12 * group);
      const last = subtable.readUInt32BE(20 + 12 * group);
      for (let code = first; code <= last; code += 1) found.add(code);
    }
  }
  return found;
}

/**
 * Every pair of parts that can meet in a stretched glyph, with the connector
 * length the two share. Extenders may be left out or repeated.
 */
function assemblyJoints(math: Buffer): { minOverlap: number; joints: { glyph: number; shared: number }[] } {
  const variants = math.subarray(math.readUInt16BE(8));
  const count = variants.readUInt16BE(6) + variants.readUInt16BE(8);
  const joints: { glyph: number; shared: number }[] = [];
  for (let i = 0; i < count; i += 1) {
    const construction = variants.subarray(variants.readUInt16BE(10 + 2 * i));
    if (construction.readUInt16BE(0) === 0) continue;
    const assembly = construction.subarray(construction.readUInt16BE(0));
    // After the italics correction (4 bytes): a count, then 10 bytes a part.
    const parts = Array.from({ length: assembly.readUInt16BE(4) }, (_, n) => ({
      glyph: assembly.readUInt16BE(6 + 10 * n),
      start: assembly.readUInt16BE(8 + 10 * n),
      end: assembly.readUInt16BE(10 + 10 * n),
      extender: (assembly.readUInt16BE(14 + 10 * n) & 1) === 1,
    }));
    for (const repeats of [0, 2]) {
      const drawn = parts.flatMap((part) => (part.extender ? Array<typeof part>(repeats).fill(part) : [part]));
      for (let n = 1; n < drawn.length; n += 1) {
        joints.push({ glyph: drawn[n].glyph, shared: Math.min(drawn[n - 1].end, drawn[n].start) });
      }
    }
  }
  return { minOverlap: variants.readUInt16BE(0), joints };
}

describe("the math font", () => {
  // Chromium drops a whole assembly over one short connector, and the arrow of
  // \xrightarrow then stays one character long (sqmath.py, join_arrows).
  it("can join the parts of every stretched glyph", () => {
    const { minOverlap, joints } = assemblyJoints(woff2Table(FONT, MATH));
    expect(joints.length).toBeGreaterThan(100);
    expect(joints.filter((joint) => joint.shared < minOverlap)).toEqual([]);
  });

  it("has a glyph for every character the corpus draws", () => {
    const font = woff2Codepoints(FONT);
    expect(font.has(0x221a)).toBe(true);
    expect(used.size).toBeGreaterThan(150);
    // Invisible operators and the text-style selector have no glyph to draw.
    const invisible = (code: number) => (code >= 0x2061 && code <= 0x2064) || code === 0xfe0e || code === 0xfe00;
    const missing = [...used]
      .map(([character, where]) => ({ code: character.codePointAt(0)!, where }))
      .filter(({ code }) => !font.has(code) && !invisible(code))
      .map(({ code, where }) => `U+${code.toString(16).toUpperCase().padStart(4, "0")} (${where})`);
    expect(missing).toEqual([]);
  });
});

// The faces app/fonts/subsets.py cuts, so that no page downloads a whole font
// for a few of its characters, or the same file under two names.
describe("the cut faces", () => {
  const fonts = path.dirname(FONT);
  const layout = readFileSync(path.join(fonts, "../layout.tsx"), "utf8");
  const face = (name: string) => {
    const from = layout.indexOf(`const ${name} = localFont(`);
    return layout.slice(from, layout.indexOf("});", from));
  };

  it("declares no font file twice, and preloads neither the math nor the cuts", () => {
    const files = [...layout.matchAll(/"\.\/fonts\/([^"]+)"/g)].map((match) => match[1]);
    expect(files.length).toBe(6);
    expect(new Set(files).size).toBe(files.length);
    for (const name of ["mathFont", "stixSymbols", "stixGreek"]) expect(face(name)).toContain("preload: false");
  });

  it.each([
    ["stixSymbols", "SQMath.woff2", "SQSymbols.woff2"],
    ["stixGreek", "STIXTwoText.woff2", "STIXTwoText-Greek.woff2"],
    ["stixGreek", "STIXTwoText-Italic.woff2", "STIXTwoText-GreekItalic.woff2"],
  ])("%s: the cut of %s holds all its unicode-range can select", (name, whole, cut) => {
    const range = [...face(name).matchAll(/U\+([0-9A-F]+)(?:-([0-9A-F]+))?/g)].flatMap(([, first, last]) => {
      const from = parseInt(first, 16);
      return Array.from({ length: parseInt(last ?? first, 16) - from + 1 }, (_, i) => from + i);
    });
    const full = woff2Codepoints(path.join(fonts, whole));
    const small = woff2Codepoints(path.join(fonts, cut));
    const wanted = range.filter((code) => full.has(code));
    expect(wanted.length).toBeGreaterThan(20);
    expect(wanted.filter((code) => !small.has(code))).toEqual([]);
  });
});
