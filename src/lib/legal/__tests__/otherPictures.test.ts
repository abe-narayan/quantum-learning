import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { OTHER_PICTURES } from "../otherPictures";

/** A borrowed picture outside the lesson figures has no credit on /credits
 *  unless it is listed by hand, so the pages and components are searched. */

const ROOT = process.cwd();

function sources(dir: string): string[] {
  return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : sources(relative);
    return /\.tsx?$/.test(entry.name) ? [readFileSync(path.join(ROOT, relative), "utf8")] : [];
  });
}

const CODE = [...sources("src/app"), ...sources("src/components")].join("\n");
const listed = OTHER_PICTURES.map((picture) => picture.creditUrl);

describe("pictures outside the lessons", () => {
  it("lists every Commons file a page or component credits", () => {
    // A real file name ends in its extension; doc comments write "File:...".
    const used = CODE.match(/https:\/\/commons\.wikimedia\.org\/wiki\/File:[^"'\s]+\.(?:jpe?g|png|svg|gif|tiff?|webp)/gi) ?? [];
    expect(used.filter((url) => !listed.includes(url))).toEqual([]);
  });

  it("lists every picture we serve that is not a lesson photograph", () => {
    const images = path.join(ROOT, "public/images");
    const served = readdirSync(images)
      .filter((folder) => folder !== "photos")
      .flatMap((folder) => readdirSync(path.join(images, folder)).map((name) => `/images/${folder}/${name}`));
    const unlisted = served.filter((src) => !OTHER_PICTURES.some((p) => p.file && src.startsWith(p.file)));
    expect(unlisted).toEqual([]);
  });

  it("lists nothing the site no longer shows", () => {
    expect(listed.filter((url) => !CODE.includes(url!))).toEqual([]);
    for (const picture of OTHER_PICTURES) {
      const page = picture.usedOn.href.startsWith("/lessons/")
        ? `src/content${picture.usedOn.href}.mdx`
        : `src/app${picture.usedOn.href}/page.tsx`;
      expect(existsSync(path.join(ROOT, page)), `${picture.title}: ${page} is gone`).toBe(true);
    }
  });
});
