import { RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { ConceptLinks, ConceptNames, type MapConcept } from "./SelectedConcept";

export const entryId = (id: string) => `concept-${id}`;
export const needsId = (id: string) => `needs-${id}`;

/** Plus when closed, minus when open. Borders, so that forced colors keep it. */
const mark =
  "before:absolute before:top-6 before:right-0 before:w-3.5 before:rotate-90 before:border-t before:border-current before:content-[''] after:absolute after:top-6 after:right-0 after:w-3.5 after:border-t after:border-current after:content-[''] group-open/entry:before:hidden";

/**
 * The same map as text: every step in the order of the drawing, each concept a
 * disclosure with its definition and links.
 */
export function ConceptList({
  steps,
  concepts,
  onChoose,
  onToggle,
}: {
  steps: MapConcept[][];
  concepts: ReadonlyMap<string, MapConcept>;
  onChoose: (id: string) => void;
  onToggle: (id: string, open: boolean) => void;
}) {
  return steps.map((step, index) => (
    <section key={index} aria-labelledby={`map-step-${index + 1}`} className="mt-11 first:mt-0 max-[700px]:mt-8">
      <h2 id={`map-step-${index + 1}`} className="border-b border-ink pb-2 text-t3 font-semibold tracking-normal">
        Step {index + 1}
        {index === 0 ? ", start here" : ""}
      </h2>
      {step.map((concept) => (
        <details
          key={concept.id}
          id={entryId(concept.id)}
          // Clear of the sticky nav when a link scrolls here.
          className="group/entry scroll-mt-20 border-b border-rule"
          onToggle={(event) => onToggle(concept.id, event.currentTarget.open)}
        >
          <summary
            className={`group relative min-h-12 cursor-pointer list-none py-3 pr-10 [&::-webkit-details-marker]:hidden ${mark}`}
          >
            <span className="block font-semibold underline-offset-4 group-hover:underline">{concept.name}</span>
            <span id={needsId(concept.id)} className="small block">
              {concept.needs.length > 0
                ? `Needs ${concept.needs.map((id) => concepts.get(id)!.name).join(", ")}`
                : "Needs nothing first"}
            </span>
          </summary>
          <div className="pt-1 pb-4">
            <p className="cap">
              <RenderedScrollableMathText runs={concept.definition} />
            </p>
            {concept.leadsTo.length > 0 ? (
              <p className="my-3">
                Leads to: <ConceptNames ids={concept.leadsTo} concepts={concepts} onChoose={onChoose} />
              </p>
            ) : (
              <p className="my-3">Nothing on the map builds on this one.</p>
            )}
            <ConceptLinks concept={concept} />
          </div>
        </details>
      ))}
    </section>
  ));
}
