import { Loading } from "@/components/ui/LoadingMark";

// The title is not known yet, so there is no heading to draw.
export default function ProblemLoading() {
  return (
    <div className="wrap with-rail min-h-screen pt-11 pb-28 max-[1099px]:max-w-[calc(40rem+2*var(--margin))]">
      <Loading className="self-start text-t1 text-ink-2">Loading the problem…</Loading>
    </div>
  );
}
