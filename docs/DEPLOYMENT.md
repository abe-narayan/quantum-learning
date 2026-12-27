# Building and deploying

A guide. Read it before changing the build pipeline, the math pipeline, or
anything that loads the whole corpus.

## What gets built

`next build` prerenders every page and `next start` serves them (there is no
`output: "export"`, so the security headers in `next.config.ts` apply). The only
code that runs on request is the account, report and email routes under `/api`
and `/auth/callback`. `.next/prerender-manifest.json` lists the prerendered
routes: among them every lesson and its share card, every problem and its
practice data file, the courses and the simulators.

`npm run build` runs the generators first (`prebuild`) and type-checks. Never
pass `--reporter=basic` to Vitest: it fails to load, runs no test and still
exits 0, so a run of zero tests looks like a pass.

**Before building on a machine that has run the dev server:**

1. `node scripts/audit/dev-lesson.mjs --clear`, to remove the development lesson
   routes.
2. Delete `.next/dev`. `tsconfig.json` includes the types in it, and they still
   name the removed routes, which fails the type check.

## Memory

Vercel's Basic build machine has 8 GB, and builds there are effectively
always cold, because the build cache for this corpus does not fit its cap.

In August 2026 cold builds died there. `rehype-katex` turned each formula into
hundreds of JSX calls, 3.4 MB of MDX became about 82 MB of JavaScript, and
Turbopack held all of it at about 6.3 GB. The fix was to emit one string per
formula (`src/lib/mdx/rehypeMath.mjs`, now Temml MathML, which is smaller
again). What keeps it fixed:

- One string per formula. Never turn math back into element trees.
- Metadata comes from **generated files read as text**. The generators never
  import a lesson or a problem. "Just import the corpus to read its titles"
  brings the failure back.
- The global MDX mapping is capped (`mdxMapping.test.ts`), because everything in
  it is compiled into every lesson.
- Lessons load interactive figures through `visualizations/lazy.ts`.
- `experimental.turbopackRustReactCompiler` is on and
  `enablePrerenderSourceMaps` is off, both for memory (the comments in
  `next.config.ts` say why).

None of these measures memory, and a growing corpus trips none of them. Measure:

```
node scripts/audit/build-memory.mjs --cold [--budget-mb 5000]
```

It runs a real build, samples only that build's processes, and fails over the
budget. `--cold` clears `.next/cache`, which is the case Vercel is in. A busy
machine reports a **lower** peak, because work runs less in parallel, so compare
the wall time before trusting a number.

The last cold peaks recorded are 4,408 and 4,546 MB, on 2026-08-30. They predate
Temml and the December 2026 rebuild, which added many routes, so measure again
before relying on the margin.

## Page weight

After a build, `node scripts/audit/first-load.mjs` reports the JavaScript a
first visit downloads for each kind of page and fails over its limits.

## Vercel settings

- Machine: Basic on the Hobby plan (8 GB, 2 vCPU, checked 2026-12-27). Enhanced (16 GB) is the way out if the
  corpus outgrows it.
- `VERCEL_BUILD_SYSTEM_REPORT=1` makes each build report its memory and disk
  use, so a regression shows as a record instead of a silent stall.
- `NODE_OPTIONS=--max-old-space-size` does not help: Turbopack's memory is
  native, and Next drops the flag in its workers.
- Node: `package.json` asks for 24.x, and CI runs 24. The generators need 22.18
  or newer.
- `vercel.json` holds the one daily cron job, for accounts.

## Accounts and email

Optional; with no variables the site builds and works without them. The
variables are in [`ACCOUNTS_SETUP.md`](ACCOUNTS_SETUP.md). Pages read them at
build time, so **a changed variable needs a new deployment**.

## Fallback

`next build --webpack` still works in Next 16 and was the workaround before the
math fix. The Turbopack-only keys under `experimental` in `next.config.ts` must
be removed for it. It has not been tried on the current tree.

## Variables for local runs

| Variable | Effect |
| --- | --- |
| `SQ_LEAN_DEV=1` | `next dev` without source maps, to save memory |
| `NEXT_DIST_DIR`, `NEXT_TSCONFIG_PATH` | a second build or dev server beside the first |
