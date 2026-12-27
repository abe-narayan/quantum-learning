/**
 * What a bug report is, shared by the form and `/api/report`. No imports: it
 * reaches the browser.
 */

export const KINDS = {
  physics: "Something is wrong in the physics",
  typo: "A typo",
  broken: "Something is broken",
  access: "I could not use something",
  idea: "An idea",
  /** Offered only after "Was this clear?" got "Not really". */
  unclear: "Something was not clear",
} as const;

export type Kind = keyof typeof KINDS;

export const MESSAGE_MIN = 3;
export const MESSAGE_MAX = 4000;
/** The least time a person takes to write one. */
export const MIN_FILL_MS = 3000;
/** Hidden field that people leave empty. */
export const HONEYPOT = "leave_empty";

export const REPOSITORY = "https://github.com/abe-narayan/quantum-learning";
/** GitHub refuses much longer addresses. */
const ISSUE_URL_MAX = 7000;

export type Report = { kind: Kind; message: string; page: string; section: string };
/** A report as typed, before a kind is chosen. */
export type Draft = Omit<Report, "kind"> & { kind: Kind | "" };

export type Problems = { kind?: string; message?: string };

const isKind = (value: unknown): value is Kind => typeof value === "string" && Object.hasOwn(KINDS, value);

/** Drops control characters; newlines and tabs stay. */
export function stripControls(text: string): string {
  return text.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, "");
}

function oneLine(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return stripControls(value).replace(/\s+/g, " ").trim().slice(0, max);
}

/**
 * A page path without its query or fragment, which can carry a sign-in token.
 * Anything that is not an address is kept as the reader's own words.
 */
export function cleanPage(value: unknown): string {
  let page = oneLine(value, 2000);
  if (/^https?:\/\//i.test(page)) {
    try {
      page = new URL(page).pathname;
    } catch {
      return "";
    }
  }
  if (page.startsWith("/")) page = page.split(/[?#]/)[0];
  return page.slice(0, 300);
}

export function problemsWith(draft: Draft): Problems {
  const problems: Problems = {};
  if (!draft.kind) problems.kind = "Choose what kind of report this is.";
  const length = draft.message.trim().length;
  if (length < MESSAGE_MIN) problems.message = "Write what you saw.";
  else if (length > MESSAGE_MAX) problems.message = `Make it shorter than ${MESSAGE_MAX} characters.`;
  return problems;
}

/** Reads an untrusted body. Unknown fields are dropped. */
export function parseReport(input: unknown): { ok: true; report: Report } | { ok: false; problems: Problems } {
  const body = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const draft: Draft = {
    kind: isKind(body.kind) ? body.kind : "",
    message: typeof body.message === "string" ? stripControls(body.message).trim() : "",
    page: cleanPage(body.page),
    section: oneLine(body.section, 200),
  };
  const problems = problemsWith(draft);
  if (!draft.kind || problems.message) return { ok: false, problems };
  return { ok: true, report: { ...draft, kind: draft.kind } };
}

export function plainText(draft: Draft): string {
  return [
    draft.kind ? `Kind: ${KINDS[draft.kind]}` : null,
    draft.page ? `Page: ${draft.page}` : null,
    draft.section ? `Part: ${draft.section}` : null,
    "",
    draft.message.trim(),
  ]
    .filter((line) => line !== null)
    .join("\n")
    .trim();
}

/** A new GitHub issue with the report filled in, cut to fit in an address. */
export function githubIssueUrl(draft: Draft): string {
  const title = draft.kind ? `Report: ${KINDS[draft.kind]}` : "Report";
  const url = (body: string) => `${REPOSITORY}/issues/new?${new URLSearchParams({ title, body })}`;
  let full = url(plainText(draft));
  let message = draft.message;
  while (full.length > ISSUE_URL_MAX && message.length > 0) {
    message = message.slice(0, Math.floor(message.length * 0.8));
    full = url(`${plainText({ ...draft, message })} (cut short)`);
  }
  return full;
}

/** The browser's short name, the only thing kept from the user agent. */
export function browserName(userAgent: string): string {
  const match = [
    ["Edge", /Edg/],
    ["Opera", /OPR|Opera/],
    ["Samsung Internet", /SamsungBrowser/],
    ["Firefox", /Firefox|FxiOS/],
    ["Chrome", /Chrome|CriOS/],
    ["Safari", /Safari/],
  ].find(([, pattern]) => (pattern as RegExp).test(userAgent));
  const name = (match?.[0] as string | undefined) ?? "Other";
  return /Mobi|Android|iPhone|iPad/.test(userAgent) ? `${name}, phone or tablet` : name;
}
