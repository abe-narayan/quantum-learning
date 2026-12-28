import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The site loads nothing from another company's servers, and sends nothing to
 * one except the visit counts /privacy describes. Links the reader chooses to
 * follow are fine; anything else the browser would fetch by itself is not.
 */

const ROOT = process.cwd();
const COUNTS_TO = "https://gateway.umami.is";

function files(dir: string): string[] {
  return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : files(relative);
    return /\.(tsx?|mdx|mjs|css)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [relative] : [];
  });
}

const SOURCES = files("src").map((file) => ({ file, text: readFileSync(path.join(ROOT, file), "utf8") }));

describe("no third-party hosts", () => {
  it("allows only this site in the content security policy, and Umami for the visit counts", () => {
    const config = readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
    const policy = config.match(/const cspHeader = `([\s\S]*?)`/)?.[1];
    expect(policy, "cspHeader not found in next.config.ts").toBeTruthy();
    for (const name of ["default-src", "script-src", "style-src", "img-src", "font-src", "connect-src"]) {
      expect(policy, `${name} is missing`).toContain(`${name} 'self'`);
    }
    expect(policy).toContain(`connect-src 'self' ${COUNTS_TO};`);
    // A source with a host, a bare scheme that reaches any host, or a wildcard.
    expect(policy!.replace(/\$\{[^}]*\}/g, "").replace(COUNTS_TO, "")).not.toMatch(/https?:|wss?:|\*/);
  });

  it("has no element, stylesheet rule or preconnect that fetches from elsewhere", () => {
    const fetched = [
      /<(?:img|script|iframe|video|audio|source|embed|object)\b[^>]*?\s(?:src|data)=\{?["'`](?:https?:)?\/\//i,
      /<(?:ExternalFigure|AnnotatedFigure)\b[^>]*?\ssrc=["'](?:https?:)?\/\//i,
      /<link\b(?=[^>]*rel=["'](?:stylesheet|preconnect|dns-prefetch|preload|prefetch|modulepreload)["'])[^>]*href=["'](?:https?:)?\/\//i,
      /url\(\s*["']?(?:https?:)?\/\//i,
      /@import\s+["'](?:https?:)?\/\//i,
    ];
    const found = SOURCES.flatMap(({ file, text }) =>
      fetched.filter((pattern) => pattern.test(text)).map((pattern) => `${file}: ${pattern.source}`)
    );
    expect(found).toEqual([]);
  });

  it("counts visits only as /privacy says", () => {
    const layout = readFileSync(path.join(ROOT, "src/app/layout.tsx"), "utf8");
    const tag = layout.match(/<script\s+defer\s+src="\/umami\.js"[^>]*>/)?.[0];
    expect(tag, "the counting script is not in the layout").toBeTruthy();
    for (const attribute of [
      'data-domains="studyquantum.org"',
      'data-do-not-track="true"',
      'data-exclude-search="true"',
      'data-exclude-hash="true"',
    ]) {
      expect(tag).toContain(attribute);
    }
    // Off unless asked for: error reports and page timings, which /privacy does not mention.
    expect(tag).not.toMatch(/data-(?:errors|performance|distinct-id|host-url)/);

    const script = readFileSync(path.join(ROOT, "public/umami.js"), "utf8").replace(/^\/\*![\s\S]*?\*\//, "");
    const hosts = new Set(script.match(/https?:\/\/[a-z][\w.-]+/g));
    hosts.delete("https://localhost");
    expect([...hosts]).toEqual([COUNTS_TO]);
    expect(script).not.toMatch(/\.cookie\b|setItem/);
  });

  it("installs no analytics, advertising or session-recording package", () => {
    const manifest = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const tracking = /analytics|speed-insights|gtag|gtm|segment|hotjar|posthog|plausible|mixpanel|amplitude|fullstory|logrocket|clarity|adsense/i;
    const names = Object.keys({ ...manifest.dependencies, ...manifest.devDependencies });
    expect(names.filter((name) => tracking.test(name))).toEqual([]);
  });
});
