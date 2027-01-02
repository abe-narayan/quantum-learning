"use client";

import { Fragment, Suspense, useEffect, useEffectEvent, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowHead } from "@/components/figure/marks";
import { ARROWHEAD, COLOR, STROKE } from "@/components/figure/spec";
import { cn } from "@/lib/utils";
import { ConceptList, entryId, needsId } from "./ConceptList";
import { SelectedConcept, type MapConcept } from "./SelectedConcept";
import type { ConceptMapLayout } from "./layout";

/** Height of the site's sticky nav. */
const NAV_HEIGHT = 72;

/** The drawing as the browser laid it out: the top and bottom of every row, and
 *  of the words of every name. */
type Measured = {
  width: number;
  rows: { top: number; bottom: number }[];
  names: Record<string, { top: number; bottom: number }>;
};

function linePath(link: ConceptMapLayout["links"][number], measured: Measured) {
  const px = (percent: number) => (percent / 100) * measured.width;
  const [[sourceRow, sourceX], ...rest] = link.route;
  const target = measured.names[link.to];
  let x = px(sourceX);
  let y = measured.rows[sourceRow].bottom;
  // Straight through each row, bending only in the empty space between rows.
  let d = `M${x} ${measured.names[link.from].bottom + 1}V${y}`;
  rest.forEach(([row, percent], i) => {
    const last = i === rest.length - 1;
    const nextX = px(percent);
    const nextY = last ? target.top - 2 - ARROWHEAD.length : measured.rows[row].top;
    const middle = (nextY - y) / 2;
    d += `C${x} ${y + middle} ${nextX} ${nextY - middle} ${nextX} ${nextY}`;
    x = nextX;
    y = last ? target.top - 3 : measured.rows[row].bottom;
    d += `V${y}`;
  });
  return { d, x, tip: target.top - 2 };
}

/**
 * /map, drawn and listed. Under 1280px there is only the list. `steps` runs
 * from the top, each step a row or two of concepts, left to right.
 */
export function ConceptMap({ steps, links }: { steps: MapConcept[][][]; links: ConceptMapLayout["links"] }) {
  const listed = steps.map((rows) => rows.flat());
  const concepts = new Map(listed.flat().map((concept) => [concept.id, concept]));
  const [view, setView] = useState<"drawing" | "list">("drawing");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [measured, setMeasured] = useState<Measured | null>(null);
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  /** The concept this component last wrote into the address. */
  const written = useRef<string | null>(null);

  const nodeFor = (id: string) => canvas.current!.querySelector<HTMLElement>(`[data-concept="${id}"]`)!;

  // Lines run between the boxes the browser actually laid out. The names are
  // watched too: a chosen chain is set bolder, and can wrap differently without
  // changing the height of the drawing.
  useEffect(() => {
    const element = canvas.current!;
    const measure = () => {
      if (element.offsetWidth === 0) return;
      const origin = element.getBoundingClientRect();
      const edges = (node: Element) => {
        const box = node.getBoundingClientRect();
        return { top: box.top - origin.top, bottom: box.bottom - origin.top };
      };
      setMeasured({
        width: origin.width,
        rows: [...element.querySelectorAll("[data-row]")].map(edges),
        names: Object.fromEntries(
          [...element.querySelectorAll<HTMLElement>("[data-concept]")].map((node) => [
            node.dataset.concept,
            edges(node.firstElementChild!),
          ])
        ),
      });
    };
    // Observing reports each box once, which is the first measurement.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const name of element.querySelectorAll("[data-concept] > span")) observer.observe(name);
    return () => observer.disconnect();
  }, []);

  // Focus follows the choice into the strip.
  useEffect(() => {
    if (!selectedId) return;
    panel.current!.focus({ preventScroll: true });
    keepClear(nodeFor(selectedId));
  }, [selectedId]);

  // Escape clears the choice wherever the focus is.
  const onEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    // An open dialog keeps its own Escape.
    if (event.target instanceof Element && event.target.closest("dialog, [role=dialog]")) return;
    close();
  });
  useEffect(() => {
    if (!selectedId) return;
    const listen = (event: KeyboardEvent) => onEscape(event);
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  }, [selectedId]);

  /** Scrolls a node out from behind the sticky nav or the sticky strip. The
   *  browser counts a covered element as visible and leaves it there. */
  function keepClear(node: HTMLElement) {
    const free = panel.current?.getBoundingClientRect().top ?? window.innerHeight;
    const box = node.getBoundingClientRect();
    if (box.top < NAV_HEIGHT || box.bottom > free) {
      window.scrollBy({ top: box.top - free / 2, behavior: "instant" });
    }
  }

  /** Keeps the choice in the address, so a reload or a copied link opens it. */
  function write(id: string | null) {
    written.current = id;
    window.history.replaceState(null, "", id ? `/map?concept=${id}` : "/map");
  }

  /** Opens a concept in whichever view is on screen. */
  function choose(id: string) {
    if (!concepts.has(id)) return;
    write(id);
    if (canvas.current!.offsetWidth > 0) {
      setSelectedId(id);
      return;
    }
    const entry = document.getElementById(entryId(id)) as HTMLDetailsElement;
    entry.open = true;
    entry.querySelector("summary")!.focus({ preventScroll: true });
    entry.scrollIntoView();
  }

  function close() {
    if (!selectedId) return;
    // Focus goes back to the name, unless the reader has moved it elsewhere.
    if (figure.current!.contains(document.activeElement)) nodeFor(selectedId).focus();
    write(null);
    setSelectedId(null);
  }

  /** A list entry opened or closed by hand. */
  function toggled(id: string, open: boolean) {
    if (open) write(id);
    else if (written.current === id) write(null);
  }

  const selected = selectedId ? concepts.get(selectedId)! : null;
  const chain = selected ? new Set([selected.id, ...selected.route]) : null;
  const inChain = (link: ConceptMapLayout["links"][number]) =>
    chain !== null && chain.has(link.from) && chain.has(link.to);
  const lines = (on: boolean) =>
    links
      .filter((link) => inChain(link) === on && (on || !link.skips))
      .map((link) => {
        const { d, x, tip } = linePath(link, measured!);
        return (
          <Fragment key={`${link.from} ${link.to}`}>
            <path d={d} fill="none" stroke={COLOR.ink} strokeWidth={on ? STROKE.curve : STROKE.line} />
            <ArrowHead from={[x, tip - ARROWHEAD.length]} tip={[x, tip]} />
          </Fragment>
        );
      });

  // "Basic": the spectral theorem and self-adjoint operators are on the map.
  const notOnMap = "Basic mathematics, such as complex numbers and matrices, is not on the map.";
  const listWords = `Each one names the concepts that come before it; open it for its definition and lessons. ${notOnMap}`;

  return (
    <>
      <div className="min-[1280px]:grid min-[1280px]:grid-cols-[minmax(0,268px)_minmax(0,640px)_minmax(max-content,1fr)] min-[1280px]:items-end min-[1280px]:gap-x-8">
        <h1 className="col-span-full mt-6 min-[701px]:mt-8 min-[1100px]:mt-13">Concept map</h1>
        <p className="lede col-span-2 mt-4">
          {concepts.size} concepts, from step 1 down.{" "}
          {view === "list" ? (
            listWords
          ) : (
            <>
              <span data-drawing-words className="max-[1280px]:hidden">
                Select a concept to see which concepts on the map come before it. {notOnMap}
              </span>
              <span data-list-words className="min-[1280px]:hidden">
                {listWords}
              </span>
            </>
          )}
        </p>
        <div
          role="group"
          aria-label="Show as"
          data-map-switch
          className="flex justify-self-end rounded-[3px] border border-ink max-[1280px]:hidden"
        >
          {(["drawing", "list"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className="min-h-11 cursor-pointer px-5 text-t1 font-medium aria-pressed:bg-ink aria-pressed:text-page"
            >
              {option === "drawing" ? "Drawing" : "List"}
            </button>
          ))}
        </div>
      </div>

      <figure
        ref={figure}
        data-map-drawing
        aria-label="Drawing of the concept map"
        className={cn("mt-8 max-[1280px]:hidden", view === "list" && "hidden")}
      >
        <figcaption className="cap mb-8">
          A line runs down from a concept to one that needs it. A line is left out where a longer route already
          implies it, and links that skip two or more steps appear only when you select a concept.
        </figcaption>
        <div ref={canvas} className="relative">
          <svg aria-hidden="true" width="100%" height="100%" className="pointer-events-none absolute inset-0 overflow-visible">
            {measured ? (
              <>
                <g opacity={chain ? 0.12 : 0.4}>{lines(false)}</g>
                <g>{lines(true)}</g>
              </>
            ) : null}
          </svg>
          {steps.map((rows, index) => (
            <div key={index} className="relative flex flex-col gap-9 border-t border-rule py-7">
              <h2 className="absolute top-7 left-0 text-t1 leading-5 font-normal tracking-normal text-ink-2">
                Step {index + 1}
              </h2>
              {rows.map((row) => (
                <div key={row[0].id} data-row className="grid grid-cols-[100%]">
                  {row.map((concept) => {
                    const chosen = concept.id === selectedId;
                    return (
                      <button
                        key={concept.id}
                        type="button"
                        data-concept={concept.id}
                        aria-pressed={chosen}
                        aria-describedby={needsId(concept.id)}
                        onClick={() => (chosen ? close() : choose(concept.id))}
                        // Keyboard only: scrolling on a mouse press would move the node before the click.
                        onFocus={(event) => {
                          if (event.currentTarget.matches(":focus-visible")) keepClear(event.currentTarget);
                        }}
                        className={cn(
                          "group relative col-start-1 row-start-1 min-h-6 cursor-pointer self-start justify-self-start text-center text-balance focus-visible:outline-none pointer-coarse:min-h-11",
                          index === 0 ? "text-t3 leading-6 font-semibold" : "text-t1 leading-5 font-medium",
                          chain && (chain.has(concept.id) ? "font-semibold" : "font-normal text-ink-2")
                        )}
                        style={{ width: concept.width, marginLeft: `calc(${concept.x}% - ${concept.width / 2}px)` }}
                      >
                        <span
                          className={cn(
                            "inline-block px-1 underline-offset-4 group-hover:underline group-focus-visible:outline-3 group-focus-visible:outline-offset-2 group-focus-visible:outline-ink",
                            chosen && "bg-ink text-page"
                          )}
                        >
                          {concept.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
        {selected ? (
          <SelectedConcept ref={panel} concept={selected} concepts={concepts} onChoose={choose} onClose={close} />
        ) : null}
      </figure>

      <div data-map-list className={cn("mt-8 max-w-measure min-[1280px]:mt-11", view === "drawing" && "min-[1280px]:hidden")}>
        <ConceptList steps={listed} concepts={concepts} onChoose={choose} onToggle={toggled} />
      </div>

      {/* Without scripts the drawing has no lines and its buttons do nothing. */}
      <noscript>
        <style>{`[data-map-drawing],[data-map-switch],[data-drawing-words]{display:none}[data-map-list]{display:block}[data-list-words]{display:inline}`}</style>
      </noscript>

      <Suspense fallback={null}>
        <FromAddress
          onConcept={(id) => {
            // The router reports this component's own writes too.
            if (id !== written.current) choose(id);
          }}
        />
      </Suspense>
    </>
  );
}

/** `/map?concept=<id>` opens that concept. */
function FromAddress({ onConcept }: { onConcept: (id: string) => void }) {
  const id = useSearchParams().get("concept");
  const arrive = useEffectEvent(onConcept);
  useEffect(() => {
    if (id) arrive(id);
  }, [id]);
  return null;
}
