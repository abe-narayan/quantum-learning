import { Loading } from "@/components/ui/LoadingMark";

export default function ProblemsIndexLoading() {
  return (
    <div className="wrap with-rail min-h-screen pb-28">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Problems</h1>
        <Loading className="lede mt-4.5 max-[700px]:mt-3">Loading the list of problems…</Loading>
      </div>
    </div>
  );
}
