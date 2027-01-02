# Design system

This is the binding guide for anything visual on StudyQuantum.

**The idea in one line:** a plain grey page where white means "an instrument, or
something to answer", and color means physics.

The site should read like a physics textbook with working instruments in it.
The page is quiet. The figures carry the craft.

## 1. Color

The tokens are in `src/app/globals.css`. Components use tokens only, never a
literal color (`auditedNoHardcodedColors.test.ts`, `ownedNoHardcodedColors.test.ts`).

| Token | Role |
| --- | --- |
| `--page` | page ground |
| `--panel` | instruments and things to answer, nothing else |
| `--ink` | text, links, buttons, controls, focus ring |
| `--ink-2` | meta lines, tick numbers, small print |
| `--rule` | hairlines, slider track |
| `--plate`, `--plate-ink` | the dark ground of the share cards, and the backdrop of the report dialog |

There is no accent color. A button is solid ink, a link is underlined ink.
Tracks have a name and no color.

### Figure colors

Each one means one physical thing on the whole site.

| Token | Means | Shape that always comes with it |
| --- | --- | --- |
| `--fig-zero` | outcome 0, up | disc with its top half filled, or the upper position |
| `--fig-one` | outcome 1, down, a check that reads 1 | disc with its bottom half filled, or the lower position |
| `--fig-apparatus` | the instrument: magnet, barrier, detector; in a circuit, only the one gate under discussion | rectangle, always outlined |
| `--fig-classical` | what classical physics expected | wedge, band, spiral or ball |
| `--fig-ink` | wavefunction, probability, axes, circuits, dimensions | line |
| `--fig-fill`, `--fig-fill-2` | area under a probability curve; the part being pointed at | |

- **A sign never gets a color.** Multiply a state by -1 and nothing physical
  changes, so a color that follows the sign would say something false. Show a
  sign by position against a zero line. Where there is no zero line, a filled
  disc is plus and a ring is minus, with a printed + or −.
- **Phase is an angle**, drawn as an arrow on a dial, never a hue.
- **X, Y and Z checks** are told apart by a pattern and a letter: crossed
  diagonals for X, level lines for Z, both for Y. An error is a solid ink square
  with its letter. A correction is a double line.
- Color never carries a meaning alone. Green and yellow never color text.
- Right and wrong answers use a drawn mark and a word, in ink.
- More series than this covers: use dashes, markers or small multiples.

## 2. Type

Barlow names and operates: headings, labels, controls, answers. STIX Two
explains: prose, captions, all math.

| Class | Desktop | 700 px and under | Use |
| --- | --- | --- | --- |
| `text-t1` | 16 | 16 | labels in figures, meta, ticks |
| `text-t2` | 18 | 17 | interface, answers, captions |
| `text-t3` | 21 | 19 | lesson prose, lede, row names |
| `text-t4` | 26 | 23 | questions, h3, lesson subtitle |
| `text-t5` | 40 | 31 | h2, simulator title, a lesson's defining equation |
| `text-t6` | 68 | 41 | h1 |

- Nothing is under 16 px except superscripts and subscripts.
- The old size names (`text-xs`, `text-sm` and the rest) still map to these six
  sizes. Do not write new ones.
- Headings 500. Row names, buttons and current items 600. No capitals for
  labels, no letter-spaced text. Monospace only for program code.
- Prose is 40rem wide at most (`--measure`).

## 3. Page

- One left edge per page: `.wrap`. Content is 1296 wide with a 72 margin, down
  to a 20 margin on phones.
- Lesson pages use `.with-rail`: rail 268, gap 56, figure column 972.
- Section gap 88 (phone 60). Figure margin 44 (30). Panel padding 36 (20).
- Radius 3 on buttons, segmented controls and slider thumbs. 0 everywhere else.
  No shadows, gradients, tints, badges or decorative icons.
- Panels have no border and never sit inside one another. The one exception is the account
  card (`AccountPopup.tsx`), which floats over other panels and needs an edge. On phones they run
  edge to edge.
- Lists of things are ruled rows (`.rows`): name, a few plain columns, one link
  per row, hover underlines the name. Never cards.

## 4. Elements

The classes are in `globals.css`.

| Element | Rule |
| --- | --- |
| Aside: note, careful, common mistake, main idea, history, research | `.note`: 3 px ink rule at left, 22 indent, label in Barlow 600, body the size of prose. The label says which kind |
| Definition, theorem | 1 px ink rule above and below, word 600 then the name. Theorem statement in italic |
| Derivation | numbered lines with hairlines between them, the reason beside each line (below it on phones) |
| Equation | on the page, at the left, never in a panel. `text-t4` normally, `text-t5` once per lesson at most. New symbols are explained by leader labels or a "where" list that is always open |
| Table | ink rules at top and bottom and under the head, hairlines between rows, no verticals, no fill |
| Prediction, practice, challenge, problem answer | white panel, because the reader answers it |
| Simulator | one white panel: picture left, controls right, one strip below in a fixed order. At most 4 setups, 3 sliders, 3 readouts, and at least one handle in the picture |
| Photograph | no frame, caption below, then the credit line with its licence |
| Inline symbol | `.sym`, after the noun it stands for, at most one per noun per paragraph |

## 5. Figures

Build every figure from `src/components/figure/`.

| Part | Rule |
| --- | --- |
| Curve, vector | 2.25 ink |
| Outline of apparatus and colored shapes | 1.75 |
| Axes, dimensions, leaders, circuit wires | 1 |
| Particle beam | 9 (phone 7) |
| Dash `6 4` | a level or reference line. Im(ψ) is the one exception |
| Arrowhead | solid, 11 by 6, tip on the endpoint. Axes have none |
| Label | Barlow 16 on the thing it names, math in STIX 18. A 5 px halo in the ground color where it crosses a line |
| Circuit gate | ink outline filled with the ground. Yellow for one column at most, with a caret under it |

- Draw at true pixel size, with a second geometry for phones. Never shrink a
  drawing until its labels are small.
- The data is computed: a curve, cloud or landscape comes from the formula or
  the simulation. The caption says what is exaggerated or left out.
- Both axes are named, with units or "natural units".
- Every figure has a text equivalent that says what it shows, and every control
  works from the keyboard.
- **A visual must teach.** If you cannot say in one sentence what the reader
  should see, cut it.

## 6. Motion

Only the physics moves, and only when the reader asked for it or can stop it.
No scroll reveals, no hover lifts, no looping background. Under
`prefers-reduced-motion` a simulator shows a still state and moves in steps.

**The one rule for everything else:** a color change takes 120 ms `ease-out`
(the default of every `transition-*` class), a press is instant, and nothing
moves except the loading mark. Never `transition: all`, never another duration.
Hover styles sit inside `@media (hover: hover)`, which Tailwind's `hover:`
does by itself. `motion.test.ts` holds these.

| Detail | Behavior | Where |
| --- | --- | --- |
| Buttons, setups | A solid button turns `--ink-2` under the pointer, a setup gets an ink outline, and both drop 1 px when pressed. Handles show a resize or grab cursor | `globals.css` |
| Rows that are links | The name underlines and the two hairlines turn ink | `.rows` |
| A slow click | After 400 ms, the loading mark after the row's name, or a `--rule` bar under the nav link. After any other link, and Back, a line under the bar after 300 ms. Menus stay open until the page is there | `ui/Pending`, `layout/PageWait` |
| Prefetch | Nav links and long lists of rows fetch on hover, focus or touch | `ui/IntentLink` |
| Loading | Hydrogen's four lines at true spacing, after 300 ms, with words; after 10 s "Still loading. Reload the page." Still under reduced motion. No splash screen: pages are prerendered, and one would only hide them. No `loading.tsx`: it puts its line first in the HTML and the page after the footer (`readingOrder.test.ts`) | `ui/LoadingMark` |
| Forms | While sending, the button is `aria-disabled` (keeps focus), says "Sending…" and keeps its width. An error sits under its field with a drawn cross. Success replaces the form with a sentence | `ui/FieldError` |
| Confirmations | In place, in words, in a `role="status"`: "Copied" for 2 s, "Copy failed". No toasts | |
| Links to sections | "Copy link" after each `##` and `###` heading | `lessons/SectionLink` |
| Where you stopped | "Continue at: <section>" in the lesson head. Never scrolls by itself | `lessons/ResumeLine` |
| Back to top | "Top", phones only, past four screens, on scrolling up | `ui/BackToTop` |
| Empty states | A heading that says what is empty, one sentence on how it fills, one link that does it. Blank until the browser's storage has been read | |
| Errors | "Try again", a way back, and "Report this error" with the page filled in | `ui/ErrorPage` |
| Selection | Page color on ink | `::selection` |
| Print | Closed answers print; buttons and waiting marks do not | `@media print` |
| Page to page | No transition. `scrollbar-gutter: stable` stops the sideways jump | |

## 7. Words

The page talks about physics or tells the reader what to do. It does not
describe itself, praise itself, or say how it was built. Headings name the topic
or ask the question a student would ask. Say a thing once.

## 8. Accessibility

- Text contrast is at least 4.5 to 1 in both themes (`contrast.test.ts`).
- One focus mark: 3 px ink, 3 px away. Never remove it without a replacement.
- Hit areas are at least 44 px on touch.
- Everything works from the keyboard, at 200% zoom, at 320 px wide, and with
  reduced motion. Check with the harnesses in `scripts/audit/`.
- Content clipped by an `overflow: hidden` or `overflow: clip` ancestor cannot
  be reached. `body` has `overflow-x: clip`, so an element that is too wide makes
  no page scrollbar; it just loses its right-hand end. Compare `scrollWidth` with
  `clientWidth` on the element itself, not on the document.

## 9. Cascade layers

**Every rule in `src/app/globals.css` sits in a layer.** In the CSS cascade an
unlayered rule beats every layered one, whatever its specificity, so it silently
defeats any Tailwind utility written beside it. The markup reads right and the
override does nothing. This has shipped several times, including a dead
`scroll-mt-*` on every glossary deep link.

| The rule is | Put it in |
| --- | --- |
| a default an element or utility may override | `@layer base` |
| a class meant to be combined with utilities | `@layer components` |

There are no exceptions, print and reduced motion included, and
`cascadeLayers.test.ts` keeps no allowlist. Rules of equal weight are settled by
their order in the file, so moving a rule can change a page; the file's header
lists the order. The CSS modules of the homepage follow the same rule.

Two quieter failures, both caught by `utilitySyntax.test.ts`:

- `rounded-[--x]` is Tailwind 3 syntax and compiles to nothing in Tailwind 4.
  Write `rounded-(--x)`.
- A `var()` of a color token that no longer exists paints nothing.

And one that no test catches. Tailwind reads files under `src/` as plain text,
comments included, so a made-up class in a comment (with a placeholder inside
the brackets) is compiled. Invalid CSS from it once broke every route. Write
examples with real values.

## 10. What reaches the browser

Pages are prerendered. Keep them that way.

- Server components by default. `"use client"` only on leaves that need it.
- **A client component never imports a content registry**: nothing under
  `src/content/`, no problem, lesson, glossary, curriculum or concept registry.
  Shape the data in a server component and pass the few props. A client
  component that imported the problem registry once put every answer and worked
  solution into the homepage bundle.
- No renderer for math. A formula known at build time is typeset on the server,
  and the browser gets MathML.
- Lessons take interactive figures from
  `components/visualizations/lazy.ts`, so a lesson page downloads only its own.
- A simulator loads through its `Lazy*` wrapper, on the client, when it comes
  near the screen.
- The global MDX mapping is for components most lessons use. Everything in it is
  paid for by every lesson.
- No animation library, and no scroll handler that sets state.

`clientBoundary.test.ts` walks the import graph from every client component and
holds ceilings on the code that reaches a browser, with and without `import()`,
and on the search index. Read the numbers there, not here; find what grew before
raising one. `scripts/audit/first-load.mjs` measures what one reader downloads on
each kind of page, after a build. `lazyFigures.test.ts`, `mdxMapping.test.ts`
and `shippedMath.test.ts` hold the rest of this list.

