import type { Change } from "@/lib/changelog";

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Noon UTC, so no reader in the Americas sees the day before. */
function rfc822(isoDay: string): string {
  return new Date(`${isoDay}T12:00:00Z`).toUTCString();
}

/** RSS 2.0 for the changelog. `titleOf` names the lessons a correction touched. */
export function buildRss(changes: readonly Change[], baseUrl: string, titleOf: (slug: string) => string): string {
  const items = changes.map((change) => {
    const link = `${baseUrl}${change.url}`;
    // The description is HTML carried as text, so it is escaped a second time below.
    const lessons = (change.lessons ?? [])
      .map((slug) => `<li><a href="${baseUrl}/lessons/${slug}">${escapeXml(titleOf(slug))}</a></li>`)
      .join("");
    const html = `<p>${escapeXml(change.summary)}</p>${lessons ? `<ul>${lessons}</ul>` : ""}`;
    return [
      "    <item>",
      `      <title>${escapeXml(change.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="false">${escapeXml(`${change.date} ${change.kind} ${change.url}`)}</guid>`,
      `      <category>${change.kind}</category>`,
      `      <pubDate>${rfc822(change.date)}</pubDate>`,
      `      <description>${escapeXml(html)}</description>`,
      "    </item>",
    ].join("\n");
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>StudyQuantum changes</title>",
    `    <link>${baseUrl}/changes</link>`,
    "    <description>New courses, lessons, simulators and corrections.</description>",
    "    <language>en-us</language>",
    `    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />`,
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
