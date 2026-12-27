import { describe, expect, it } from "vitest";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { OG_SIZE } from "@/lib/og/card";
import { BASE_URL } from "@/lib/structuredData";
import * as route from "@/app/og/lessons/[...slug]/route";
import { generateMetadata } from "@/app/lessons/[...slug]/page";
import { lessonCardAlt, lessonCardPath } from "../lessonCard";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

describe("the lesson share card route", () => {
  it("is statically generated, with exactly one entry per registry lesson", () => {
    expect(route.dynamic).toBe("force-static");
    expect(route.dynamicParams).toBe(false);
    const params = route.generateStaticParams();
    expect(params).toHaveLength(LESSON_METAS.length);
    expect(params.map((p) => p.slug.join("/")).sort()).toEqual(LESSON_METAS.map((l) => l.slug).sort());
  });

  it("renders a 1200x630 PNG for a lesson", async () => {
    const lesson = LESSON_METAS[0];
    const response = await route.GET(new Request("http://localhost/"), {
      params: Promise.resolve({ slug: lesson.slug.split("/") }),
    });
    expect(response.headers.get("content-type")).toBe("image/png");
    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(Array.from(bytes.slice(0, 8))).toEqual(PNG_SIGNATURE);
    // The IHDR chunk follows the signature: length(4) "IHDR"(4) width(4) height(4), big-endian.
    const view = new DataView(bytes.buffer, bytes.byteOffset);
    expect(view.getUint32(16)).toBe(OG_SIZE.width);
    expect(view.getUint32(20)).toBe(OG_SIZE.height);
  });

  it("answers 404 for a slug that is not a lesson", async () => {
    const response = await route.GET(new Request("http://localhost/"), {
      params: Promise.resolve({ slug: ["not", "a", "lesson"] }),
    });
    expect(response.status).toBe(404);
  });
});

describe("the lesson page metadata", () => {
  it("points openGraph and twitter images at that lesson's card", async () => {
    const lesson = LESSON_METAS[0];
    const metadata = await generateMetadata({ params: Promise.resolve({ slug: lesson.slug.split("/") }) });
    const expected = [
      {
        url: lessonCardPath(lesson.slug),
        width: OG_SIZE.width,
        height: OG_SIZE.height,
        alt: lessonCardAlt(lesson.title),
      },
    ];
    expect(metadata.openGraph?.images).toEqual(expected);
    expect(metadata.twitter?.images).toEqual(expected);
    expect(lessonCardPath(lesson.slug)).toBe(`/og/lessons/${lesson.slug}`);
    expect(`${BASE_URL}${lessonCardPath(lesson.slug)}`).toMatch(/^https:\/\/.+\/og\/lessons\//);
  });
});
