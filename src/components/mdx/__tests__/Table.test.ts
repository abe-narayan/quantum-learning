import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Table } from "@/components/mdx/Table";
import { MathHtml } from "@/lib/math/MathHtml";

/** A four column table, which reads as records on a phone. */
function table(head: unknown, first: unknown) {
  const row = (cell: "th" | "td", values: unknown[]) =>
    h("tr", null, ...values.map((value, i) => h(cell, { key: i }, value as string)));
  return renderToStaticMarkup(
    h(
      Table,
      null,
      h("thead", null, row("th", [head, "b", "c", "d"])),
      h("tbody", null, row("td", [first, "2", "3", "4"]))
    )
  );
}

describe("a table's phone records", () => {
  it("prints the column name with a row head that is a bare number", () => {
    const formula = h(MathHtml, { html: "<math><mi>σ</mi></math>" });
    expect(table(formula, 0.2)).toMatch(/class="cell-name">.*<math>.* = <\/span>0\.2<\/th>/);
    expect(table("Distance", "3")).toContain('class="cell-name">Distance </span>3</th>');
    const half = h(MathHtml, { html: "<math><mn>0.5</mn></math>" });
    expect(table(formula, half)).toContain("cell-name");
  });

  it("leaves a row head that names itself", () => {
    expect(table("Platform", "Trapped ions")).not.toContain("cell-name");
    expect(table("Postulate", "1. States")).not.toContain("cell-name");
    const ket = h(MathHtml, { html: "<math><mo>|</mo><mn>00</mn><mo>⟩</mo></math>" });
    expect(table("Input", ket)).not.toContain("cell-name");
  });

  it("stacks three columns only when a row is long", () => {
    const three = (cell: string) => {
      const row = (tag: "th" | "td") => h("tr", null, ...[cell, "b", "c"].map((v, i) => h(tag, { key: i }, v)));
      return renderToStaticMarkup(h(Table, null, h("thead", null, row("th")), h("tbody", null, row("td"))));
    };
    expect(three("Physical state is a unit vector, up to phase")).toContain('class="records"');
    expect(three("20")).not.toContain("records");
  });
});
