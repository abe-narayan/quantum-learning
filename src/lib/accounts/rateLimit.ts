// Server only. Counters live in Postgres (`rate_limit_hit`), keyed by a salted
// hash that changes daily, so no address is ever stored.
import { createHmac } from "node:crypto";
import { env } from "./config";
import { adminDb } from "./supabase";

function hashed(value: string): string {
  const day = new Date().toISOString().slice(0, 10);
  return createHmac("sha256", env.secretKey()).update(`${day}|${value}`).digest("base64url");
}

const reported = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";

/** The caller's address as the host reports it, to hand on to Supabase. */
export function visitorAddress(request: Request): string | null {
  const ip = reported(request);
  return /^[0-9a-f.:]{2,45}$/i.test(ip) ? ip : null;
}

/** A stand-in for the caller, built from the address the host reports. */
export function callerKey(request: Request): string {
  return hashed(`ip|${reported(request) || "unknown"}`);
}

/**
 * Counts one use and says whether it is within `limit` per window. If the
 * counter cannot be reached the answer is no: the things limited here send mail
 * or store text, and the reader loses nothing by trying later.
 */
export async function allow(bucket: string, key: string, limit: number, windowSeconds: number): Promise<boolean> {
  try {
    const answer = await adminDb().rpc<boolean>("rate_limit_hit", {
      p_key: `${bucket}:${hashed(key)}`,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    return answer === true;
  } catch (error) {
    console.error("rate limit check failed:", error instanceof Error ? error.message : "unknown error");
    return false;
  }
}
