# StudyQuantum architecture

How the parts fit. This describes the code as it is; change it when the
architecture changes. The framework is Next.js 16, whose APIs differ from older
releases, so read the guide in `node_modules/next/dist/docs/` before using one.

---

## 1. Routes and navigation

The header has **Learn**, **Tracks** (the six track pages), **Simulators**,
**Problems**, **Reference** (Your progress, Review, Practice, Concept map,
Glossary, Current Quantum) and **About**, plus search, the theme switch and,
when accounts are on, the account link. `src/lib/nav.ts` holds every label and
route once; the menus, footer and search derive their lists from it.

| Route | What it is |
| --- | --- |
| `/` | the homepage, the course library (`components/home/LibraryFront.tsx`) |
| `/learn` | the courses in a recommended order |
| `/lessons` | every lesson, grouped and filterable |
| `/courses/<course>` | one page per course |
| `/lessons/<track>/<course>/<lesson>` | a lesson; one catch-all route |
| `/mechanics`, `/computing`, `/hardware`, `/software`, `/mastery`, `/apex` | track pages |
| `/start` | a few questions that pick a first lesson |
| `/problems`, `/problems/<slug>`, `/problems/weekly` | the problem catalog, a problem, the problem of the week |
| `/practice`, `/review` | mixed practice and spaced review |
| `/practice/data/<slug>` | one problem's data as static JSON, fetched by the practice pages |
| `/simulators`, `/simulators/<id>` | the index and one page per simulator |
| `/glossary`, `/map`, `/current-quantum` | reference pages |
| `/search` | search results at `?q=`, `&exact=1` for the words as typed; `noindex` (§7d) |
| `/changes`, `/feed.xml` | the changelog in `src/lib/changelog.ts`, as a page and a feed |
| `/progress`, `/saved` | the reader's own record |
| `/account`, `/account/confirm`, `/email/unsubscribe`, `/api/**`, `/auth/callback` | accounts and email (§6c) |
| `/report` | report a mistake or a bug |
| `/about`, `/teachers`, `/privacy`, `/terms`, `/accessibility`, `/licenses`, `/credits`, `/.well-known/security.txt` | about the site |
| `/og/lessons/<...>` | a share card per lesson |

`/courses` redirects to `/learn` (`next.config.ts`). `sitemap.ts` is built from
the same arrays as the pages, and `routes.test.ts` fails when a page is missing
from it without saying `noindex`.

---

## 2 & 3. Curriculum

`src/lib/content/curriculum.ts` holds `PILLARS` (the tracks) and `COURSES` as
plain data: titles, one-line descriptions, difficulty, hours, modules
(`{ slug, title }`) and prerequisites. It holds no lesson text.

- **Six tracks**, in this order: Quantum Mechanics, Quantum Computing, Quantum
  Hardware, Quantum Software, Quantum Mastery, Apex.
- **Prerequisites are a graph.** A course lists course slugs, from any track.
  They are shown as information; nothing is locked.
- **Three courses need nothing first**: How Quantum Physics Began (the
  experiments first), Mathematical Foundations (rigor first) and Qubits and
  Quantum States (intuition first). `/learn` offers all three. Do not add an edge
  between them: each teaches what it needs.
- **One lesson per module** today. `lessonOrdering.test.ts` requires distinct
  `order` values if a module ever holds two.
- Reordering existing entries changes lesson numbers and reading order, so add
  at the end.

---

## 4. Hardware and Software

Full tracks with the same shape as the others, three courses each. Both build on
Quantum Computing courses, and their pages work as entry points.

## 4b. Quantum Mastery

Five graduate-level courses, at the `master` difficulty. They reach back to
courses in several tracks, not to each other in a chain, except for the last,
which follows information theory.

## 4c. Apex

The last track, five `master` courses up to reading research. It builds on
Mastery, and Research Methods and Synthesis needs the other four Apex courses.

---

## 5. Lessons, math and the generated files

A lesson is `src/content/lessons/<track>/<course>/<lesson>.mdx`, compiled by
`@next/mdx`. Its metadata is a JavaScript export, not YAML:
`export const lessonMeta = { ... }` with `title`, `description`, `course`,
`module`, `order`, `difficulty`, `estimatedMinutes`, `prerequisites` (lesson
slugs), `objectives`, and optional `related` and `symbols`. The slug is the file
path, so the two cannot disagree. A lesson's `course` and `module` must exist in
`curriculum.ts`.

The plugins, in order (`next.config.ts`; `vitest.config.mts` mirrors them):
`remark-gfm`, `remark-math`, `remarkCurlyQuotes`, `rehype-slug`, `rehypeMath`,
`rehypeAnswers`. [`NARRATIVE_COMPONENTS.md`](NARRATIVE_COMPONENTS.md) is the
author's guide.

**Math.** `rehypeMath` sends each formula to `lib/math/renderMath.mjs` (Temml),
which returns MathML as one string, and the page gets one `<MathHtml>` per
formula. Problem text, glossary definitions and component strings go through the
same function on the server. The browser draws the MathML with STIX Two Math and
downloads no renderer. One string per formula, not a tree of elements, is what
keeps the build in memory ([`DEPLOYMENT.md`](DEPLOYMENT.md)).

**Generated files.** `npm run generate` runs before `dev`, `build` and `test`
and writes:

| File | From |
| --- | --- |
| `lib/content/lessonMeta.generated.ts` | each lesson's `lessonMeta` |
| `lib/problems/registry.generated.ts`, `problemMeta.generated.ts` | the problem files |
| `public/search-index.json` | lessons, problems, courses, glossary and the rest (§7d) |
| `lib/content/definitionMathTable.ts` | the formulas in glossary definitions |

The generators **read sources as text** and never import a lesson. Importing the
compiled lessons to read their titles once held the whole corpus in every build
worker. Their shared scanner is `scripts/lib/extract.mjs`.

**Loading.** `lib/content/lessons.ts` lists lessons from the generated array, and
`loadLesson(slug)` in `lib/content/lessonModules.ts` imports one MDX file. Only
the lesson route imports that module, or every index page would download the
client components lessons use. Every lesson is rendered by one route,
so a figure imported by one lesson would be downloaded by readers of all of
them: interactive figures are imported through
`components/visualizations/lazy.ts`, a module of `dynamic()` calls.

**In development** the real route loads no lesson. `scripts/audit/dev-lesson.mjs`
writes a small route per lesson in use under `src/app/(dev-lessons)/`
(git-ignored), so one broken figure breaks one lesson. A compile error is
different: `next dev` shows it on every page, including pages that never import
the broken file, so read which file it names before you debug your own page.

### How long a lesson says it takes

```
minutes = words / rate(difficulty) + prices of what the reader does
```

Rates are 72, 66, 58 and 50 words a minute for `foundational`, `intermediate`,
`advanced` and `master`. A prediction, a derivation or a simulator adds minutes
without adding words. `lessonMinutes.test.ts` holds only a floor, so keep to the
rule when you retime. A course's `estimatedHours` is the sum of its lessons,
rounded to half an hour, and `curriculumCoverage.test.ts` checks it; a site total
is the sum of the courses.

---

## 6. The physics engine

`src/lib/quantum/` is plain TypeScript with no React and no DOM. Figures,
simulators, lessons and problem answers all compute with it.

| Area | Files |
| --- | --- |
| Numbers and states | `complex`, `matrix`, `state`, `twoQubit`, `format` |
| Gates and circuits | `gates`, `circuitBuilder`, `gateDecomposition`, `transpilation`, `simulationCost` |
| Measurement and mixed states | `measurement`, `observables`, `projectors`, `densityMatrix`, `partialTrace`, `entanglement`, `chsh`, `bloch`, `openSystems`, `noisyCircuitSimulation` |
| Algorithms | `oracles`, `qft`, `grover`, `shor`, `vqe`, `qaoa`, `errorCorrection` |
| Waves and atoms | `wavefunction`, `fourier`, `potentials`, `timeEvolution`, `scattering`, `harmonicOscillator`, `angularMomentum`, `sphericalHarmonics`, `hydrogenAtom`, `identicalParticles`, `amplitude`, `approximationMethods`, `pathIntegral`, `thermalPhysics` |

Rules it keeps:

- **Qubit 0 is the leftmost, most significant bit**: `StateVector.basis(3, 0b100)`
  is `|100⟩` with qubit 0 equal to 1. `gates.ts` decides this.
- **Immutable.** Every operation returns a new state, so a simulator can keep
  and replay every step.
- Gates act on the amplitude array directly; no 2ⁿ by 2ⁿ matrix is built.
- **The smallest correct implementation.** Nothing is built that no lesson or
  simulator uses.
- **No general eigensolver.** Eigenvalues are closed form for 2 by 2 only, so
  entropy and the positivity check stop there (the check returns `null` above
  it), and entanglement measures take pure states. Known eigenstates come from
  closed formulas, and numerical time evolution confirms them.
- The path integral is Euclidean time only. Open systems step Kraus channels;
  there is no Lindblad solver.
- The FFT is written here, iterative and in place, because simulators call it
  many times a frame.

---

## 6b. Simulators and figures

**Registry.** `src/lib/simulators.ts` lists every simulator (id, name,
description, group, level, lesson). The index page, the simulator pages, the
sitemap and search are built from it. It has only `import type` statements,
because the search generator loads it under plain Node, and the root layout
reads it. **The components are in `src/app/simulators/[id]/loaders.ts`**: keep
them there, or every page depends on every simulator.

**A simulator** is a folder in `src/components/simulators/<name>/`: the
component, its picture, a small `model.ts` where the logic is worth testing, and
a `Lazy*` wrapper (`dynamic` with `ssr: false`, a skeleton and an error
boundary). The embedded form waits until it is near the screen. Math stays in
`lib/quantum/`.

**One frame.** `shared/SimulatorFrame.tsx` lays out every simulator: picture,
strip, controls, one sentence, one thing to try, units. It sizes itself by its
own box, so the same component works on its page and inside a lesson.
`shared/useSimulatorLink.ts` puts the settings in the address for "Copy link";
`lib/simulatorLinks.ts` builds those addresses, and `LegacyLinkForwarder` sends
old `/simulators#id` links to the new pages. Simulators that animate move in
steps under reduced motion.

**The figure kit** (`src/components/figure/`): `Figure`, `FigureCanvas`, plots,
circuits, the Bloch sphere, dials, marks, `Sym` and `ColorKey`, and the controls
(`Slider`, `Segmented`, `Readouts`, `Handle`). Sizes and colors come from
`spec.ts` and the tokens. Lesson figures live in `components/visualizations/`.

---

## 6c. Accounts, sync and email (optional)

Off unless the environment variables are set
([`ACCOUNTS_SETUP.md`](ACCOUNTS_SETUP.md)). Every page stays static; the server
side is route handlers only, and no layout or page calls `cookies()` or
`headers()`.

- **Sign-in** (`app/api/auth/**`, `app/auth/callback`): Supabase Auth over
  `fetch`, PKCE for Google and GitHub, or an emailed code or link. Tokens sit in
  `httpOnly` cookies; `sq_in=1` is the one readable cookie and carries nothing.
  An age question comes before any field or button.
- **Data** (`app/api/{me,sync,profile,export,account}`): requests use the
  reader's own token, so Row Level Security applies
  (`supabase/migrations/0001_accounts.sql`).
- **Sync** (`components/account/sync.ts`) loads only when `sq_in` is set.
  `lib/accounts/merge.ts` joins two copies and is commutative, associative and
  idempotent, so devices and tabs may sync in any order. Nothing is joined when
  the browser last synced with another account, or after an emailed link, until
  the reader answers on `/account`.
- **Passwords** (`api/auth/password`, `api/auth/verify`, `lib/accounts/password.ts`):
  stored only after an emailed code proves the address. The page keeps the
  password until then; `api/auth/email` is told only that there is one.
- **Invitations** (`components/account/AccountOffer.tsx`, `AccountPopup.tsx`,
  `FirstWorkInvite.tsx`, `popupRule.ts`): an offer in the page under the first
  finished work, one card two finished things later, at most twice ever, and a
  quiet line on `/progress` and `/review`. One "No thanks" ends them all.
- **Email** (`lib/email/**`, `app/api/cron/daily`, `vercel.json`): every message
  except sign-in codes and the deletion warning needs a stored yes, and is
  claimed in `email_log` before it is sent.
- **Reports** (`app/api/report`, `components/report/`): stored and mailed to the
  owner when accounts are on. `scripts/reports.mjs` lists them.

Rules it must keep: with no variables the site builds and works; reading the
site signed out causes no `/api` request (only signing in or sending a report
does); no new dependency.
`scripts/dev-accounts/server.mjs` stands in for Supabase and Resend, and
`scripts/dev-accounts/e2e.mjs` checks the whole path in a headless browser.

---

## 6d. Progress and learning

Progress is written to `localStorage` first, always, through
`lib/content/progress/` and `lib/problems/progress/`. No component calls
`localStorage` for them directly. `lib/legal/facts.ts` lists every key, and
`facts.test.ts` fails on a new one.

`lib/learning/` derives everything else from those records: study days and a
weekly streak against the reader's own goal (`streak.ts`), spaced review
(`review.ts`), mixed practice (`practice.ts`), placement (`placement.ts`),
saved lessons and notes, resume, reminders as `.ics` files and backups. Most
modules are pure and import no registry, so client components may use them.

---

## 7. Page building blocks

- `app/globals.css` has the tokens and the element classes
  ([`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md)). Lists are ruled rows, not cards.
- `components/lessons/LessonLayout.tsx` is the frame of every lesson: contents
  rail, breadcrumb, head, color key, prerequisites, objectives, the MDX body,
  completion, what to do next, course checkpoint, report link, previous and
  next. It takes the whole lesson list once, resolves prerequisites across all
  of it and previous and next within the course.
- `components/ui/` holds the few shared controls (buttons, loading mark, pending
  marks, error page, field errors, back to top).
- `components/narrative/` and `components/mdx/` hold the lesson components.

---

## 7b. Problems

**A problem is a typed TypeScript object**, one per file in
`src/content/problems/<track>/<course>/`, not MDX: a few strict fields, checked
by the compiler. `lib/problems/types.ts` keeps `meta`, `question` (no
correctness information), `answer`, `hints` and the worked `solution` apart, as
a union over `problemType`: `numeric`, `conceptual`, `multiple-choice`. Numeric
answers are computed by the engine when the module loads, not typed.

**Graders** (`lib/problems/validators/`) are pure functions on the typed string;
nothing is evaluated as code. They load in the browser when first needed.

- *Numeric*: a decimal, or one fraction of plain numbers, multiples of pi and
  square roots ("pi/4", "sqrt(2)/2"), which is shown back as the number graded.
  A tolerance, absolute or relative, and optional `nearMisses` that name a
  likely mistake.
- *Conceptual*: phrase matching against groups of ideas, after notation is
  normalized, with guards against echoing the question. The contract is the
  header of `conceptual.ts`, and the tests run it over every problem.
- *Multiple choice*: options are shown in an order seeded by the slug. Never
  write "option B" in a solution (`optionLetterReferences.test.ts`).

**One claim, four places.** A lesson, its problems, its glossary entry and its
simulator can each be correct and still disagree. When you change a claim, search
the other three for it (`crossSurfaceConsistency.test.ts` catches one shape of
this).

**Math** is typeset on the server (`components/problems/renderProblemMath.ts`);
`ProblemViewClient` receives markup. **Ordering**: a lesson's problems go
easiest first, and the full and meta registries must agree
(`metaRegistry.test.ts`).

---

## 7c. Visual system

[`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) is the source. In the code: tokens and
classes in `app/globals.css`; Barlow and STIX Two Text loaded in
`app/layout.tsx`, with STIX Two Math cut to what the formulas use
(`app/fonts/sqmath.py`); light by default, dark by the reader's choice or the
device (`components/layout/themeStore.ts`). Track names have no color.
`lib/design/pillars.ts` holds each track's title and route.

---

## 7d. Search

Search is one static file, `public/search-index.json`, and a ranker in the
browser. It is fetched when the reader first reaches for search. Kinds: lesson,
problem, glossary term, course, simulator, track, page and Current Quantum
entry.

Three places list results, all from `components/search/`: the homepage field
(the first five, then `/search`), the overlay that the bar's Search button and
Ctrl K open, and `/search` itself, where the button and Ctrl K go to the page's
own field.

`scripts/generate-search-index.mjs` runs under plain Node, so it reads sources
as text, and `lib/search/index.ts` (which assembles the entries) may only use
imports Node can follow: relative paths or `import type`. Each lesson also
carries a bounded set of the terms it teaches (`lessonKeywords.ts`). The file is
stored packed (`pack.ts`) and has size ceilings in the generator and in
`clientBoundary.test.ts`.

**The glossary never reaches a client bundle**: its rows are baked into the
index. Terms linked by many lessons rank first among equal matches.
