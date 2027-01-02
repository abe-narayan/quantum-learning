# Writing a lesson

The guide to lesson MDX: what breaks without an error, then every component. A
guide, not a log: if a sentence here no longer matches the code, fix it.
[`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) has the look.

A lesson is `src/content/lessons/<track>/<course>/<lesson>.mdx`: a
`lessonMeta` export, then prose. To see it in development, give it a route
first: `node scripts/audit/dev-lesson.mjs <track>/<course>/<lesson>`.

`lessonMeta.searchTitle` is optional: the title for search results and browser
tabs, where people search for other words than the heading. It is printed as
typed, so it takes no math.

## MDX hazards: read before authoring

Most of these give no build error, type error or warning. The page is wrong or
missing, and only opening it shows that.

**1. No comment of either style above the first `##` heading.** MDX cuts the
export prologue into chunks at blank lines and hands each to acorn. A chunk that
starts with `//` or a one-line `/** */` comes out as a paragraph of source text,
and its export silently stops existing. Two lessons returned 404 this way while
the build passed. A multi-line comment there fails the parse.

**2. `$$` sits alone on its line.** Inside a component, `$$ E = mc^2` on one
line breaks closing-tag detection and the component swallows the rest of the
lesson.

**3. No bare braces in prose.** MDX reads `{…}` as JavaScript anywhere, so
`e^{iφ}` as plain text kills the page. Write `$e^{i\varphi}$`.

**4. No JSX expression inside math.** `$\sigma = {value}$` typesets the letters
`{value}`. Close the math around the expression. No test catches this.

**5. A `<p className="…">` with its children on the next line styles an empty
element**, because MDX wraps them in a second `<p>` and the browser closes the
first. Keep them on one line, or use a `<div>`.

**6. Math in a string is typeset only where someone typesets it.** The math
pipeline reads text, not attributes or JavaScript.

- Typeset `$...$` themselves: `PredictBeforeReveal` (question, options,
  explanation), `InteractiveSection` (title, description), `DerivationStep`
  (annotation), `EquationReveal` (symbol, gloss), `MatrixGrid`,
  `MatrixGridExplorer`, `QuantumStateDisplay`, and the titles, descriptions and
  objectives of `lessonMeta`.
- Everything else prints the string as typed: captions, `ResearchConnection`,
  `HistoricalMoment`, `ChallengePrompt`'s prompt, `ariaLabel`. Write plain
  Unicode there: `⟨x⟩`, `|ψ(x)|²`, `√2`, `ρ_AB`.

Inside a JavaScript string (an `options` array, a `terms` array) a TeX backslash
is written twice; in a plain JSX attribute, once.

**Never edit lesson MDX through a shell heredoc.** Escapes are interpreted even
with a quoted delimiter: `\alpha` arrives as a BEL byte, `\rangle` as a lone
carriage return, `\to` as a tab, and the file reads back as if correct.

After editing lessons run `mdxHazards.test.ts`, `lessonRender.test.ts` and
`linkIntegrity.test.ts` (in `src/lib/content/__tests__/`).

## Prose, math and figures

- No em dashes, and nothing about the site or its code. Both are tested.
- Straight quotes become curly at build time.
- `$…$` and `$$…$$` are TeX, typeset to MathML. `\zero{…}` and `\one{…}` color
  a term that means outcome 0 or 1.
- **The lesson's defining equation** goes in `LabeledEquation`
  (`@/lib/math/LabeledEquation`), once per lesson, with at most four labels.
  `\term{id}{…}` in the TeX names what each leader points at.
- **Practice answers** are `<details className="answer-reveal">` with
  `<summary>Answer</summary>`, indented inside the numbered question. A lesson
  that asks questions answers them.
- **Tables** are Markdown tables. A wide one turns into one record per row on a
  phone. No bare `|` inside math in a row.
- **Interactive figures** are imported from
  `@/components/visualizations/lazy`, never from the figure's own file, and a
  new one gets an entry there. A simulator is imported as its `Lazy*` wrapper,
  and a link to its own page is added under it (`remarkSimulatorLinks.mjs`)
  unless the lesson already links there.

## Components

Most are registered for every lesson in `src/mdx-components.tsx` and need no
import. That map is capped, because each entry is loaded by every lesson, so
rarely used ones are imported in the lesson: `Question`, `AnnotatedFigure`,
`ScreenSpots`, `LabeledEquation`, `QuantumStateDisplay`. A tag that is neither
mapped nor imported fails at render.

A lesson usually runs: opening, question, figure, prediction, simulator,
derivation, the idea, research, a task. Use only the parts the content calls
for. A lesson with every paragraph in a box is worse than plain prose.

### `LessonHook`

The opening, set as an ordinary first paragraph. It comes first, before any
heading. One or two sentences. The `eyebrow` prop is accepted and not printed.

```mdx
<LessonHook>
  Send one electron at a time at two slits and the bands still build up.
</LessonHook>
```

### `PredictBeforeReveal`

The reader chooses before the lesson answers. The choice can change until they
press "Show answer". Options keep the order you write, so spread the right
answer across positions. Never show part of the answer above it.

```mdx
<PredictBeforeReveal
  question="If you double the box width, what happens to the ground-state energy?"
  options={[
    { label: "Doubles", value: "double" },
    { label: "Quarters", value: "quarter" },
  ]}
  correctValue="quarter"
  explanation="$E_1$ goes as $1/L^2$, so doubling $L$ cuts it to a quarter."
/>
```

An option may carry a `picture`; pictures show only when every option has one,
and none may hint at the answer. `ScreenSpots` draws a Stern-Gerlach screen.

### `Question`

A question to think about before reading on, with nothing to pick.

### `InteractiveSection`

A simulator or interactive drawing, with what it shows and what to try.
`description` is required, `title` optional.

```mdx
<InteractiveSection title="Watch the packet spread" description="Raise the spread in momentum.">
  <LazyWavefunctionExplorer />
</InteractiveSection>
```

### `Term`

A glossary definition that opens in place, with a link to `/glossary`.

```mdx
What is left is the <Term id="partial-trace">reduced density matrix</Term>.
```

`id` is an entry of `GLOSSARY_TERMS` (`src/lib/content/glossary.ts`, which also
takes entries from `concepts.ts`, so grepping one file can miss an id). An
unknown id throws in development and tests. Gloss a term once, at its first real
use, and only where a newcomer would stumble. Not inside a heading or math. The
definition lives in the glossary, never in the lesson.

It is built from a checkbox, not `<details>`, because `<details>` inside a `<p>`
silently splits the paragraph.

### `Callout`

A short aside. The label is all that tells the three kinds apart.

| `type` | Label | For |
| --- | --- | --- |
| `note` (default) | Note | background, a reminder, a forward reference |
| `warning` | Careful | something to watch while working: a sign, a unit, a condition |
| `mistake` | Common mistake | what students reliably get wrong, stated as the error |

### `DefinitionBox` and `TheoremBox`

A named definition, or a result about it. `TheoremBox` takes `provenance`:
`"cited"` or `"derived"`.

```mdx
<TheoremBox title="Stone's theorem" provenance="cited">
  Every strongly continuous one-parameter unitary group has the form
  $U(t) = e^{-iAt}$ for a unique self-adjoint $A$.
</TheoremBox>
```

### `DerivationSteps` and `DerivationStep`

A numbered derivation with the reason beside each line. Only `DerivationStep`
children; the numbers come from their order.

```mdx
<DerivationSteps>
  <DerivationStep annotation="Apply the product rule.">

$$
\frac{d}{dt}\langle\psi|\psi\rangle = \langle\dot\psi|\psi\rangle + \langle\psi|\dot\psi\rangle
$$

  </DerivationStep>
</DerivationSteps>
```

### `EquationReveal`

An equation with an always-open "where" list under it.

```mdx
<EquationReveal terms={[{ id: "H", symbol: "$\\hat H$", gloss: "The Hamiltonian." }]}>

$$
\hat{H}\psi = E\psi
$$

</EquationReveal>
```

### `InsightBlock`

The one idea to keep from a stretch of the lesson.

### `ExternalFigure` and `AnnotatedFigure`

A photograph or outside illustration with its credit. `AnnotatedFigure` adds
numbered pins and a key, for a picture with several parts to find.

```mdx
<ExternalFigure
  src="/images/photos/first-stm.webp"
  width={1280}
  height={960}
  alt="The first scanning tunneling microscope in a museum display"
  caption="The original scanning tunneling microscope, built at IBM Zurich in 1981."
  title="First STM"
  credit="J Brew (Flickr)"
  creditUrl="https://commons.wikimedia.org/wiki/File:First_STM.jpg"
  license="CC BY-SA 2.0"
  licenseUrl="https://creativecommons.org/licenses/by-sa/2.0/"
  changes="resized"
/>
```

The file is ours, under `public/images/photos/`, recorded in
`src/lib/legal/photoSources.json`; the site loads nothing from other hosts. Give
`credit` and `license` always, and what the license asks for (title, source and
license links, changes). `ExternalFigure` needs `width` and `height`. Write one
attribute per line, which `lessonImages.test.ts` relies on. For
`AnnotatedFigure`, pins are `{ id, x, y, label }` with `x` and `y` in percent of
the image, and `aspect` must be the image's true ratio or left out.

### `ResearchConnection` and `HistoricalMoment`

A published result with its citation (`title`, `source`, optional `url`), and a
dated moment (`date`, optional `place`). One paper per link: put each further
paper in `more={[{ source, url }]}`. Cite only what you have opened.

### `ChallengePrompt`

The task at the end: `prompt`, with optional detail as children.

### `PracticeLinks`

The lesson's problems, as rows: `<PracticeLinks problems={practiceProblems} />`.
It needs two imports and an exported `practiceProblems`; copy them from the top
of another lesson.
