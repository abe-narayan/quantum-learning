import { accountsEnabled, siteOrigin } from "@/lib/accounts/config";
import { fail, readCookie, redirect } from "@/lib/accounts/http";
import { flowCookie, flowCookieName, parseFlow, sameState } from "@/lib/accounts/pkce";
import { allow, callerKey, visitorAddress } from "@/lib/accounts/rateLimit";
import { sessionCookies, type Tokens } from "@/lib/accounts/session";
import { admit, ageCookie } from "@/lib/accounts/signIn";
import { authApi } from "@/lib/accounts/supabase";

export const dynamic = "force-dynamic";

/** Where Supabase sends the browser after Google or GitHub. */
export async function GET(request: Request): Promise<Response> {
  if (!accountsEnabled()) return fail(404, "Accounts are not available.");
  const query = new URL(request.url).searchParams;
  const flow = parseFlow(readCookie(request, flowCookieName()));
  // The verifier is good for one try, whatever comes of it.
  const spent = flowCookie(null);
  const giveUp = (problem: "cancelled" | "expired" | "age" | "failed") =>
    redirect(`${siteOrigin()}/account?problem=${problem}`, [spent]);

  if (!flow || !sameState(flow.state, query.get("sq_state") ?? "")) return giveUp("expired");
  if (query.get("error")) return giveUp(query.get("error") === "access_denied" ? "cancelled" : "failed");
  const code = query.get("code");
  if (!code) return giveUp("failed");
  // A made-up code costs its sender nothing and Supabase a call.
  if (!(await allow("callback", callerKey(request), 60, 600))) return giveUp("failed");

  try {
    const response = await authApi(
      "/token?grant_type=pkce",
      { method: "POST", body: JSON.stringify({ auth_code: code, code_verifier: flow.verifier }) },
      visitorAddress(request),
    );
    if (!response.ok) return giveUp(response.status < 500 && response.status !== 429 ? "expired" : "failed");
    const tokens = (await response.json()) as Tokens;
    if (!tokens.user) return giveUp("failed");

    const who = await admit(request, tokens.user);
    if (who === "refused") return giveUp("age");
    const path = who === "new" ? `/account?welcome=1&next=${encodeURIComponent(flow.next)}` : flow.next;
    // Through URL, because a header cannot carry the letters a path may hold.
    const to = new URL(path, siteOrigin()).href;
    return redirect(to, [...sessionCookies(tokens, flow.keep), spent, ageCookie("", 0)]);
  } catch (error) {
    console.error("sign-in callback failed:", error instanceof Error ? error.message : "unknown error");
    return giveUp("failed");
  }
}
