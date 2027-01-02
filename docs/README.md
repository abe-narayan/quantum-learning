# StudyQuantum documentation

Each file here is a guide: it gives the rules and facts that hold now. Fix it
when the code moves.

## Guides

| Doc | What it covers |
| --- | --- |
| [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) | Color, type, layout, elements, figures, motion, words, accessibility, cascade layers (§9), what may reach the browser (§10). Read before any visual code. |
| [`NARRATIVE_COMPONENTS.md`](NARRATIVE_COMPONENTS.md) | Writing a lesson: the MDX hazards, then every component. |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Routes, curriculum, content pipelines, engine, simulators, accounts, problems (§7b), search. |
| [`DEPLOYMENT.md`](DEPLOYMENT.md) | Building and hosting, and what keeps the build inside 8 GB. |
| [`ACCOUNTS_SETUP.md`](ACCOUNTS_SETUP.md) | How the owner switches accounts and email on and off. |

## Rendered-page checks

Vitest does not lay a page out, so anything about a rendered page is checked in a
real Chrome. `scripts/audit/` uses its own DevTools client (`cdp.mjs`), with no
added dependency. Each script's header gives its options.

| Script | What it answers |
| --- | --- |
| `shot.mjs` | screenshots at chosen widths and themes, with overflow, small text and console errors |
| `responsive.mjs` | overflow, tap targets, small text, contrast, console errors |
| `a11y.mjs` | names and roles from Chrome's accessibility tree, and real key presses |
| `orientation.mjs` | what a first-time visitor can do without scrolling |
| `first-load.mjs` | the JavaScript a first visit downloads, per kind of page, with limits (needs a build) |
| `labeled.mjs` | whether each lesson's labelled equation fits a phone |
| `build-memory.mjs` | peak memory of a production build |
| `dev-lesson.mjs` | gives a lesson its development route |
| `limit.mjs` | queues heavy commands when several processes share the machine |

`sweep.mjs` holds the routes and runner of the three page audits.

Three things to know before trusting one. A crashed page measures clean, so check
the status code (the sweeps do). Ask the browser instead of guessing from the
source: paint the color, press the key, call `elementFromPoint`. And a checker
that cries wolf gets its threshold loosened, so fix the checker.

## Tests that enforce the rules

Run one with `npx vitest run <file>`. Paths are under `src/` unless they start
with `scripts/`. Never pass `--reporter=basic`.

### Content

| Test | Rule |
| --- | --- |
| `lib/content/__tests__/mdxHazards.test.ts` | the MDX mistakes that compile and render wrongly |
| `lib/content/__tests__/lessonRender.test.ts` | every lesson renders, with its drawn figures |
| `lib/content/__tests__/lessons.test.ts`, `curriculum.test.ts`, `curriculumCoverage.test.ts`, `lessonOrdering.test.ts`, `lessonMinutes.test.ts` | registry and files agree, every module has a lesson, course hours are the sum of their lessons, order is defined |
| `lib/content/__tests__/linkIntegrity.test.ts` | every internal link, anchor, simulator id, related slug and prerequisite resolves |
| `lib/content/__tests__/answerReveals.test.ts` | every practice question has a well-formed hidden answer |
| `lib/content/__tests__/readerFacingDashes.test.ts` | no em dashes in anything a reader sees |
| `lib/content/__tests__/readerFacingSelfReference.test.ts` | a lesson does not talk about the site or its code |
| `lib/content/__tests__/metadataMath.test.ts`, `definitionMath.test.ts` | math in titles, descriptions and definitions is typeset |
| `lib/content/__tests__/glossary.test.ts`, `lib/mdx/__tests__/termIds.test.ts` | glossary ids and cross-references, and every `<Term id>` resolves |
| `lib/content/__tests__/lessonImages.test.ts`, `lib/legal/__tests__/otherPictures.test.ts` | every picture is our own file with a recorded source, credit and licence |
| `lib/content/__tests__/predictionCount.test.ts` | the count of lessons that ask for a prediction is derived |
| `lib/content/currentQuantum/__tests__/registry.test.ts` | the Current Quantum list and its prose agree |
| `lib/math/__tests__/corpusMath.test.ts` | every formula on the site parses and the font has its characters |

### Physics and problems

| Test | Rule |
| --- | --- |
| `lib/quantum/__tests__/` | the engine against closed forms and invariants |
| `lib/problems/__tests__/oracle/`, `oracleCoverage.test.ts` | numeric answers recomputed independently, and no page claims more than that covers |
| `lib/problems/__tests__/crossSurfaceConsistency.test.ts` | a problem does not contradict its lesson |
| `lib/problems/__tests__/registry.test.ts`, `metaRegistry.test.ts`, `__tests__/problemCount.test.ts` | problem records are valid, the two registries agree, the count has one source |
| `lib/problems/__tests__/conceptual*.test.ts`, `numeric.test.ts` | the graders, over every authored problem |
| `lib/problems/__tests__/optionLetterReferences.test.ts`, `multipleChoice.test.ts`, `components/problems/__tests__/optionOrder.test.ts` | options are shuffled, so nothing refers to one by letter or position |
| `components/problems/__tests__/renderedMath.test.ts` | server-typeset problem text loses nothing |
| `components/simulators/__tests__/simulatorClaims.test.ts`, `instrumentPhysics.test.ts`, `wavefunctionPresets.test.ts` | what a simulator shows, against closed-form physics |
| `components/visualizations/__tests__/figureDomains.test.ts` | a figure's axis comes from its data |

### Design and accessibility

| Test | Rule |
| --- | --- |
| `lib/design/__tests__/cascadeLayers.test.ts` | no unlayered CSS rule |
| `lib/design/__tests__/readingOrder.test.ts` | no `loading.tsx`, so the HTML holds each page in reading order |
| `lib/design/__tests__/utilitySyntax.test.ts` | no class or variable that compiles to nothing |
| `lib/design/__tests__/contrast.test.ts`, `compositedContrast.test.ts` | contrast of every token pair, and the two dark blocks match |
| `components/ui/__tests__/ownedNoHardcodedColors.test.ts`, `auditedNoHardcodedColors.test.ts` | colors come from tokens |
| `lib/design/__tests__/motion.test.ts` | the motion rule of `DESIGN_SYSTEM.md` §6 |
| `lib/design/__tests__/figureLegibility.test.ts` | SVG text stays readable on a phone |
| `lib/design/__tests__/scrollRegions.test.ts` | every box that scrolls sideways can be reached by keyboard |
| `lib/design/__tests__/inlineCodeWrap.test.ts` | inline code can wrap |
| `lib/design/__tests__/printAndReducedMotionSelectors.test.ts` | print and reduced-motion rules still match something |
| `components/layout/__tests__/chromeHitAreas.test.ts` | 44 px targets in the header and footer |
| `components/simulators/__tests__/instrumentReadingOrder.test.ts` | every simulator sits in the shared frame, in its order |

### Build, bundle and site

| Test | Rule |
| --- | --- |
| `lib/design/__tests__/clientBoundary.test.ts` | no client component reaches a content registry or a math renderer; ceilings on browser code and the search index |
| `lib/design/__tests__/lazyFigures.test.ts` | lessons take interactive figures from `visualizations/lazy.ts` |
| `lib/design/__tests__/lessonBodies.test.ts` | only the lesson route imports the lesson loader |
| `lib/design/__tests__/mdxMapping.test.ts` | the global MDX mapping stays small and every tag resolves |
| `lib/math/__tests__/shippedMath.test.ts` | browsers get MathML and a font, never a renderer |
| `lib/design/__tests__/routes.test.ts`, `routeInventory.test.ts`, `pillars.test.ts` | routes, sitemap, navigation and audit lists match real pages |
| `scripts/__tests__/extract.test.ts`, `crossGenerator.test.ts` | the generators read the source correctly and agree |
| `lib/legal/__tests__/facts.test.ts`, `noThirdParty.test.ts` | the privacy page lists what the code stores; nothing loads from another site |
| `lib/accounts/__tests__/`, `lib/email/__tests__/`, `scripts/dev-accounts/standIn.test.ts` | accounts, sync and email, against a stand-in |
| `lib/learning/__tests__/`, `lib/search/__tests__/` | streaks, review, practice and placement; search results |
| `lib/content/progress/renameMigration.test.ts` | progress saved under the old `quantumlearn:` keys survives |

`node scripts/dev-accounts/e2e.mjs` checks accounts in a headless browser and is
run by hand.
