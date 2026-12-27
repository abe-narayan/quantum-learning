import { Loading } from "@/components/ui/LoadingMark";

export default function WeeklyLoading() {
  return (
    <div className="wrap with-rail min-h-screen pb-28">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Problem of the week</h1>
        <Loading className="lede mt-4.5 max-[700px]:mt-3">Loading the problem…</Loading>
      </div>
    </div>
  );
}
