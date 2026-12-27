import { ImageResponse } from "next/og";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { OG_SIZE, ShareCard, ogFonts } from "@/lib/og/card";
import { lessonCardContent } from "@/lib/og/lessonCard";

// One share card per lesson, as a route handler because `opengraph-image` is
// not allowed inside a catch-all segment and the lesson route is `[...slug]`.
// Prerendered at build time: `force-static` (dynamic is a route segment config
// for route handlers, caching-without-cache-components.md) plus
// `generateStaticParams` (route.md, "Static Generation with
// generateStaticParams"), and `dynamicParams = false` so any other slug 404s
// instead of rendering on demand. Metadata comes from the generated registry,
// never from the compiled MDX (docs/DEPLOYMENT.md).
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LESSON_METAS.map((lesson) => ({ slug: lesson.slug.split("/") }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const meta = LESSON_METAS.find((lesson) => lesson.slug === slug.join("/"));
  if (!meta) return new Response("Not found", { status: 404 });
  const { kicker, title, detail } = lessonCardContent(meta);
  return new ImageResponse(<ShareCard kicker={kicker} title={title} detail={detail} spectrum={false} />, {
    ...OG_SIZE,
    fonts: await ogFonts(),
  });
}
