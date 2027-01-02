import type { Metadata } from "next";
import { EntryRow } from "@/components/currentQuantum/EntryRow";
import { formatEntryDate } from "@/components/currentQuantum/dateUtils";
import { SubjectFilter } from "@/components/currentQuantum/SubjectFilter";
import { SUBJECT_LABELS, subjectId } from "@/components/currentQuantum/subjects";
import {
  CURRENT_QUANTUM_CHECKED,
  getAllCurrentQuantumEntries,
  type CurrentQuantumCategory,
} from "@/lib/content/currentQuantum/registry";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";

export const metadata: Metadata = buildPageMetadata({
  title: "Current Quantum",
  description:
    "Results in quantum physics and computing from 1964 to today, each with its primary source and the lesson that explains the idea.",
  path: "/current-quantum",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "Current Quantum", url: `${BASE_URL}/current-quantum` },
]);

export default async function CurrentQuantumPage() {
  const entries = getAllCurrentQuantumEntries();
  const lessons = await getAllLessonsMeta();
  const lessonTitles = new Map(lessons.map((lesson) => [lesson.slug, lesson.title]));

  const yearOf = (date: string) => date.slice(0, 4);
  const years = [...new Set(entries.map((entry) => yearOf(entry.date)))];
  const subjects = (Object.keys(SUBJECT_LABELS) as CurrentQuantumCategory[]).map((category) => {
    const matching = entries.filter((entry) => entry.category === category);
    return {
      id: subjectId(category),
      label: SUBJECT_LABELS[category],
      count: matching.length,
      years: [...new Set(matching.map((entry) => yearOf(entry.date)))],
    };
  });

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Current Quantum",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.title,
      url: `${BASE_URL}/current-quantum#${entry.slug}`,
    })),
  };

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />

      <div>
        <h1 className="mt-13 max-[700px]:mt-6">Current Quantum</h1>
        <p className="lede mt-4">
          {entries.length} results in quantum physics and computing, newest first, with a source and a lesson for
          each. Some hardware results come from company announcements or from preprints, papers posted before peer
          review.
        </p>
        <p className="small mt-3">
          Every entry was checked against its sources on{" "}
          <time dateTime={CURRENT_QUANTUM_CHECKED}>{formatEntryDate(CURRENT_QUANTUM_CHECKED)}</time>. An entry updated from a
          source on that day or later shows the date of the update.
        </p>
        <SubjectFilter subjects={subjects} years={years} />
      </div>

      <div id="cq-list" className="col-span-full">
        {years.map((year) => (
          <section key={year} aria-labelledby={`y${year}`} className="with-rail">
            <h2 id={`y${year}`} className="mt-15 border-b border-ink pb-2.5 max-[700px]:mt-11">
              {year}
            </h2>
            {entries
              .filter((entry) => yearOf(entry.date) === year)
              .map((entry) => (
                <EntryRow key={entry.slug} entry={entry} lessonTitle={lessonTitles.get(entry.relatedLessonSlug)!} />
              ))}
          </section>
        ))}
      </div>
    </div>
  );
}
