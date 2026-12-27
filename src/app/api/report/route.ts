// Takes a bug report from anyone, signed in or not. It stores what they wrote,
// the page and a short browser name, and nothing that says who they are.
import { randomUUID } from "node:crypto";
import { accountsEnabled, emailEnabled, env, siteOrigin } from "@/lib/accounts/config";
import { fail, json } from "@/lib/accounts/http";
import { readJson, rejectCrossSite } from "@/lib/accounts/origin";
import { allow, callerKey } from "@/lib/accounts/rateLimit";
import { adminDb } from "@/lib/accounts/supabase";
import { sendEmail } from "@/lib/email/send";
import { escapeHtml } from "@/lib/email/templates";
import {
  HONEYPOT,
  KINDS,
  MIN_FILL_MS,
  REPOSITORY,
  browserName,
  githubIssueUrl,
  parseReport,
  plainText,
  type Draft,
  type Report,
} from "@/components/report/report";

const MAX_BYTES = 24_000;
const KEEP_MS = 365 * 24 * 60 * 60 * 1000;
const FORM = "application/x-www-form-urlencoded";

export async function POST(request: Request): Promise<Response> {
  // The form on /report posts without JavaScript. It gets the same origin check
  // as the rest, and a page in answer.
  const isForm = request.headers.get("content-type")?.startsWith(FORM) ?? false;
  let body: unknown;
  if (isForm) {
    const headers = new Headers(request.headers);
    headers.set("content-type", "application/json");
    const blocked = rejectCrossSite(new Request(request.url, { method: "POST", headers }));
    if (blocked) return blocked;
    const text = await request.text();
    if (text.length > MAX_BYTES * 2) return fail(413, "That is too much to send at once.");
    body = Object.fromEntries(new URLSearchParams(text));
  } else {
    const blocked = rejectCrossSite(request);
    if (blocked) return blocked;
    body = await readJson(request, MAX_BYTES);
    if (body instanceof Response) return body;
  }

  const fields = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  // A program filled the hidden field. It is told all went well.
  if (fields[HONEYPOT]) return isForm ? thanks() : json({ ok: true });

  const parsed = parseReport(fields);
  const failed = (status: number, message: string) =>
    isForm ? notSent(status, message, fields) : fail(status, message);
  if (!parsed.ok) return failed(400, Object.values(parsed.problems).join(" "));
  if (!isForm && !(Number(fields.elapsed) >= MIN_FILL_MS)) return failed(400, "Wait a few seconds and send it again.");
  if (!accountsEnabled()) return failed(503, "This site can't receive reports at the moment.");

  if (
    !(await allow("report", callerKey(request), 5, 3600)) ||
    !(await allow("report-all", "all", 200, 86_400))
  ) {
    return failed(429, "The report could not be taken right now. Try again later.");
  }

  const report = parsed.report;
  const id = randomUUID();
  const browser = browserName(request.headers.get("user-agent") ?? "");
  try {
    await adminDb().upsert("reports", { id, ...report, section: report.section || null, browser }, "id");
  } catch (error) {
    console.error("report not stored:", error instanceof Error ? error.message : "unknown error");
    return failed(503, "Something went wrong on our side. Try again in a minute.");
  }

  await Promise.all([forward(id, report, browser), dropOld()]);
  return isForm ? thanks() : json({ ok: true });
}

/** Emails a stored report to the owner. A failure here loses nothing. */
async function forward(id: string, report: Report, browser: string): Promise<void> {
  const to = env.reportsToEmail();
  if (!to || !emailEnabled()) return;
  try {
    // Kept well under the daily quota, which sign-in codes share.
    if (!(await allow("report-mail", "all", 10, 86_400))) return;
    const address = report.page.startsWith("/") ? siteOrigin() + report.page : report.page;
    const text = `${plainText({ ...report, page: address })}\n\nBrowser: ${browser}`;
    await sendEmail({
      to,
      kind: "report",
      subject: `A report from the site: ${KINDS[report.kind]}`,
      text,
      html: `<pre style="white-space:pre-wrap;font:16px/1.5 Arial,sans-serif">${escapeHtml(text)}</pre>`,
      idempotencyKey: `report/${id}`,
    });
  } catch (error) {
    console.error("report not emailed:", error instanceof Error ? error.message : "unknown error");
  }
}

/** Reports are kept for twelve months, as the privacy page says. */
async function dropOld(): Promise<void> {
  try {
    await adminDb().remove("reports", { created_at: `lt.${new Date(Date.now() - KEEP_MS).toISOString()}` });
  } catch (error) {
    console.error("old reports not removed:", error instanceof Error ? error.message : "unknown error");
  }
}

/** A whole page, for a reader without JavaScript. System colors follow their theme. */
function page(heading: string, html: string, status = 200): Response {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${heading} · StudyQuantum</title><style>:root{color-scheme:light dark}body{font:18px/1.5 system-ui,sans-serif;max-width:40rem;margin:0 auto;padding:2rem 1.25rem}textarea{width:100%;box-sizing:border-box;font:inherit}a{display:inline-block;padding:10px 0}</style></head><body><main><h1>${heading}</h1>${html}<p><a href="/">Back to StudyQuantum</a></p></main></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

const thanks = () => page("Thank you", "<p>Your report was sent.</p>");

/** Gives the reader their words back. */
function notSent(status: number, message: string, fields: Record<string, unknown>): Response {
  const text = (name: string) => (typeof fields[name] === "string" ? fields[name] : "");
  const kind = text("kind");
  const draft: Draft = {
    kind: Object.hasOwn(KINDS, kind) ? (kind as Draft["kind"]) : "",
    message: text("message"),
    page: text("page"),
    section: text("section"),
  };
  return page(
    "Your report was not sent",
    `<p>${escapeHtml(message)}</p><p><label for="words">Your words are still here.</label></p><textarea id="words" rows="10">${escapeHtml(draft.message)}</textarea><p><a href="${escapeHtml(githubIssueUrl(draft))}" rel="noopener noreferrer">Open a GitHub issue</a> (public, and it needs a free account at <span translate="no">${new URL(REPOSITORY).host}</span>)</p>`,
    status,
  );
}

export const maxDuration = 30;
