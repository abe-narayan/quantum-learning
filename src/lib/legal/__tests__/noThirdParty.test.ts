import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The site loads nothing from another company's servers, which is what
 * /privacy says and what keeps a visit from being reported to anyone else.
 * Links the reader chooses to follow are fine; anything the browser would fetch
 * by itself is not.
 */

const ROOT = process.cwd();

function files(dir: string): string[] {
  return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : files(relative);
    return /\.(tsx?|mdx|mjs|css)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [relative] : [];
  });
}

const SOURCES = files("src").map((file) => ({ file, text: readFileSync(path.join(ROOT, file), "utf8") }));

describe("no third-party hosts", () => {
  it("allows only this site in every content security policy directive", () => {
    const config = readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
    const policy = config.match(/const cspHeader = `([\s\S]*?)`/)?.[1];
    expect(policy, "cspHeader not found in next.config.ts").toBeTruthy();
    for (const name of ["default-src", "script-src", "style-src", "img-src", "font-src", "connect-src"]) {
      expect(policy, `${name} is missing`).toContain(`${name} 'self'`);
    }
    // A source with a host, a bare scheme that reaches any host, or a wildcard.
    expect(policy!.replace(/\$\{[^}]*\}/g, "")).not.toMatch(/https?:|wss?:|\*/);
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
