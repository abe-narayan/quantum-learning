import { accountsEnabled } from "@/lib/accounts/config";
import { fail, json } from "@/lib/accounts/http";
import { readSession } from "@/lib/accounts/session";
import { readMe } from "@/lib/accounts/store";
import type { Me } from "@/lib/accounts/types";

const SIGNED_OUT: Me = { signedIn: false };

/** Who is asking, and where they are up to. */
export async function GET(request: Request): Promise<Response> {
  if (!accountsEnabled()) return json(SIGNED_OUT);
  const { session, setCookies, unavailable } = await readSession(request);
  if (unavailable) return fail(503, "We could not reach your account just now. Your work is saved in this browser.");
  if (!session) return json(SIGNED_OUT, 200, setCookies);
  try {
    return json(await readMe(session, Date.now()), 200, setCookies);
  } catch (error) {
    console.error("account could not be read:", error instanceof Error ? error.message : "unknown error");
    return fail(500, "We could not load your account. Try again in a minute.", setCookies);
  }
}
