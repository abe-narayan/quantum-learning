/**
 * k / 2^t turned into candidates for the period, one term of its continued
 * fraction at a time. A column for each step, so the table keeps its height.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { MathHtml } from "@/lib/math/MathHtml";
import type { readPeriod } from "./period";

/* The values follow the controls, so no server can typeset them. They are
   numbers, simple enough to write as MathML here with no renderer. */
function Mml({ children }: { children: string }) {
  return <MathHtml html={`<math>${children}</math>`} />;
}
const n = (value: number) => `<mn>${value}</mn>`;
const frac = (top: string, bottom: string) => `<mstyle displaystyle="true"><mfrac>${top}${bottom}</mfrac></mstyle>`;
const power = (base: string, exponent: string) => `<msup>${base}${exponent}</msup>`;

function Row({ name, children, last = false }: { name: ReactNode; children: ReactNode; last?: boolean }) {
  return (
    <tr className={last ? undefined : "border-b border-rule"}>
      {/* Sticks, so the names stay when a narrow table is scrolled to its end.
          The rule is drawn inside the cell: a collapsed border stays behind. */}
      <th
        scope="row"
        className="sticky left-0 z-1 bg-panel py-1.5 pr-2 text-left font-normal whitespace-nowrap text-ink-2 after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-rule @min-[560px]:pr-6 @min-[560px]:after:hidden"
      >
        {name}
      </th>
      {children}
    </tr>
  );
}

const CELL = "min-w-8 px-1 py-1.5 text-center whitespace-nowrap @min-[560px]:min-w-16 @min-[560px]:px-1.5";

export function ContinuedFraction({
  k,
  t,
  a,
  N,
  reading,
}: {
  k: number;
  t: number;
  a: number;
  N: number;
  reading: ReturnType<typeof readPeriod>;
}) {
  const { terms, tried } = reading;
  const [first, ...rest] = terms;
  const list = n(first) + rest.map((term, i) => `<mo>${i ? "," : ";"}</mo>${n(term)}`).join("");
  const scroller = useRef<HTMLDivElement>(null);

  // The step that settles the reading is the last column.
  useEffect(() => {
    const box = scroller.current;
    if (box) box.scrollLeft = box.scrollWidth;
  }, [k, t, a, N]);

  return (
    <div className="border-t border-rule px-5 pt-3.5 pb-4 @min-[560px]:px-7">
      {/* Two pieces, so that a long list of terms drops to its own line. */}
      <div className="flex flex-wrap items-center gap-x-[0.3em] gap-y-1 font-serif text-t3">
        <Mml>{`${frac("<mi>k</mi>", power(n(2), "<mi>t</mi>"))}<mo>=</mo>${frac(n(k), n(2 ** t))}`}</Mml>
        <Mml>{`<mo>=</mo><mrow><mo>[</mo>${list}<mo>]</mo></mrow>`}</Mml>
      </div>
      <p className="mt-1.5 text-t1 leading-snug text-ink-2">
        Stop the continued fraction after one term, then two, and so on, and test each denominator{" "}
        <i className="font-serif">q</i> below {N}.
      </p>
      {/* `relative` keeps the hidden text of the far cells inside the scroller. */}
      <div
        ref={scroller}
        className="relative mt-2.5 overflow-x-auto"
        role="group"
        aria-label="Continued fraction steps"
        tabIndex={0}
      >
        <table className="border-collapse border-y-[1.5px] border-ink text-t2">
          <tbody>
            <Row name="term">
              {tried.map((step, i) => (
                <td key={i} className={CELL}>
                  {step.term}
                </td>
              ))}
            </Row>
            <Row
              name={
                <>
                  fraction <Mml>{"<mi>s</mi><mo>/</mo><mi>q</mi>"}</Mml>
                </>
              }
            >
              {tried.map((step, i) => (
                <td key={i} className={CELL}>
                  <Mml>{frac(n(step.s), n(step.q))}</Mml>
                </td>
              ))}
            </Row>
            <Row
              last
              name={
                <>
                  <Mml>{power(n(a), "<mi>q</mi>")}</Mml> mod {N}
                </>
              }
            >
              {tried.map((step, i) => (
                <td key={i} className={CELL}>
                  {step.residue === null ? (
                    <span className="text-ink-2">
                      <Mml>{`<mi>q</mi><mo>≥</mo>${n(N)}`}</Mml>
                    </span>
                  ) : step.residue === 1 ? (
                    <b className="inline-flex items-center gap-1 font-semibold">
                      1
                      <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden>
                        <path d="M1 6.5 5 10.5 13 1.5" fill="none" stroke="currentColor" strokeWidth="2.25" />
                      </svg>
                      <span className="sr-only">passes</span>
                    </b>
                  ) : (
                    step.residue
                  )}
                </td>
              ))}
            </Row>
          </tbody>
        </table>
      </div>
    </div>
  );
}
