// Browser-safe: the server checks `next` with this, and so does every place in
// the browser that goes to it.

/**
 * A path on this site to go to after signing in. Anything that a browser could
 * read as another host becomes "/account".
 */
export function safeNext(path: unknown): string {
  if (typeof path !== "string" || path.length > 512) return "/account";
  // Browsers treat a backslash as a slash and drop tabs and line breaks.
  if (!path.startsWith("/") || path.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(path)) return "/account";
  return path;
}
