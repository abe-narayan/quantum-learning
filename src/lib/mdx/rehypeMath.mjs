import { takePunctuation } from "../math/glue.mjs";
import { renderMath, renderMathOrSource } from "../math/renderMath.mjs";

const ENDS_IN_RELATION = /(?:[=<>]|\\(?:approx|equiv|sim|simeq|propto|leq?|geq?|neq|to|rightarrow|mapsto|in))\s*$/;

/**
 * Typesets math at compile time. Each formula becomes ONE MDX JSX node,
 * `<MathHtml html="…"/>` (components/mdx/MathHtml.tsx), carrying the MathML as
 * a single string.
 *
 * One string rather than a tree of elements is a build-memory decision: the
 * corpus holds some 34,000 formulas, and as element trees their compiled JS
 * once took the cold build past Vercel's 8 GB (docs/DEPLOYMENT.md).
 *
 * It matches what `rehype-katex` matched: elements classed `math-inline`
 * (`$…$`), `math-display` (block `$$…$$`) and `language-math` code inside
 * `<pre>` (```math fences). Brackets and punctuation that touch an inline
 * formula move into its string, so a line never breaks between them.
 *
 * TeX that does not parse is reported on the file and shown as its source.
 *
 * Loaded by absolute path from next.config.ts, hence plain .mjs and a
 * hand-rolled walk.
 */
export default function rehypeMath() {
  return (tree, file) => walk(tree, file);
}

function walk(node, file) {
  const children = node?.children;
  if (!Array.isArray(children)) return;

  for (let i = 0; i < children.length; i++) {
    const child = children[i];

    if (child?.type === "element") {
      // ```math fences: the classed <code> sits inside a <pre>; the <pre> is
      // what gets replaced, and fences are always display math.
      if (child.tagName === "pre") {
        const code = child.children?.find(
          (c) => c?.type === "element" && c.tagName === "code" && hasClass(c, "language-math")
        );
        if (code) {
          children[i] = mathNode(textOf(code), true, {}, file, code);
          continue;
        }
      }

      const inline = hasClass(child, "math-inline");
      const display = hasClass(child, "math-display") || (!inline && hasClass(child, "language-math"));
      if (inline || display) {
        const previous = children[i - 1]?.type === "text" ? children[i - 1] : null;
        const next = children[i + 1]?.type === "text" ? children[i + 1] : null;
        let touching = {};
        if (!display) {
          touching = takePunctuation(previous?.value, next?.value);
          if (previous) previous.value = touching.previous;
          if (next) next.value = touching.next;
          // A formula that ends in a relation keeps its space after it, so
          // the typed one would double it: "γ =  0.6".
          if (next && ENDS_IN_RELATION.test(textOf(child))) next.value = next.value.trimStart();
        }
        children[i] = mathNode(textOf(child), display, touching, file, child);
        continue;
      }
    }

    // Into everything with children: math inside JSX components lives under
    // mdxJsxFlowElement and mdxJsxTextElement nodes.
    walk(child, file);
  }
}

function mathNode(tex, display, { before, after }, file, source) {
  let html;
  try {
    html = renderMath(tex, { display, before, after });
  } catch (error) {
    file?.message?.("Could not typeset math", {
      cause: error,
      place: source?.position,
      ruleId: "parseerror",
      source: "rehype-math",
    });
    html = renderMathOrSource(tex, { display, before, after });
  }

  const attributes = [{ type: "mdxJsxAttribute", name: "html", value: html }];
  if (display) attributes.push({ type: "mdxJsxAttribute", name: "display", value: null });
  return {
    type: display ? "mdxJsxFlowElement" : "mdxJsxTextElement",
    name: "MathHtml",
    attributes,
    children: [],
  };
}

function hasClass(node, name) {
  const className = node.properties?.className;
  if (Array.isArray(className)) return className.includes(name);
  return typeof className === "string" && className.split(/\s+/).includes(name);
}

/** Math elements produced by remark-math only ever contain text nodes. */
function textOf(node) {
  if (node.type === "text") return node.value;
  if (!Array.isArray(node.children)) return "";
  return node.children.map(textOf).join("");
}
