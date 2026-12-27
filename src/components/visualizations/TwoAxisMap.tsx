import { Figure } from "@/components/figure/Figure";

type Cell = { hard: boolean; useful: boolean; title: string; text: string };

const CELLS: Cell[] = [
  {
    hard: true,
    useful: false,
    title: "Random circuit sampling and boson sampling",
    text: "Built to avoid both the Gottesman-Knill and the bounded bond-dimension loopholes. A test of hardware capability and indirect evidence for a quantum-classical complexity separation, but the sampled distribution has no independent economic or scientific use.",
  },
  {
    hard: true,
    useful: true,
    title: "Ground-state energy of a classically intractable molecule",
    text: "The valuable target: useful in chemistry, materials and drug design, and for the hard instances resistant to both loopholes. Whether a given molecule lands here is an open question, settled case by case.",
  },
  {
    hard: false,
    useful: false,
    title: "A Clifford-only, or shallow and weakly entangled, demonstration circuit",
    text: "Falls into one of the two loopholes, so it is efficiently simulable classically however it is marketed. No advantage claim survives question\u00a04.",
  },
  {
    hard: false,
    useful: true,
    title: "Ground-state energy of a small, weakly entangled molecule",
    text: "Useful to compute and classically tractable: a legitimate quantum computation with no advantage claim attached, and none needed for it to be worth doing.",
  },
];

/** Classical difficulty against practical usefulness, one example per cell. */
export function TwoAxisMap() {
  return (
    <Figure
      className="not-prose @container"
      caption="The two properties vary independently. One example for each of the four combinations; a problem can move from hard to easy as classical methods improve."
    >
      <div className="border-y border-ink text-t2">
        <div aria-hidden className="hidden grid-cols-[9rem_1fr_1fr] border-b border-ink font-sans font-semibold @2xl:grid">
          <span />
          <span className="border-l border-rule px-4 py-2">Little practical use</span>
          <span className="border-l border-rule px-4 py-2">Practically useful</span>
        </div>
        {[true, false].map((hard) => (
          <div key={String(hard)} className="border-b border-rule last:border-b-0 @2xl:grid @2xl:grid-cols-[9rem_1fr_1fr]">
            <p className="hidden py-3 font-sans font-semibold @2xl:block">
              {hard ? "Hard to simulate classically" : "Easy to simulate classically"}
            </p>
            {CELLS.filter((c) => c.hard === hard).map((c) => (
              <div key={c.title} className="border-t border-rule py-3 first-of-type:border-t-0 @2xl:border-t-0 @2xl:border-l @2xl:px-4">
                <p className="font-sans text-ink-2 @2xl:sr-only">
                  {hard ? "Hard to simulate" : "Easy to simulate"}, {c.useful ? "useful" : "little use"}
                </p>
                <p className="font-sans font-semibold leading-snug">{c.title}</p>
                <p className="mt-1 font-serif leading-snug">{c.text}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Figure>
  );
}
