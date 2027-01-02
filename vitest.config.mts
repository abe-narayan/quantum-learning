import path from "node:path";
import { defineConfig, type Plugin } from "vitest/config";
import { compile } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeSlug from "rehype-slug";
import rehypeMath from "./src/lib/mdx/rehypeMath.mjs";
import rehypeAnswers from "./src/lib/mdx/rehypeAnswers.mjs";
import remarkCurlyQuotes from "./src/lib/mdx/remarkCurlyQuotes.mjs";
import remarkSimulatorLinks from "./src/lib/mdx/remarkSimulatorLinks.mjs";

// Vite/Vitest has no built-in .mdx loader (that's Next's @next/mdx +
// @mdx-js/loader, which is webpack-only). This plugin recompiles .mdx files
// with the same remark/rehype pipeline as next.config.ts so that tests can
// dynamically import real lesson content (see src/lib/content/lessons.ts and
// its integrity test), the same way `next build` does.
function mdx(): Plugin {
  return {
    name: "quantum-learning-mdx",
    enforce: "pre",
    async transform(code, id) {
      if (!id.endsWith(".mdx")) return null;
      const compiled = await compile(
        { value: code, path: id },
        {
          jsx: false,
          remarkPlugins: [remarkGfm, remarkMath, remarkCurlyQuotes, remarkSimulatorLinks],
          // Kept in step with next.config.ts (including rehype-slug, so
          // heading ids exist in test renders) so `lessonRender.test.ts`
          // exercises the real output rather than a pipeline the site never
          // runs.
          rehypePlugins: [rehypeSlug, rehypeMath, rehypeAnswers],
        }
      );
      return { code: String(compiled), map: null };
    },
  };
}

export default defineConfig({
  plugins: [mdx()],
  resolve: {
    alias: {
      // Mirrors tsconfig.json's "@/*" path so tests can use the same
      // imports as application code (needed once problem content files
      // started importing each other and the engine via "@/...").
      "@": path.resolve(import.meta.dirname, "./src"),
      // What Next uses for the App Router. The plain specifier is the Pages
      // Router version, which draws nothing on the server, so lesson figures
      // would be missing from every test without any test failing.
      "next/dynamic": "next/dist/shared/lib/app-dynamic",
    },
  },
  test: {
    // `scripts/` is included as well as `src/`: the three `generate-*.mjs`
    // generators and their shared `lib/extract.mjs` brace-scanner are build
    // infrastructure, not application code, but they are the only thing
    // standing between a malformed meta block and a silently truncated
    // registry — and a suite that never runs guards nothing. Their tests
    // live in `scripts/__tests__/`.
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    // The lesson-corpus integrity test dynamically imports 150+ real MDX
    // modules (each of which imports its own visualizations/quantum-engine
    // code); give it real headroom instead of the 5s default.
    testTimeout: 60_000,
    // Keeps transformed modules on disk between runs. The corpus tests load
    // hundreds of lessons and problems, and most runs change none of them.
    experimental: { fsModuleCache: true },
  },
});
