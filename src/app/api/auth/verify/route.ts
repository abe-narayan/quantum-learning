import { randomBytes } from "node:crypto";
import { AGE_BLOCK_COOKIE } from "@/lib/accounts/age";
import { emailAddress } from "@/lib/accounts/emailAddress";
import { enabledProviders } from "@/lib/accounts/config";
import { fail, json, readCookie } from "@/lib/accounts/http";
import { readJson, rejectCrossSite, safeNext } from "@/lib/accounts/origin";
import { normalPassword, passwordProblem } from "@/lib/accounts/password";
import { allow, callerKey, visitorAddress } from "@/lib/accounts/rateLimit";
import { cookieName, sessionCookies, type Tokens } from "@/lib/accounts/session";
import { admit, ageCookie, removeLogin } from "@/lib/accounts/signIn";
import { adminDb, authApi } from "@/lib/accounts/supabase";

/**
 * Stores the password of the reader who was just signed in, as that reader, so
 * that Supabase ends their other sessions and keeps this one.
 */
async function savePassword(accessToken: string, password: string, visitor: string | null): Promise<boolean> {
  const asReader = { Authorization: `Bearer ${accessToken}` };
  const body = JSON.stringify({ password });
  // Twice, because a save whose answer was lost may have been stored: the second
  // time it is then the same password.
  for (const last of [false, true]) {
    try {
      const response = await authApi("/user", { method: "PUT", headers: asReader, body }, visitor);
      if (response.ok) return true;
      const { error_code: code } = (await response.json().catch(() => ({}))) as { error_code?: unknown };
      if (code === "same_password") {
        // Then Supabase stops before it ends the other sessions, which the page promised.
        const ended = await authApi("/logout?scope=others", { method: "POST", headers: asReader }, visitor);
        if (!ended.ok) console.error("other sessions were not ended:", ended.status);
        return true;
      }
      console.error("password was not saved:", response.status);
      return false;
    } catch {
      if (last) console.error("password was not saved: the service could not be reached");
    }
  }
  return false;
}

/**
 * Checks an emailed code, or the token in an emailed link, and signs the reader
 * in. With a password beside the code, it becomes the account's password: that
 * is how one is first chosen, changed, and replaced when forgotten.
 */
export async function POST(request: Request): Promise<Response> {
  if (!enabledProviders().includes("email")) return fail(404, "Signing in by email is not available.");
  const rejected = rejectCrossSite(request);
  if (rejected) return rejected;
  const body = await readJson(request, 2048);
  if (body instanceof Response) return body;
  const { email, code, token_hash, password, keep, next } = (body ?? {}) as Record<string, unknown>;

  const address = emailAddress(email);
  const digits = typeof code === "string" ? code.replace(/\s/g, "") : "";
  const link = typeof token_hash === "string" && /^[\w-]{16,200}$/.test(token_hash) ? token_hash : null;
  let proof: object;
  if (link) proof = { type: "email", token_hash: link };
  else if (token_hash !== undefined) return fail(400, "That link is not complete. Ask for a new one.");
  else if (!address) return fail(400, "Enter your email address again, then the code.");
  else if (!/^\d{6,10}$/.test(digits)) return fail(400, "Enter the code from the email. It is all numbers.");
  else proof = { type: "email", email: address, token: digits };
  if (password !== undefined) {
    // Before the code is used up.
    const wrong = typeof password === "string" && address && !link ? passwordProblem(password, address) : "Enter a password.";
    if (wrong) return fail(400, wrong);
  }

  const caller = callerKey(request);
  const withinLimits =
    (await allow("verify-caller", caller, 30, 600)) &&
    (!address ||
      // Per caller as well, so that a stranger's wrong guesses do not easily lock
      // the reader out. The wider ceiling still stops guessing from many places.
      ((await allow("verify-pair", `${address}|${caller}`, 10, 900)) &&
        (await allow("verify-address", address, 50, 3600))));
  if (!withinLimits) return fail(429, "We can’t check another code yet. Wait a few minutes, then try again.");

  const visitor = visitorAddress(request);
  let used = false;
  // 500 tells the page that the code is spent (CodeStep.tsx).
  const down = () =>
    fail(
      used ? 500 : 503,
      used
        ? `Something went wrong after we checked your ${link ? "link" : "code"}, and it can’t be used again. Ask for a new one in a minute.`
        : "We could not check that just now. Try again in a minute.",
    );
  try {
    const response = await authApi("/verify", { method: "POST", body: JSON.stringify(proof) }, visitor);
    if (!response.ok) {
      if (response.status >= 500 || response.status === 429) {
        console.error("code was not checked:", response.status);
        return down();
      }
      return fail(
        400,
        link
          ? "That link has been used or has expired. Ask for a new one."
          : "That code did not work. Check it, or ask for a new one.",
      );
    }
    used = true;
    const tokens = (await response.json()) as Tokens;
    if (!tokens.user) return down();
    const who = await admit(request, tokens.user);
    if (who === "refused") {
      return fail(
        403,
        readCookie(request, AGE_BLOCK_COOKIE)
          ? "You can’t make an account here. Everything on the site works without one."
          : "To make an account, first answer the question about when you were born.",
      );
    }
    const chosen = typeof password === "string" ? normalPassword(password) : null;
    // A new account nobody chose a password for gets one nobody knows, in case
    // something other than this site made the login first, with its own.
    const store = chosen ?? (who === "new" ? randomBytes(32).toString("base64url") : null);
    const saved = store === null || (await savePassword(tokens.access_token, store, visitor));
    if (!saved && chosen === null) {
      // The profile first: it is not in the service that just failed, and without
      // one the next code starts again as a new account.
      await adminDb().remove("profiles", { id: `eq.${tokens.user.id}` });
      await removeLogin(tokens.user.id).catch(() => console.error("could not delete a login that did not become an account"));
      return fail(500, "We could not make your account just now. Ask for a new code in a minute.");
    }
    // A signed-in reader who changes the password is not asked again, and keeps
    // the choice this browser's sign-in was made with.
    const kept = keep === undefined ? (readCookie(request, cookieName("sq_rt"))?.startsWith("1.") ?? false) : keep === true;
    return json({ ok: true, isNew: who === "new", next: safeNext(next), ...(saved ? {} : { passwordSaved: false }) }, 200, [
      ...sessionCookies(tokens, kept),
      ageCookie("", 0),
    ]);
  } catch (error) {
    console.error("sign-in check failed:", error instanceof Error ? error.message : "unknown error");
    return down();
  }
}
