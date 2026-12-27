// Checks on what a browser sends us.
import { siteOrigin } from "./config";
import { fail } from "./http";

export { safeNext } from "./next";

/**
 * Null when the request may go ahead. Every write must say it comes from this
 * site and must be JSON: a form on another site can set neither.
 */
export function rejectCrossSite(request: Request): Response | null {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  const refused = fail(403, "That request did not come from this site. Reload the page and try again.");
  if (!origin || (fetchSite && fetchSite !== "same-origin")) return refused;
  if (origin !== siteOrigin()) {
    // Preview deployments and `next start` are reached under other names. A
    // page on another site cannot make its Origin match the Host it is calling.
    let host: string;
    try {
      host = new URL(origin).host;
    } catch {
      return refused;
    }
    if (host !== request.headers.get("host")) return refused;
  }
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  return type === "application/json" ? null : fail(415, "Send this request as JSON.");
}

/** The parsed body, or the Response to send back. An empty body reads as `{}`. */
export async function readJson(request: Request, maxBytes: number): Promise<unknown | Response> {
  const tooBig = () => fail(413, "That is too much to send at once.");
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) return tooBig();

  const chunks: Uint8Array[] = [];
  let size = 0;
  if (request.body) {
    const reader = request.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return tooBig();
      }
      chunks.push(value);
    }
  }
  const text = await new Blob(chunks as BlobPart[]).text();
  if (!text.trim()) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return fail(400, "That request could not be read.");
  }
}
