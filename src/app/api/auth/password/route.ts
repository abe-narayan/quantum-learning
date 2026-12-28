import { emailAddress } from "@/lib/accounts/emailAddress";
import { enabledProviders } from "@/lib/accounts/config";
import { fail, json } from "@/lib/accounts/http";
import { readJson, rejectCrossSite, safeNext } from "@/lib/accounts/origin";
import { normalPassword } from "@/lib/accounts/password";
import { allow, callerKey, visitorAddress } from "@/lib/accounts/rateLimit";
import { sessionCookies, type Tokens } from "@/lib/accounts/session";
import { admit, ageCookie } from "@/lib/accounts/signIn";
import { authApi } from "@/lib/accounts/supabase";

const DOWN = "We could not check that just now. Try again in a minute.";

/** Supabase answers an unknown address sooner, because it has no password to
 *  compare. Every "no" waits this long, so that the time does not tell. */
const REFUSAL_MS = 700;

/**
 * Signs a reader in with the password they chose. A password is only ever
 * stored after a code sent to its address was typed in (../verify), so nobody
 * can put one on another person's address. The answer, and the time it takes,
 * are the same for an unknown address, a wrong password and an account without
 * one.
 */
export async function POST(request: Request): Promise<Response> {
  if (!enabledProviders().includes("email")) return fail(404, "Signing in with a password is not available.");
  const rejected = rejectCrossSite(request);
  if (rejected) return rejected;
  const body = await readJson(request, 2048);
  if (body instanceof Response) return body;
  const { email, password, keep, next } = (body ?? {}) as Record<string, unknown>;
  const address = emailAddress(email);
  if (!address) return fail(400, "Enter an email address, such as reader@example.com.");
  if (typeof password !== "string" || !password) return fail(400, "Enter your password.");

  const caller = callerKey(request);
  const withinLimits =
    (await allow("password-caller", caller, 60, 600)) &&
    // Per caller first, so that a stranger's guesses do not easily lock the
    // reader out. The wider ceiling stops guessing from many places. Someone
    // with five addresses to spare can use it up, and then the reader has an
    // emailed code, Google or GitHub.
    (await allow("password-pair", `${address}|${caller}`, 10, 900)) &&
    (await allow("password-address", address, 50, 3600));
  if (!withinLimits) return fail(429, "Too many tries from your network or for this address. Wait a few minutes, or sign in with an emailed code.");

  const started = Date.now();
  try {
    const response = await authApi(
      "/token?grant_type=password",
      { method: "POST", body: JSON.stringify({ email: address, password: normalPassword(password) }) },
      visitorAddress(request),
    );
    if (!response.ok) {
      if (response.status >= 500 || response.status === 429) return fail(503, DOWN);
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, started + REFUSAL_MS - Date.now())));
      return fail(400, "That email and password don’t match. Try again, or sign in with an emailed code.");
    }
    const tokens = (await response.json()) as Tokens;
    if (!tokens.user) return fail(503, DOWN);
    const who = await admit(request, tokens.user);
    if (who === "refused") return fail(403, "To make an account, first answer the question about when you were born.");
    return json({ ok: true, isNew: who === "new", next: safeNext(next) }, 200, [
      ...sessionCookies(tokens, keep === true),
      ageCookie("", 0),
    ]);
  } catch (error) {
    console.error("password sign-in failed:", error instanceof Error ? error.message : "unknown error");
    return fail(503, DOWN);
  }
}
