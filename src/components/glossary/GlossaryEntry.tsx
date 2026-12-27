import Link from "next/link";
import { isRenderedMath, type MathRuns } from "@/components/problems/mathRuns";
import { renderDefinition } from "@/lib/content/definitionMath";
import { GLOSSARY_TERMS, type GlossaryEntry as Term } from "@/lib/content/glossary";
import { getPillar } from "@/lib/content/curriculum";
import { DIFFICULTY_LABEL } from "@/lib/content/types";
import { getSimulator } from "@/lib/simulators";

/** Curly quotes and apostrophes in the words, leaving TeX as written. */
export function typeset(text: string): string {
  return text.replace(/(\$[^$]+\$)|["']/g, (found, math: string | undefined, at: number) => {
    if (math) return math;
    const opening = at === 0 || /[\s([“‘]/.test(text[at - 1]);
    if (found === '"') return opening ? "“" : "”";
    return opening ? "‘" : "’";
  });
}

const TITLES = new Set(GLOSSARY_TERMS.map((term) => term.title));

/** A term without its parenthesis, for lists of links, unless that is another term. */
export function shortName(title: string): string {
  const short = title.replace(/ \(.*\)$/, "");
  return typeset(short !== title && TITLES.has(short) ? title : short);
}

function runs(text: MathRuns) {
  return text.map((run, index) =>
    isRenderedMath(run) ? (
      <span
        key={index}
        className={run.wide ? "gl-long math-scroll" : undefined}
        dangerouslySetInnerHTML={{ __html: run.html }}
      />
    ) : (
      run.text
    )
  );
}

/** One ruled line that opens in place. All of it is in the server's HTML. */
export function GlossaryEntry({
  term,
  related,
  lessonTitles,
}: {
  term: Term & { aliases?: string[] };
  related: Term[];
  lessonTitles: Map<string, string>;
}) {
  const lessons = term.lessonSlugs.filter((slug) => lessonTitles.has(slug));
  const simulator = term.simulatorId ? getSimulator(term.simulatorId) : undefined;

  return (
    <>
      {/* Second anchors, for the ids of map concepts this entry stands for.
          Outside the <details>: a target inside one makes Chrome open it before
          React hydrates, which React then reports as a mismatch. */}
      {term.aliases?.map((id) => <a key={id} id={id} />)}
      <details id={term.id} data-p={term.pillar}>
        <summary>
          <h3>{typeset(term.title)}</h3>
          {/* The full definition is what gets read out, once the entry is open. */}
          <span aria-hidden="true">{runs(renderDefinition(typeset(term.short)))}</span>
        </summary>
        <div>
          <p>{runs(renderDefinition(typeset(term.definition)))}</p>
          <dl>
            {lessons.length > 0 ? (
              <>
                <dt>{lessons.length > 1 ? "Lessons" : "Lesson"}</dt>
                <dd>
                  <ul>
                    {lessons.map((slug) => (
                      <li key={slug}>
                        <Link href={`/lessons/${slug}`} prefetch={false}>
                          {typeset(lessonTitles.get(slug)!)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            ) : null}
            {simulator ? (
              <>
                <dt>Simulator</dt>
                <dd>
                  <Link href={`/simulators/${simulator.id}`} prefetch={false}>
                    {simulator.name}
                  </Link>
                </dd>
              </>
            ) : null}
            {related.length > 0 ? (
              <>
                <dt>See also</dt>
                <dd>
                  <ul className="gl-also">
                    {related.map((other) => (
                      <li key={other.id}>
                        <a href={`#${other.id}`}>{shortName(other.title)}</a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            ) : null}
            <dt>Level</dt>
            <dd>
              {DIFFICULTY_LABEL[term.level]}, {getPillar(term.pillar)!.title}
            </dd>
          </dl>
        </div>
      </details>
    </>
  );
}
