// Server only. The one-use cookie that ties a provider sign-in to the browser
// that started it.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { serializeCookie } from "./http";
import { safeNext } from "./origin";
import { cookieName, secureCookies } from "./session";

export type Flow = { verifier: string; state: string; next: string; keep: boolean };

export function newFlow(next: string, keep: boolean): Flow {
  return {
    verifier: randomBytes(32).toString("base64url"),
    state: randomBytes(16).toString("base64url"),
    next,
    keep,
  };
}

export const challengeOf = (verifier: string) => createHash("sha256").update(verifier).digest("base64url");

export const flowCookieName = () => cookieName("sq_pkce");

/** `null` deletes the cookie. */
export function flowCookie(flow: Flow | null): string {
  const value = flow ? Buffer.from(JSON.stringify(flow)).toString("base64url") : "";
  return serializeCookie(flowCookieName(), value, { secure: secureCookies(), maxAge: flow ? 600 : 0 });
}

export function parseFlow(value: string | null): Flow | null {
  if (!value) return null;
  try {
    const flow = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as Partial<Flow>;
    if (typeof flow.verifier !== "string" || typeof flow.state !== "string") return null;
    return { verifier: flow.verifier, state: flow.state, next: safeNext(flow.next), keep: flow.keep === true };
  } catch {
    return null;
  }
}

/** Constant time, whatever the lengths. */
export function sameState(a: string, b: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}
