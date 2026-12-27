/**
 * Prepares the hidden answers under practice questions, which lessons write as
 * `<details className="answer-reveal">` with `<summary>Answer</summary>`:
 *
 * - the summary reads "Show answer", or "Hide answer" once open;
 * - the answer is wrapped, so it can sit under a hairline;
 * - a numbered list that holds answers is classed "panel practice", which
 *   globals.css sets as one white panel.
 */
export default function rehypeAnswers() {
  return visit;
}

const isDetails = (node) =>
  node.name === "details" &&
  node.attributes.some((attribute) => attribute.name === "className" && attribute.value === "answer-reveal");

const textOf = (node) => (node.type === "text" ? node.value : (node.children ?? []).map(textOf).join(""));

const element = (tagName, className, children) => ({
  type: "element",
  tagName,
  properties: { className: [className] },
  children,
});

const span = (className, value) => element("span", className, [{ type: "text", value }]);

function visit(node) {
  for (const child of node.children ?? []) visit(child);

  if (node.tagName === "ol" && node.children.some((item) => item.children?.some(isDetails))) {
    node.properties.className = ["panel", "practice"];
  }

  if (!isDetails(node)) return;
  const summary = node.children.find((child) => child.name === "summary");
  if (!summary) return;

  const label = textOf(summary).trim();
  // "Answer" and "A defensible answer" read the same. Other labels stay.
  if (/answer$/i.test(label)) {
    summary.children = [span("show", "Show answer"), span("hide", "Hide answer")];
  }
  node.children = [summary, element("div", "answer-body", node.children.filter((child) => child !== summary))];
}
