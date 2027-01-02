# StudyQuantum

A free course in quantum mechanics and quantum computing that starts from
school algebra and goes on to research papers: 225 lessons in 33 courses across
six tracks (Mechanics, Computing, Hardware, Software, Mastery, Apex), 581
practice problems with worked solutions, and 15 simulators. The code counts all
of these (see [Counts](#counts)).

The numbers in figures and simulators are computed, from the engine in
`src/lib/quantum/` or from a closed formula.

The look is a physics textbook with working instruments in it: a gray page,
white only for an instrument or for something to answer, and color only where it
means a physical thing. [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) has
the rules.

## Stack

- Next.js 16 (App Router, Turbopack), React 19 with the React Compiler,
  TypeScript strict, Tailwind CSS 4, Node 24.
- Lessons are MDX, with `remark-gfm`, `remark-math`, `rehype-slug` and this
  repo's plugins in `src/lib/mdx/` (curly quotes, math, practice answers).
- Math is typeset to MathML by Temml at build time and drawn with STIX Two Math,
  so no math library reaches the browser. Text is set in Barlow and STIX Two
  Text.
- Pages are prerendered. The only server code is the account, report and email
  routes under `src/app/api/` and `src/app/auth/callback`, which stay off until
  environment variables are set.
- No ads or payments. Visits are counted without cookies by Umami
  (`public/umami.js`), on studyquantum.org only. Without accounts, nothing else
  is sent to another site. With them, Supabase, Resend and, if offered, Google or
  GitHub handle the data that `/privacy` lists.
- Vitest for tests.

## Run it

You need Node 24. No account, key or environment variable is needed.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

A development server opens a lesson only after the lesson has a route of its
own, because compiling all 225 together takes several gigabytes:

```bash
node scripts/audit/dev-lesson.mjs quantum-computing/qubits-and-quantum-states/what-is-a-qubit
```

`node scripts/audit/dev-lesson.mjs --clear` removes those routes; run it before
a production build.

| Command | Does |
| --- | --- |
| `npm run dev` | development server on port 3000 |
| `npm run dev:accounts` | the site on port 3200 with a local stand-in for accounts and email |
| `npm run build`, `npm start` | production build (it type-checks too), then serve it |
| `npm test` | the Vitest suite |
| `npm run typecheck`, `npm run lint` | `next typegen` and `tsc --noEmit`, ESLint |
| `npm run generate` | the generated files; `dev`, `build` and `test` run it first |

Before calling a change done, run the tests, the type check, lint and the build.
A green build does not prove that a page reads right, so open it too.

Never pass `--reporter=basic` to Vitest: it fails to load, runs no test and
still exits 0.

## Where things are

| Path | What is there |
| --- | --- |
| `src/content/lessons/<track>/<course>/<lesson>.mdx` | one file per lesson: a `lessonMeta` export, then prose and components |
| `src/content/problems/<track>/<course>/<problem>.ts` | one typed problem per file |
| `src/lib/content/curriculum.ts` | tracks, courses, modules and prerequisites |
| `src/lib/quantum/` | the physics engine, plain TypeScript |
| `src/components/figure/` | the figure kit: plots, circuits, Bloch sphere, dials, controls |
| `src/components/visualizations/` | lesson figures; lessons take the interactive ones from `lazy.ts` |
| `src/components/simulators/`, `src/lib/simulators.ts` | the simulators and their registry |
| `src/lib/math/`, `src/lib/mdx/` | TeX to MathML, and the MDX plugins |
| `src/lib/learning/`, `src/lib/problems/` | progress, streaks, review, practice, grading |
| `src/lib/accounts/`, `src/lib/email/`, `supabase/` | optional accounts and email |
| `src/lib/search/` | the prebuilt search index and its ranking |
| `src/app/globals.css` | color and type tokens and the element classes |
| `scripts/` | generators, audits, the accounts stand-in |
| `docs/` | the guides; start with [`docs/README.md`](docs/README.md) |

## Pages

- Learning: `/learn`, `/lessons`, `/courses/<course>`,
  `/lessons/<track>/<course>/<lesson>`, the six track pages, `/start` (where to
  begin).
- Practice: `/problems`, `/problems/<slug>`, `/problems/weekly`, `/practice`,
  `/review`.
- Reference: `/search?q=<words>`, `/simulators`, `/simulators/<id>`, `/glossary`,
  `/map`, `/current-quantum`, `/changes` and `/feed.xml`.
- The reader's own: `/progress`, `/saved`, and `/account` when accounts are on.
- The site: `/about`, `/teachers`, `/report`, `/privacy`, `/terms`,
  `/accessibility`, `/licenses`, `/credits`.

Progress is kept in the browser. A reader who makes an account (optional, free)
gets it on every device; setting that up is in
[`docs/ACCOUNTS_SETUP.md`](docs/ACCOUNTS_SETUP.md).

## Using the lessons

You can use the lessons for free, as long as you give credit: name StudyQuantum
and link to the page you used. The full wording is on the site under `/terms`.
Photographs keep their own licenses, listed under `/credits`.

## Counts

Nobody types a count into the site. Lessons, problems and simulators come from
`src/lib/structuredData.ts`, courses from `curriculum.ts`, glossary terms from
`GLOSSARY_TERMS` in `glossary.ts`. The numbers at the top of this file were read
from those on 2027-01-02.

## Before you change something

- [`docs/README.md`](docs/README.md): the guides, and the tests that hold the
  rules.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): how the parts fit.
- [`docs/NARRATIVE_COMPONENTS.md`](docs/NARRATIVE_COMPONENTS.md): read it
  before you edit a lesson, because many MDX mistakes give no error.
- This is Next.js 16. Its APIs differ from older releases, so read the guide in
  `node_modules/next/dist/docs/` before using one.
- `next.config.ts` passes the MDX plugins as strings because Turbopack cannot
  serialize functions. Keep it that way.
- `curriculum.ts` order sets lesson numbering and reading order, so add at the
  end of a list.
