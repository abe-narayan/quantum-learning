import { Figure } from "@/components/figure/Figure";
import { BarChart, type BarChartEntry } from "./BarChart";

/** The same four entropies for two states, side by side on one scale. */
export function EntropyTwoStates({
  states,
  caption,
}: {
  states: { name: string; bars: BarChartEntry[]; ariaLabel: string }[];
  caption: string;
}) {
  return (
    <Figure caption={caption} className="not-prose">
      <div className="@container">
        <div className="grid gap-6 @min-[34rem]:grid-cols-2">
          {states.map((state) => (
            <div key={state.name} className="min-w-0">
              <p className="mb-2 font-sans font-semibold">{state.name}</p>
              <BarChart
                xName="entropy or information"
                yName="bits"
                bars={state.bars}
                all={states.map((s) => s.bars)}
                maxValue={2}
                ariaLabel={state.ariaLabel}
              />
            </div>
          ))}
        </div>
      </div>
    </Figure>
  );
}
