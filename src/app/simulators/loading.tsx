import { Loading } from "@/components/ui/LoadingMark";

// Covers the list and the single simulator pages, so it prints no heading.
export default function SimulatorsLoading() {
  return (
    <div className="wrap with-rail min-h-screen pb-28">
      <Loading className="mt-6 self-start text-t1 text-ink-2 min-[701px]:mt-13">Loading…</Loading>
    </div>
  );
}
