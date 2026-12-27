import { correlation, type Tally } from "./pairs";
import { count, valueText } from "./narration";

/** E(a, b) and its three partners, in the order of the tally. */
function Correlation({ a, b }: { a: string; b: string }) {
  return (
    <span className="font-serif whitespace-nowrap">
      <i>E</i>(<i>{a}</i>, <i>{b}</i>)
    </span>
  );
}

const TERMS = [
  <Correlation key="ab" a="a" b="b" />,
  <Correlation key="ab′" a="a" b="b′" />,
  <Correlation key="a′b" a="a′" b="b" />,
  <Correlation key="a′b′" a="a′" b="b′" />,
];

/** The four correlations, counted, and how S is made from them. */
export function CountsTable({ tally }: { tally: Tally }) {
  return (
    <div className="@container max-w-100 text-t1 tabular-nums">
      {/* At very large text the four columns are wider than the panel. */}
      <div className="table-scroll math-scroll">
        <table className="w-full">
          <caption className="sr-only">Results for each combination of settings</caption>
          <thead>
            <tr className="border-b border-ink text-right text-ink-2">
              <td />
              <th scope="col" className="pb-1 pl-2 font-normal">
                same
              </th>
              <th scope="col" className="pb-1 pl-2 font-normal">
                differ
              </th>
              <th scope="col" className="pb-1 pl-2 font-serif font-normal">
                <i>E</i>
              </th>
            </tr>
          </thead>
          <tbody className="border-b border-ink">
            {tally.map((row, k) => {
              const e = correlation(row);
              const [value, error] = e ? valueText(e).split(" ± ") : ["no pairs"];
              return (
                <tr key={k} className="align-baseline">
                  <th scope="row" className="py-0.5 text-left font-normal">
                    {TERMS[k]}
                  </th>
                  <td className="py-0.5 pl-2 text-right">{count(row.same)}</td>
                  <td className="py-0.5 pl-2 text-right">{count(row.different)}</td>
                  <td className="py-0.5 pl-2 text-right whitespace-nowrap">
                    {value}
                    {/* The narrowest control column has no room for both on one line. */}
                    {error && <span className="@max-[270px]:block"> ± {error}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2.5">
        {/* Two halves, so that a narrow column breaks between them. */}
        <span className="inline-block">
          <i className="font-serif">S</i> = {TERMS[0]} + {TERMS[1]}
        </span>{" "}
        <span className="inline-block">
          + {TERMS[2]} − {TERMS[3]}
        </span>
      </p>
    </div>
  );
}
