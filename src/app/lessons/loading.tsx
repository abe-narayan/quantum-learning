import { Loading } from "@/components/ui/LoadingMark";

export default function LessonsIndexLoading() {
  return (
    // As tall as the screen, so the footer does not show and then jump away.
    <div className="wrap with-rail min-h-dvh pb-28">
      <div>
        <h1 className="mt-6 min-[701px]:mt-8 min-[1100px]:mt-13">Lessons</h1>
        <Loading className="lede mt-4">Loading the list of lessons…</Loading>
      </div>
    </div>
  );
}
