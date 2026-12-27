import Link from "next/link";
import { Fragment, type ReactNode, type Ref } from "react";
import { RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import type { MathRuns } from "@/components/problems/mathRuns";

/** A concept as /map draws and lists it, assembled on the server. */
export type MapConcept = {
  id: string;
  /** The title without its bracketed gloss, for the drawing and the list. */
  name: string;
  title: string;
  track: string;
  step: number;
  /** Place in the drawing: the center of the name in percent of the canvas, and
   *  its width in pixels. */
  x: number;
  width: number;
  definition: MathRuns;
  /** Direct prerequisites, every prerequisite in learning order, and the
   *  concepts that need this one. All ids. */
  needs: string[];
  route: string[];
  leadsTo: string[];
  lessons: { slug: string; title: string }[];
  simulator?: { href: string; name: string };
};

const link = "underline decoration-1 underline-offset-4 hover:decoration-2";

/** Concept names as a sentence. Each one opens that concept. */
export function ConceptNames({
  ids,
  concepts,
  onChoose,
}: {
  ids: string[];
  concepts: ReadonlyMap<string, MapConcept>;
  onChoose: (id: string) => void;
}) {
  return ids.map((id, index) => (
    <Fragment key={id}>
      <a
        href={`/map?concept=${id}`}
        className={link}
        onClick={(event) => {
          // A new tab or window keeps the browser's own behavior.
          if (event.ctrlKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          onChoose(id);
        }}
      >
        {concepts.get(id)!.name}
      </a>
      {index < ids.length - 1 ? ", " : "."}
    </Fragment>
  ));
}

/** One link to a line. The whole line is the target, 44px tall under 1280px. */
function Row({ href, label, children }: { href: string; label?: string; children: ReactNode }) {
  return (
    <li>
      <Link href={href} aria-label={label} className="group block py-1 max-[1280px]:py-2.5">
        {children}
      </Link>
    </li>
  );
}

const linked = "underline decoration-1 underline-offset-4 group-hover:decoration-2";

export function ConceptLinks({ concept }: { concept: MapConcept }) {
  return (
    <ul>
      {concept.lessons.map((lesson) => (
        <Row key={lesson.slug} href={`/lessons/${lesson.slug}`}>
          Lesson: <span className={linked}>{lesson.title}</span>
        </Row>
      ))}
      {concept.simulator ? (
        <Row href={concept.simulator.href}>
          Simulator: <span className={linked}>{concept.simulator.name}</span>
        </Row>
      ) : null}
      <Row href={`/glossary#${concept.id}`} label={`Glossary entry for ${concept.name}`}>
        <span className={linked}>Glossary entry</span>
      </Row>
    </ul>
  );
}

/**
 * The strip under the drawing for the chosen concept. It sticks to the bottom
 * of the window, so it reads next to whichever step the reader is looking at.
 */
export function SelectedConcept({
  concept,
  concepts,
  onChoose,
  onClose,
  ref,
}: {
  concept: MapConcept;
  concepts: ReadonlyMap<string, MapConcept>;
  onChoose: (id: string) => void;
  onClose: () => void;
  ref?: Ref<HTMLElement>;
}) {
  return (
    <section
      ref={ref}
      tabIndex={0}
      aria-labelledby="map-selected"
      className="sticky bottom-0 z-10 grid max-h-[60vh] grid-cols-[var(--rail)_minmax(0,1.7fr)_minmax(0,1fr)] items-start gap-x-(--rail-gap) overflow-y-auto border-t-3 border-ink bg-page py-4"
    >
      <div>
        <h2 id="map-selected" className="text-t3 leading-snug font-semibold tracking-normal">
          {concept.title}
        </h2>
        <p className="small mt-1">
          Step {concept.step}, {concept.track}
        </p>
      </div>
      <div className="max-w-measure">
        <p className="cap">
          <RenderedScrollableMathText runs={concept.definition} />
        </p>
        <p className="mt-3">
          {concept.route.length > 0 ? (
            <>
              Learn first, in this order:{" "}
              <ConceptNames ids={concept.route} concepts={concepts} onChoose={onChoose} />
            </>
          ) : (
            "Nothing on the map comes before this one."
          )}
        </p>
        <p className="mt-2">
          {concept.leadsTo.length > 0 ? (
            <>
              Leads to: <ConceptNames ids={concept.leadsTo} concepts={concepts} onChoose={onChoose} />
            </>
          ) : (
            "Nothing on the map builds on this one."
          )}
        </p>
        <button type="button" className="btn-text" onClick={onClose}>
          Clear
        </button>
      </div>
      <ConceptLinks concept={concept} />
    </section>
  );
}
