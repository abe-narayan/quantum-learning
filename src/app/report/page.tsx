import { ReportForm } from "@/components/report/ReportForm";
import { REPOSITORY } from "@/components/report/report";
import { accountsEnabled } from "@/lib/accounts/config";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata = buildPageMetadata({
  title: "Report a mistake",
  description:
    "Tell us about a mistake in the physics, a typo, something broken or something you could not use. No account or name needed.",
  path: "/report",
});

export default function ReportPage() {
  const online = accountsEnabled();
  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Report a mistake</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          Report a wrong statement, a typo, something broken or hard to use, or send an idea. You don’t need an
          account.
        </p>
        <noscript>
          <p className="mt-4 max-w-measure">
            {online
              ? "Fill in the form and press Send report."
              : `Write your report as a new issue at ${REPOSITORY}/issues.`}
          </p>
        </noscript>
        <div className="panel mt-8 max-w-[44rem] p-(--panel-pad) [&>form]:mt-0">
          <ReportForm online={online} />
        </div>
      </div>
    </div>
  );
}
