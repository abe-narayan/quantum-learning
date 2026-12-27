import type { Metadata } from "next";
import { typeset } from "@/components/glossary/GlossaryEntry";
import { ConceptMap } from "@/components/map/ConceptMap";
import type { MapConcept } from "@/components/map/SelectedConcept";
import { layoutConceptMap } from "@/components/map/layout";
import { CONCEPT_NODES, getPrerequisitePath } from "@/lib/content/concepts";
import { getPillar } from "@/lib/content/curriculum";
import { renderDefinition } from "@/lib/content/definitionMath";
import { getGlossaryTerm } from "@/lib/content/glossary";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { getSimulator } from "@/lib/simulators";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";

export const metadata: Metadata = buildPageMetadata({
  title: "Concept Map",
  description: `How ${CONCEPT_NODES.length} concepts in quantum mechanics and quantum computing depend on each other. Pick one to see its definition, what it needs first and its lessons.`,
  path: "/map",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "Concept Map", url: `${BASE_URL}/map` },
]);

export default async function MapPage() {
  const lessons = await getAllLessonsMeta();
  const lessonTitles = new Map(lessons.map((lesson) => [lesson.slug, lesson.title]));
  const nodes = new Map(CONCEPT_NODES.map((node) => [node.id, node]));
  const layout = layoutConceptMap();

  // Every list of concepts on the page follows the drawing: top row first, each
  // row from the left.
  const reading = layout.steps.flat(2);
  const inOrder = (ids: string[]) => reading.filter((id) => ids.includes(id));

  const concept = (id: string, step: number): MapConcept => {
    const node = nodes.get(id)!;
    const simulator = node.simulatorId ? getSimulator(node.simulatorId) : undefined;
    return {
      id,
      ...layout.names[id],
      step,
      name: typeset(node.title.replace(/ \(.*\)$/, "")),
      title: typeset(node.title),
      track: getPillar(node.pillar)!.title,
      // The glossary's copy, which has no markdown emphasis. Typeset here so
      // neither the glossary nor KaTeX reaches the client bundle.
      definition: renderDefinition(typeset(getGlossaryTerm(id)!.definition)),
      needs: inOrder(node.prerequisiteIds),
      route: inOrder(getPrerequisitePath(id).slice(0, -1).map((other) => other.id)),
      leadsTo: inOrder(CONCEPT_NODES.filter((other) => other.prerequisiteIds.includes(id)).map((other) => other.id)),
      lessons: node.lessonSlugs.map((slug) => ({ slug, title: typeset(lessonTitles.get(slug)!) })),
      simulator: simulator && { href: `/simulators/${simulator.id}`, name: typeset(simulator.name) },
    };
  };
  const steps = layout.steps.map((rows, index) => rows.map((row) => row.map((id) => concept(id, index + 1))));

  return (
    <div className="wrap pb-28 max-[700px]:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <ConceptMap steps={steps} links={layout.links} />
    </div>
  );
}
