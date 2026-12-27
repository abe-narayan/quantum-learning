import Link from "next/link";
import { useId, type ReactNode } from "react";
import { GLOSSARY_TERMS, listedId } from "@/lib/content/glossary";
import { renderDefinition } from "@/lib/content/definitionMath";
import { TermKeys } from "@/components/mdx/TermKeys";
import { RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";

const TERMS_BY_ID = new Map(GLOSSARY_TERMS.map((entry) => [entry.id, entry]));

/** Thrown outside production and logged in it. */
export function unknownTermMessage(id: string): string {
  return (
    `<Term id="${id}"> does not match any entry in GLOSSARY_TERMS (src/lib/content/glossary.ts). ` +
    `Fix the id, or add the term to the glossary first. This must not silently render with no gloss.`
  );
}

/**
 * A word in a lesson that opens its glossary definition in place.
 *
 * ```mdx
 * The <Term id="partial-trace">reduced density matrix</Term> is what is left.
 * ```
 *
 * `id` is the entry's `id` in `GLOSSARY_TERMS`, the anchor `/glossary` uses, so
 * the phrase in the sentence can be anything. An unknown id throws outside
 * production. In production it logs and prints the bare phrase, so that one
 * typo cannot fail the build of every lesson.
 *
 * A checkbox, not `<details>`: `<details>` inside a `<p>` closes the paragraph
 * without any error. It opens without JavaScript. With it, `TermKeys` adds
 * Enter and Escape and has it announced as a button that expands. The open
 * panel is a full-width float: it drops below the line that holds the term, so
 * the sentence, and a comma after the term, stay whole, and it cannot run off a
 * narrow screen.
 */
export function Term({ id, children }: { id: string; children: ReactNode }) {
  const uid = useId();
  const term = TERMS_BY_ID.get(listedId(id));
  if (!term) {
    // Read at call time so a test can stub the environment.
    if (process.env.NODE_ENV !== "production") throw new Error(unknownTermMessage(id));
    console.error(unknownTermMessage(id));
    return <span data-term-missing={id}>{children}</span>;
  }

  const title = curlQuotes(term.title);
  // "qubit, Qubit: glossary definition" says the word twice.
  const phrase = typeof children === "string" ? curlQuotes(children.trim()) : null;
  const titlePrefix = phrase?.toLowerCase() === title.toLowerCase() ? "" : `${title}: `;

  return (
    <TermKeys>
      {/* The control is named by the phrase, and the phrase is not also read
          beside it, so the sentence is heard once. A phrase with a formula
          stays in the sentence, because a name cannot carry MathML. */}
      <label className="cursor-pointer underline decoration-dotted decoration-2 underline-offset-[5px] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
        <input type="checkbox" className="sr-only" aria-labelledby={`${uid}term`} aria-describedby={`${uid}hint`} />
        <dfn id={`${uid}term`} aria-hidden={phrase !== null || undefined} className="not-italic">
          {children}
        </dfn>
        <span id={`${uid}hint`} hidden>{`${titlePrefix}glossary definition`}</span>
      </label>
      <span
        role="definition"
        className="hidden max-w-measure border-l border-ink pl-5.5 text-left font-serif text-t2 font-normal not-italic leading-normal group-has-[:checked]/term:float-left group-has-[:checked]/term:clear-both group-has-[:checked]/term:my-3.5 group-has-[:checked]/term:block group-has-[:checked]/term:w-full"
      >
        <span className="block font-sans font-semibold">{title}</span>
        <span className="mt-0.5 block">
          <RenderedScrollableMathText runs={renderDefinition(curlQuotes(term.short ?? term.definition))} />
        </span>
        {/* The name carries the term, because a list of links shows several of
            these with nothing around them. It starts with the visible words. */}
        <Link
          href={`/glossary#${term.id}`}
          aria-label={`Full glossary entry for ${title}`}
          className="inline-block py-2.5 font-sans text-t1 underline"
        >
          Full glossary entry
        </Link>
      </span>
    </TermKeys>
  );
}
