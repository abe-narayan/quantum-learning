import { contactEmail, ISSUES_URL } from "@/lib/legal/facts";

/** RFC 9116. Built with the site, and only served once the owner has set a
 *  contact address: a public issue is no place to report a security hole. */
export const dynamic = "force-static";

export function GET(): Response {
  const email = contactEmail();
  if (!email) return new Response("Not found\n", { status: 404 });
  // The file must say when to stop trusting it; a rebuild renews it.
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
  const body = [`Contact: mailto:${email}`, `Contact: ${ISSUES_URL}`, `Expires: ${expires}`, "Preferred-Languages: en"];
  return new Response(`${body.join("\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
