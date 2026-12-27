/**
 * Measures every lesson's labelled equation at the width of a 390 px phone.
 * One that is wider than the column is cut off, and its leader labels give way
 * to a list (src/lib/math/LabeledEquation.tsx).
 *
 *   node scripts/audit/limit.mjs browser node scripts/audit/labeled.mjs
 *
 * The equations are typeset from the MDX source with the site's renderer and
 * font and measured in Chrome, so no dev server is needed. Exits 1 if any is
 * too wide.
 *
 * Why this exists: six of them were cut off on phones, and nothing but a look
 * at that lesson at that width could show it.
 */
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { renderMath } from "../../src/lib/math/renderMath.mjs";
import { launchChrome, Page } from "./cdp.mjs";

const SRC = path.resolve(import.meta.dirname, "../../src");
const LESSONS = path.join(SRC, "content/lessons");
/** The lesson column of a 390 px phone, and --t5 there (app/globals.css). */
const COLUMN = 350;
const SIZE = 31;

const equations = readdirSync(LESSONS, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".mdx"))
  .flatMap((file) => {
    const source = readFileSync(path.join(LESSONS, file), "utf8");
    return [...source.matchAll(/^<LabeledEquation\b[\s\S]*?^<\/LabeledEquation>/gm)].map(([block]) => ({
      lesson: path.basename(file, ".mdx"),
      tex: block.match(/\$\$([\s\S]+?)\$\$/)[1].trim(),
    }));
  });
if (equations.length === 0) throw new Error("found no <LabeledEquation> in the lessons");

const css = readFileSync(path.join(SRC, "lib/math/temml.css"), "utf8");
const font = pathToFileURL(path.join(SRC, "app/fonts/SQMath.woff2"));
const page = path.join(mkdtempSync(path.join(tmpdir(), "sq-labeled-")), "index.html");
writeFileSync(
  page,
  `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: SQ; src: url("${font}"); }
:root { --font-math: SQ; }
${css}
body { margin: 0; font: ${SIZE}px SQ; }
math.tml-display { width: max-content; margin: 0; }
</style>` + equations.map(({ tex }) => `<div>${renderMath(tex, { display: true })}</div>`).join("")
);

const chrome = await launchChrome({ port: 9366 });
let widths;
try {
  const tab = await Page.open(chrome.port, { width: 1200 });
  await tab.goto(pathToFileURL(page).href, { settleMs: 300 });
  widths = await tab.eval(
    `document.fonts.ready.then(() => [...document.querySelectorAll("math")].map((m) => Math.ceil(m.getBoundingClientRect().width)))`
  );
} finally {
  await chrome.close();
}

const wide = equations.map((equation, i) => ({ ...equation, width: widths[i] })).filter(({ width }) => width > COLUMN);
for (const { lesson, width } of wide) console.log(`${lesson}: ${width} px in a ${COLUMN} px column`);
console.log(`${equations.length} labelled equations, ${wide.length} too wide, widest ${Math.max(...widths)} px`);
process.exit(wide.length ? 1 : 0);
