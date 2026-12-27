// The age question. Safe to import in the browser: the month and year are
// checked on the reader's own device and are never sent. Only "13 or over" (with
// an under-16 flag) reaches the server, which keeps it in a signed cookie so that
// a provider sign-up cannot skip the question.

/** Set by the page, not the server, when the answer is under 13. It stops a second try. */
export const AGE_BLOCK_COOKIE = "sq_age_no";

/** In the page only: whether this browser has given that answer. */
export function blockedByAge(cookies: string = document.cookie): boolean {
  return cookies.split(";").some((part) => part.trim() === `${AGE_BLOCK_COOKIE}=1`);
}

export type AgeGroup = "under13" | "under16" | "adult";

/** `month` is 1 to 12. In the birth month itself the birthday is taken as not yet reached. */
export function ageGroup(month: number, year: number, now: Date = new Date()): AgeGroup {
  const age = now.getFullYear() - year - (now.getMonth() + 1 <= month ? 1 : 0);
  return age < 13 ? "under13" : age < 16 ? "under16" : "adult";
}

export const AGE_COOKIE_SECONDS = 60 * 60;

async function hmac(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`sq-age-v1.${message}`));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares every character, so the time taken says nothing about where two strings differ. */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

export async function signAge(under16: boolean, secret: string, now: number = Date.now()): Promise<string> {
  const body = `${under16 ? 1 : 0}.${Math.floor(now / 1000) + AGE_COOKIE_SECONDS}`;
  return `${body}.${await hmac(secret, body)}`;
}

/** Null when the value is missing, altered, expired or signed with another secret. */
export async function readAge(
  value: string | null,
  secret: string,
  now: number = Date.now(),
): Promise<{ under16: boolean } | null> {
  const match = value?.match(/^([01])\.(\d{1,12})\.([0-9a-f]{64})$/);
  if (!match || !secret) return null;
  const [, flag, expires, signature] = match;
  if (!same(signature, await hmac(secret, `${flag}.${expires}`))) return null;
  return Number(expires) * 1000 > now ? { under16: flag === "1" } : null;
}
