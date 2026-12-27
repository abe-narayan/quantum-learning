import { enabledProviders, env, siteOrigin } from "@/lib/accounts/config";
import { fail, redirect } from "@/lib/accounts/http";
import { safeNext } from "@/lib/accounts/origin";
import { challengeOf, flowCookie, newFlow } from "@/lib/accounts/pkce";

// Without this the answer "accounts are off" could be built into a static file.
export const dynamic = "force-dynamic";

/** Sends the browser to Google or GitHub, by way of Supabase. */
export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const provider = query.get("provider");
  const offered = enabledProviders().find((p) => p === provider && p !== "email");
  if (!offered) return fail(404, "That way of signing in is not available.");

  const flow = newFlow(safeNext(query.get("next")), query.get("keep") === "1");
  const back = `${siteOrigin()}/auth/callback?sq_state=${flow.state}`;
  const authorize = new URLSearchParams({
    provider: offered,
    redirect_to: back,
    code_challenge: challengeOf(flow.verifier),
    code_challenge_method: "s256",
  });
  return redirect(`${env.supabaseUrl()}/auth/v1/authorize?${authorize}`, [flowCookie(flow)]);
}
