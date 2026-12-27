import { CHANGELOG } from "@/lib/changelog";
import { getLessonMeta } from "@/lib/content/lessons";
import { BASE_URL } from "@/lib/structuredData";
import { buildRss } from "./rss";

export const dynamic = "force-static";

export function GET() {
  const xml = buildRss(CHANGELOG, BASE_URL, (slug) => getLessonMeta(slug)?.title ?? slug);
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
