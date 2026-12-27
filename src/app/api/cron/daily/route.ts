import { createHash, timingSafeEqual } from "node:crypto";
import { accountsEnabled, env } from "@/lib/accounts/config";
import { fail, json } from "@/lib/accounts/http";
import { runDaily } from "@/lib/email/daily";

export const maxDuration = 300;

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Vercel Cron calls this once a day with `Authorization: Bearer $CRON_SECRET`. */
export async function GET(request: Request): Promise<Response> {
  const secret = env.cronSecret();
  if (!secret || !accountsEnabled()) return fail(404, "Not found.");
  // Hashed so that both sides have one length, which the comparison needs.
  if (!timingSafeEqual(digest(request.headers.get("authorization") ?? ""), digest(`Bearer ${secret}`))) {
    return fail(401, "Not allowed.");
  }
  try {
    return json(await runDaily());
  } catch (error) {
    console.error("daily job failed:", error instanceof Error ? error.message : "unknown error");
    return fail(500, "The daily job failed.");
  }
}
