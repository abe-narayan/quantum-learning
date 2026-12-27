import { Loading } from "@/components/ui/LoadingMark";

// Shown while Next.js fetches a lesson during a client-side navigation. It sits
// in this segment, not in `/lessons`, so it never stands in for another page.
export default function LessonLoading() {
  return (
    // As tall as the screen, so the footer does not show and then jump away.
    <div className="wrap with-rail min-h-dvh pt-13 pb-28 max-[1100px]:max-w-[calc(47.5rem+2*var(--margin))]">
      <Loading className="min-h-[60vh] text-t1 text-ink-2">Loading the lesson…</Loading>
    </div>
  );
}
