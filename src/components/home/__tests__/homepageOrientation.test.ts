import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import Home from "@/app/page";
import { Footer } from "@/components/layout/Footer";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { COURSES, PILLARS } from "@/lib/content/curriculum";
import { PILLAR_VISUALS } from "@/lib/design/pillars";
import { ENTRY_BAR_MATH } from "@/lib/entryBar";
import { START_LEARNING_HREF, START_LEARNING_SLUG } from "@/lib/nav";

/*
 * The homepage as served, before any client JavaScript: what a first-time
 * visitor is told and can do. `scripts/audit/orientation.mjs` measures where
 * it lands on screen; this pins what is in the HTML.
 */

// The search field moves to /search, and there is no router outside the app.
vi.mock("next/navigation", async (original) => ({ ...(await original()), useRouter: () => ({ push() {} }) }));

const markup = renderToStaticMarkup(await Home());

/** The same page on a build with accounts, with and without email. */
async function withAccounts(settings: Record<string, string>) {
  const names = { SUPABASE_URL: "http://x", SUPABASE_PUBLISHABLE_KEY: "p", SUPABASE_SECRET_KEY: "s", ...settings };
  for (const [name, value] of Object.entries(names)) vi.stubEnv(name, value);
  const html = renderToStaticMarkup(await Home());
  vi.unstubAllEnvs();
  return html;
}

/** Visible text, one space between runs. */
const words = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;|\s+/g, " ");
const text = words(markup);

const linksIn = (html: string) =>
  [...html.matchAll(/<a\b[^>]*?href="([^"]*)"[^>]*>(.*?)<\/a>/g)].map((match) => ({
    href: match[1],
    words: words(match[2]).trim(),
  }));
const links = linksIn(markup);

const ROUTES = new Set([
  "/about",
  "/learn",
  "/try",
  ...COURSES.map((course) => `/courses/${course.slug}`),
  ...PILLARS.map((pillar) => PILLAR_VISUALS[pillar.slug].route),
  ...LESSON_METAS.map((lesson) => `/lessons/${lesson.slug}`),
]);

describe("the homepage, as served", () => {
  it("has one h1, which says what the site covers", () => {
    const headings = [...markup.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/g)];
    expect(headings).toHaveLength(1);
    expect(words(headings[0][1]).trim()).toBe("Courses in quantum mechanics and quantum computing");
  });

  it("says what the site is, that it is free and that no account is needed", () => {
    expect(text).toContain("Lessons, problems and simulators, from school algebra to research papers.");
    expect(text).toContain("Free, with no ads. You don’t need an account.");
  });

  it("says nothing of making an account where there are none", () => {
    expect(text).not.toContain("Make a free account");
    expect(markup).not.toContain("/account");
    expect(markup).not.toContain("data-invite");
  });

  it.each([
    ["with email", { RESEND_API_KEY: "r", EMAIL_FROM: "reader@example.com" }],
    ["without email", { ACCOUNTS_PROVIDERS: "google", RESEND_API_KEY: "", EMAIL_FROM: "" }],
  ])("holds both last lines where there are accounts, %s", async (_, settings) => {
    const html = await withAccounts(settings as Record<string, string>);
    const box = /<div class="[^"]*free[^"]*">(<script.*?<\/script>)<p class="([^"]*)">(.*?)<\/p><p class="([^"]*)">(.*?)<\/p><\/div>/s.exec(html);
    expect(box, "one box with the script and the two lines").not.toBeNull();
    const [, script, plainClass, plain, inviteClass, invite] = box!;
    // Unmarked as served, so the plain line shows until the script has run.
    expect(script).toContain('type="text/javascript"');
    expect(plainClass).toContain("plain");
    expect(plain).toBe("Free, with no ads. You don’t need an account.");
    expect(inviteClass).toContain("invite");
    expect(words(invite).replace(/ ,/g, ",")).toBe(
      "Free, with no ads, and no account needed. Make a free account to keep your progress on every device.",
    );
    expect(linksIn(invite)).toEqual([{ href: "/account?next=/", words: "Make a free account" }]);
    expect(linksIn(html)[0].words).toBe("Start learning");
    expect(html.match(/Make a free account/g)).toHaveLength(1);
  });

  it("hides the other line from everyone, screen readers included", () => {
    const css = readFileSync(path.resolve(import.meta.dirname, "../library.module.css"), "utf8").replace(/\s+/g, " ");
    expect(css).toContain(".free:not([data-invite]) > .invite, .free[data-invite] > .plain { display: none; }");
  });

  it("has one start action, to the first lesson, ahead of everything else on the page", () => {
    const start = links.filter((link) => link.words === "Start learning");
    expect(start).toHaveLength(1);
    expect(start[0].href).toBe(START_LEARNING_HREF);
    expect(links[0]).toStrictEqual(start[0]);
    expect(links.map((link) => link.href)).toContain("/learn");
  });

  it("sends a search to the results page, without any script", () => {
    const form = /<form role="search"[^>]*>.*?<\/form>/.exec(markup)?.[0];
    expect(form).toContain('action="/search"');
    expect(form).toContain('method="get"');
    expect(form).toContain('name="q"');
    expect(form).toContain('type="submit"');
  });

  it("names the first lesson from the registry, and what it needs", () => {
    const first = LESSON_METAS.find((lesson) => lesson.slug === START_LEARNING_SLUG)!;
    expect(text).toContain(`First lesson, ${first.estimatedMinutes} min: ${first.title}`);
    expect(text).toContain(`Needs only ${ENTRY_BAR_MATH}.`);
  });

  it("offers the one-question page under the lesson, and one link to lesson 1 on its sheet", () => {
    expect(links).toContainEqual({ href: "/try", words: "Guess what happens with three magnets in a row" });
    const title = LESSON_METAS.find((lesson) => lesson.slug === START_LEARNING_SLUG)!.title;
    expect(links.filter((link) => link.words === title)).toEqual([{ href: START_LEARNING_HREF, words: title }]);
  });

  it("links only to pages that exist, apart from the first figure's source", () => {
    for (const { href } of links) {
      if (href.startsWith("https://physicstoday.aip.org/")) continue;
      expect(ROUTES.has(href.split("#")[0]), `${href} is not a route this site builds`).toBe(true);
    }
  });

  it("lists courses of the two starting tracks, with lesson counts taken from the registry", () => {
    for (const slug of ["quantum-mechanics", "quantum-computing"]) {
      const listed = COURSES.filter((course) => course.pillar === slug).slice(0, 4);
      for (const course of listed) {
        const row = links.find((link) => link.href === `/courses/${course.slug}`);
        const count = LESSON_METAS.filter((lesson) => lesson.course === course.slug).length;
        expect(row?.words, course.title).toContain(course.title);
        expect(row?.words, course.title).toContain(`${count} lessons`);
      }
    }
  });

  it("says how many courses each starting track has, and links to them", () => {
    for (const pillar of PILLARS.slice(0, 2)) {
      const count = COURSES.filter((course) => course.pillar === pillar.slug).length;
      expect(links).toContainEqual({
        href: PILLAR_VISUALS[pillar.slug].route,
        words: `All ${count} ${pillar.title.toLowerCase()} courses`,
      });
    }
  });

  it("names the other four tracks, each a link, and leads to every course", () => {
    for (const pillar of PILLARS.slice(2)) {
      expect(links, pillar.title).toContainEqual({ href: PILLAR_VISUALS[pillar.slug].route, words: pillar.title });
    }
    expect(text).toContain("build on these two tracks.");
    expect(links).toContainEqual({ href: "/learn", words: `All ${COURSES.length} courses` });
  });

  it("says how the answers are checked, and the page's footer says where to report a mistake", () => {
    expect(text).toContain("Every numeric answer is recomputed by automated tests.");
    // Who makes the site is on the About page only, by the owner's wish.
    expect(text).not.toMatch(/\bAbe\b|high school/);
    expect(links).toContainEqual({ href: "/about#verification", words: "How answers are checked" });
    const footer = linksIn(renderToStaticMarkup(createElement(Footer)));
    expect(footer).toContainEqual({ href: "/report", words: "Report a mistake" });
  });
});
