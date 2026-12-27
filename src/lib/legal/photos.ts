/**
 * Every photograph in the lessons, read from the lesson sources when /credits is
 * built, so the list cannot fall out of step with the figures. Server only.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { getCoursesByPillar, PILLARS } from "@/lib/content/curriculum";

export type Photo = {
  src: string;
  title: string;
  credit: string;
  creditUrl: string;
  license: string;
  licenseUrl?: string;
  changes?: string;
  lessons: { slug: string; title: string }[];
};

export type PhotoTrack = { slug: string; title: string; photos: Photo[] };

const BLOCK = /<(?:ExternalFigure|AnnotatedFigure)\b[\s\S]*?\n[ \t]*\/>/g;
const ATTR = /^[ \t]*([A-Za-z]+)="([^"]*)"[ \t]*\r?$/gm;

/** The `name="value"` attributes of each figure in one lesson's source. */
export function figureAttributes(source: string): Record<string, string>[] {
  return (source.match(BLOCK) ?? []).map((block) =>
    Object.fromEntries([...block.matchAll(ATTR)].map((match) => [match[1], match[2]]))
  );
}

/** One entry per picture, under the track of the first lesson that shows it. */
export function photosByTrack(): PhotoTrack[] {
  const seen = new Map<string, Photo>();
  return PILLARS.map((pillar) => {
    const photos: Photo[] = [];
    for (const course of getCoursesByPillar(pillar.slug)) {
      for (const lesson of course.modules) {
        const slug = `${pillar.slug}/${course.slug}/${lesson.slug}`;
        let source: string;
        try {
          source = readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), "src/content/lessons", `${slug}.mdx`), "utf8");
        } catch {
          continue; // A module in the curriculum that has no lesson yet.
        }
        for (const figure of figureAttributes(source)) {
          let photo = seen.get(figure.src);
          if (!photo) {
            photo = { ...(figure as unknown as Omit<Photo, "lessons">), lessons: [] };
            seen.set(figure.src, photo);
            photos.push(photo);
          }
          if (!photo.lessons.some((l) => l.slug === slug)) photo.lessons.push({ slug, title: lesson.title });
        }
      }
    }
    return { slug: pillar.slug, title: pillar.title, photos };
  }).filter((track) => track.photos.length > 0);
}
