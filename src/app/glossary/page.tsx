import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { GlossaryEntry, shortName } from "@/components/glossary/GlossaryEntry";
import { GlossaryFilter } from "@/components/glossary/GlossaryFilter";
import { ListBypassEnd, ListBypassLink } from "@/components/ui/ListBypass";
import { PILLARS } from "@/lib/content/curriculum";
import { GLOSSARY_ENTRIES, getStartHereTerms } from "@/lib/content/glossary";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";
import "./glossary.css";

export const metadata: Metadata = buildPageMetadata({
  title: "Quantum Physics and Computing Glossary",
  description:
    `${GLOSSARY_ENTRIES.length} quantum physics and quantum computing terms, each defined and linked to the lesson that teaches it.`,
  path: "/glossary",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "Glossary", url: `${BASE_URL}/glossary` },
]);

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const LIST_END_ID = "glossary-list-end";
const FIND_FIELD_ID = "glossary-filter-field";

export default async function GlossaryPage() {
  const lessons = await getAllLessonsMeta();
  const lessonTitles = new Map(lessons.map((lesson) => [lesson.slug, lesson.title]));
  const terms = [...GLOSSARY_ENTRIES].sort((a, b) => a.title.localeCompare(b.title));
  const byId = new Map(terms.map((term) => [term.id, term]));
  const byLetter = Map.groupBy(terms, (term) => term.title[0].toUpperCase());
  const tracks = PILLARS.filter((pillar) => terms.some((term) => term.pillar === pillar.slug)).map(
    ({ slug, title }) => ({ slug, title })
  );
  const startHere = getStartHereTerms();

  return (
    <div className="wrap with-rail gl pb-28 max-[700px]:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <h1 className="mt-6 min-[701px]:mt-13">Glossary</h1>
      <p className="lede mt-4.5 max-[700px]:mt-3">
        {terms.length} terms from quantum mechanics and quantum computing. Open a term for its full definition
        and the lessons that teach it.
      </p>

      <GlossaryFilter fieldId={FIND_FIELD_ID} tracks={tracks} />

      <nav className="gl-az" aria-label="Jump to letter">
        {ALPHABET.map((letter) =>
          byLetter.has(letter) ? (
            <a key={letter} href={`#glossary-${letter}`} data-to={letter}>
              {letter}
            </a>
          ) : (
            <span key={letter} aria-hidden="true">
              {letter}
            </span>
          )
        )}
      </nav>

      <div>
        <section className="gl-start" aria-labelledby="start-here">
          <h2 id="start-here">New here? Read these {startHere.length} first, in this order.</h2>
          <ol>
            {startHere.map((term) => (
              <li key={term.id}>
                <a href={`#${term.id}`}>{shortName(term.title)}</a>
              </li>
            ))}
          </ol>
        </section>

        <ListBypassLink targetId={LIST_END_ID}>Skip past the {terms.length} entries</ListBypassLink>
        {[...byLetter].map(([letter, group]) => (
          <section
            key={letter}
            className="gl-letter"
            data-letter={letter}
            aria-labelledby={`glossary-${letter}`}
            style={{ "--rows": group.length } as CSSProperties}
          >
            <h2 id={`glossary-${letter}`} tabIndex={-1}>
              {letter}
            </h2>
            {group.map((term) => (
              <GlossaryEntry
                key={term.id}
                term={term}
                related={term.relatedIds.flatMap((id) => byId.get(id) ?? [])}
                lessonTitles={lessonTitles}
              />
            ))}
          </section>
        ))}
        <ListBypassEnd id={LIST_END_ID} backTo={FIND_FIELD_ID} backLabel="Back to the find field">
          End of the glossary.
        </ListBypassEnd>
      </div>
    </div>
  );
}
