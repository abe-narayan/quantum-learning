import path from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { AD_ADDRESSES } from "./src/lib/adAddresses";

// Absolute path to this repo's own rehype plugin — see the rehypePlugins note
// below for why it can't be project-relative. `process.cwd()` is the project
// root here: Next resolves and evaluates next.config from the directory the
// build was started in, which is the only place `next build` is valid.
const MATH_PLUGIN = path.resolve(process.cwd(), "src/lib/mdx/rehypeMath.mjs");

const ANSWERS_PLUGIN = path.resolve(process.cwd(), "src/lib/mdx/rehypeAnswers.mjs");
const QUOTES_PLUGIN = path.resolve(process.cwd(), "src/lib/mdx/remarkCurlyQuotes.mjs");
const SIMULATOR_LINKS_PLUGIN = path.resolve(process.cwd(), "src/lib/mdx/remarkSimulatorLinks.mjs");

// Security headers for this pure-SSG site (no `output: 'export'` — this repo
// has no next.config `output` override, so `next build`/`next start` run the
// default Node server that serves the prerendered pages, meaning
// `headers()` below is honored at request time; see
// node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/headers.md).
//
// CSP notes (see node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md):
// - Nonce-based script-src is NOT used here. Next.js only injects a nonce
//   into a page when the CSP header's nonce is read via a dynamically
//   rendered request (the docs' Proxy-based flow), which requires opting
//   every page out of static rendering. That would defeat the point of this
//   being a pure-SSG app (no backend/DB/proxy), so `'unsafe-inline'` is used
//   for `script-src` instead — this is the docs' own documented fallback
//   for apps "that do not require nonces" (see "Without Nonces" section).
// - `'unsafe-inline'` for `script-src` is required in practice, not just a
//   default: this app ships one static inline script (the no-flash
//   light/dark theme script in src/app/layout.tsx), and — independent of
//   that — every App Router page (static or not) embeds its RSC/"flight"
//   payload in inline `<script>` tags (`self.__next_f.push(...)`) that
//   React needs for hydration; these differ per page/build so they can't be
//   allow-listed by a fixed hash. The inline `application/ld+json`
//   structured-data scripts do NOT need `script-src` permission — browsers
//   only apply `script-src` to elements with an executable script type, and
//   `application/ld+json` isn't one.
// - `'unsafe-inline'` for `style-src` is required too: several simulator
//   components (Bloch sphere canvas, matrix/bar-chart visualizations, etc.)
//   set React `style={{...}}` inline styles to position/size elements from
//   live numeric state, which the CSP style-src directive also governs.
// - `'unsafe-eval'` is added for `script-src` only in development, per the
//   docs ("React uses eval ... to reconstruct server-side error stacks in
//   the browser"; not needed in production).
// - Every directive is our own origin only, except that `connect-src` lets
//   public/umami.js send visit counts to Umami, as /privacy says. Fonts are
//   self-hosted (`next/font` downloads them at build time), lesson photographs
//   are files under public/images/photos, and every other runtime `fetch()`
//   asks for the same-origin search index or our own API routes.
//   src/lib/legal/__tests__/noThirdParty.test.ts fails if a host is added.
const isDev = process.env.NODE_ENV === "development";
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""};
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:;
  font-src 'self';
  connect-src 'self' https://gateway.umami.is;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
`
  .replace(/\s{2,}/g, " ")
  .trim();

const nextConfig: NextConfig = {
  // `npm run dev:accounts` runs a second dev server beside the usual one, which
  // needs its own output folder (and tsconfig, or Next would add that folder to
  // the shared one). Both are unset everywhere else.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  typescript: { tsconfigPath: process.env.NEXT_TSCONFIG_PATH || "tsconfig.json" },
  reactCompiler: true,
  poweredByHeader: false,
  // Build-memory levers (this 219-MDX/821-page corpus OOM'd Vercel's 8GB
  // build container before these + the lesson/problem meta registries):
  // - enablePrerenderSourceMaps defaults to true, which passes
  //   --enable-source-maps to every static-generation worker process; the
  //   memory-usage guide (node_modules/next/dist/docs/01-app/02-guides/
  //   memory-usage.md) recommends disabling it when prerendering OOMs. Cost:
  //   uglier stack traces in build-time prerender errors only — zero change
  //   to the built site.
  // - turbopackRustReactCompiler runs the React Compiler natively in
  //   Turbopack instead of via babel-plugin-react-compiler in Node worker
  //   threads inside the (single) compile process — the Babel pass otherwise
  //   parses essentially every client component during "Creating an
  //   optimized production build", which is the phase Vercel killed.
  //   Experimental in 16.3 but a reimplementation of the same compiler;
  //   verified locally via a full build + corpus render tests.
  enablePrerenderSourceMaps: false,
  experimental: {
    turbopackRustReactCompiler: true,
    // Explicitly kept at its default (true): warm rebuilds reuse
    // .next/cache/turbopack, and measured cold-build peaks on this corpus
    // were HIGHER with the cache disabled.
    turbopackFileSystemCacheForBuild: true,
    // Off in development: with this many lessons and problems the cache grew
    // to 14 GB on disk, and writing it kept the CPU busy. Tried again with
    // turbopackMemoryEviction on 16.3.2: writes took 12 to 19 s and Turbopack
    // panicked once.
    turbopackFileSystemCacheForDev: false,
    // SQ_LEAN_DEV=1 leaves source maps out of `next dev`, which hold much of its
    // memory when many pages are open at once.
    ...(process.env.SQ_LEAN_DEV ? { turbopackSourceMaps: false, turbopackInputSourceMaps: false } : {}),
  },
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  async redirects() {
    // There is no course index at /courses; the curriculum page is it. Not
    // permanent, so a real index could take the URL later.
    return [{ source: "/courses", destination: "/learn", permanent: false }];
  },
  async rewrites() {
    return Object.entries(AD_ADDRESSES).map(([source, destination]) => ({ source, destination }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Superseded by CSP's frame-ancestors below, but kept for older
          // browsers that don't support frame-ancestors.
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
          },
          { key: "Content-Security-Policy", value: cspHeader },
        ],
      },
    ];
  },
};

const withMDX = createMDX({
  options: {
    // Plugins are passed as strings (rather than imported) so they can be
    // used with Turbopack, which can't serialize JS functions.
    remarkPlugins: ["remark-gfm", "remark-math", QUOTES_PLUGIN, SIMULATOR_LINKS_PLUGIN],
    // rehype-slug adds a stable `id` (github-slugger) to every heading node
    // it visits, which the ToC/reading-progress work needs to `<a href="#...">`
    // + `IntersectionObserver` into.
    //
    // `rehypeMath` typesets every formula as MathML at compile time and emits
    // each one as a single `<MathHtml html="…"/>` string node (see its header
    // for why one string). Keep it in step with vitest.config.mts so tests
    // exercise the real pipeline.
    //
    // It is passed as an ABSOLUTE path, not `"./src/lib/mdx/..."`. @next/mdx
    // loads a string plugin with `require.resolve()` from inside
    // `node_modules/@next/mdx/mdx-js-loader.js`, so a project-relative
    // specifier resolves against that package's directory and throws
    // MODULE_NOT_FOUND for every .mdx file in the corpus.
    rehypePlugins: ["rehype-slug", MATH_PLUGIN, ANSWERS_PLUGIN],
  },
});

export default withMDX(nextConfig);
