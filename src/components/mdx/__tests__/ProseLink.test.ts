import { createElement, type ComponentPropsWithoutRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { IntentLink } from "@/components/ui/IntentLink";
import { ProseLink } from "@/components/mdx/ProseLink";

const element = (props: ComponentPropsWithoutRef<"a">) => ProseLink({ children: "text", ...props });
const html = (props: ComponentPropsWithoutRef<"a">) => renderToStaticMarkup(createElement(ProseLink, props, "text"));

describe("ProseLink", () => {
  it("changes page without a reload for a page of the site", () => {
    for (const href of ["/lessons/a/b/c", "/simulators/bloch-sphere", "/glossary#qubit", "/courses?from=1.5"]) {
      expect(element({ href }).type, href).toBe(IntentLink);
      expect(html({ href })).toBe(`<a href="${href}">text</a>`);
    }
  });

  it("leaves a hash link, a file, a download and mail plain", () => {
    for (const props of [
      { href: "#section" },
      { href: "/feed.xml" },
      { href: "/images/photos/a.jpg" },
      { href: "/api/export", download: true },
      { href: "mailto:a@example.org" },
    ]) {
      expect(element(props).type, props.href).toBe("a");
      expect(html(props)).not.toContain("target=");
    }
  });

  it("opens another site in a new tab and says so", () => {
    expect(html({ href: "https://arxiv.org/abs/1208.0928" })).toBe(
      '<a href="https://arxiv.org/abs/1208.0928" target="_blank" rel="noopener noreferrer">text<span class="sr-only"> (opens in a new tab)</span></a>',
    );
  });
});
