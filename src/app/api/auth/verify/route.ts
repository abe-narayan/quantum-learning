import { AGE_BLOCK_COOKIE } from "@/lib/accounts/age";
import { emailAddress } from "@/lib/accounts/emailAddress";
import { enabledProviders } from "@/lib/accounts/config";
import { fail, json, readCookie } from "@/lib/accounts/http";
import { readJson, rejectCrossSite, safeNext } from "@/lib/accounts/origin";
import { allow, callerKey, visitorAddress } from "@/lib/accounts/rateLimit";
import { sessionCookies, type Tokens } from "@/lib/accounts/session";
import { admit, ageCookie } from "@/lib/accounts/signIn";
import { authApi } from "@/lib/accounts/supabase";

/** Checks an emailed code, or the token in an emailed link, and signs the reader in. */
export async function POST(request: Request): Promise<Response> {
  if (!enabledProviders().includes("email")) return fail(404, "Signing in by email is not available.");
  const rejected = rejectCrossSite(request);
  if (rejected) return rejected;
  const body = await readJson(request, 2048);
  if (body instanceof Response) return body;
  const { email, code, token_hash, keep, next } = (body ?? {}) as Record<string, unknown>;

  const address = emailAddress(email);
  const digits = typeof code === "string" ? code.replace(/\s/g, "") : "";
  const link = typeof token_hash === "string" && /^[\w-]{16,200}$/.test(token_hash) ? token_hash : null;
  let proof: object;
  if (link) proof = { type: "email", token_hash: link };
  else if (token_hash !== undefined) return fail(400, "That link is not complete. Ask for a new one.");
  else if (!address) return fail(400, "Enter your email address again, then the code.");
  else if (!/^\d{6,10}$/.test(digits)) return fail(400, "Enter the code from the email. It is all numbers.");
  else proof = { type: "email", email: address, token: digits };

  const caller = callerKey(request);
  const withinLimits =
    (await allow("verify-caller", caller, 30, 600)) &&
    (!address ||
      // Per caller as well, so that a stranger's wrong guesses do not easily lock
      // the reader out. The wider ceiling still stops guessing from many places.
      ((await allow("verify-pair", `${address}|${caller}`, 10, 900)) &&
        (await allow("verify-address", address, 50, 3600))));
  if (!withinLimits) return fail(429, "We can’t check another code yet. Wait a few minutes, then try again.");

  try {
    const response = await authApi("/verify", { method: "POST", body: JSON.stringify(proof) }, visitorAddress(request));
    if (!response.ok) {
      if (response.status >= 500) return fail(503, "We could not check that just now. Try again in a minute.");
      return fail(
        400,
        link
          ? "That link has been used or has expired. Ask for a new one."
          : "That code did not work. Check it, or ask for a new one.",
      );
    }
    const tokens = (await response.json()) as Tokens;
    if (!tokens.user) return fail(503, "We could not check that just now. Try again in a minute.");
    const who = await admit(request, tokens.user);
    if (who === "refused") {
      return fail(
        403,
        readCookie(request, AGE_BLOCK_COOKIE)
          ? "You can’t make an account here. Everything on the site works without one."
          : "To make an account, first answer the question about when you were born.",
      );
    }
    return json({ ok: true, isNew: who === "new", next: safeNext(next) }, 200, [
      ...sessionCookies(tokens, keep === true),
      ageCookie("", 0),
    ]);
  } catch (error) {
    console.error("sign-in check failed:", error instanceof Error ? error.message : "unknown error");
    return fail(503, "We could not check that just now. Try again in a minute.");
  }
}
