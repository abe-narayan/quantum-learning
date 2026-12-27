/**
 * Gives lessons their own route on the dev server.
 *
 *   node scripts/audit/dev-lesson.mjs quantum-computing/qubits-and-quantum-states/what-is-a-qubit
 *   node scripts/audit/dev-lesson.mjs --clear
 *
 * The real lesson route imports all 219 MDX files. Compiling them takes about
 * 5 GB, and one half-edited figure breaks every lesson. So in development each
 * lesson in use gets a small route of its own under src/app/(dev-lessons)/,
 * which git ignores. shot.mjs calls this for every lesson it opens. Production
 * and tests use the real route; run --clear before a build.
 */
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync, utimesSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ROUTES = path.join(ROOT, "src/app/(dev-lessons)/lessons");
const KEEP = 110;

function routes() {
  if (!existsSync(ROUTES)) return [];
  return readdirSync(ROUTES, { recursive: true })
    .map(String)
    .filter((file) => path.basename(file) === "page.tsx")
    .map((file) => path.join(ROUTES, file));
}

const source = (slug) => `// Written by scripts/audit/dev-lesson.mjs. Development only, not in git.
import * as lesson from "@/content/lessons/${slug}.mdx";
import LessonPage, { generateMetadata as lessonMetadata } from "@/app/lessons/[...slug]/page";
import { devLessons } from "@/lib/content/devLessons";

const slug = "${slug}";
const props = { params: Promise.resolve({ slug: slug.split("/") }) };

export const generateMetadata = () => lessonMetadata(props);

export default function Page() {
  devLessons.set(slug, lesson);
  return <LessonPage {...props} />;
}
`;

/** Makes sure these lessons have routes. Returns true if one was added. */
async function addLessons(slugs) {
  let added = false;
  for (const slug of slugs) {
    if (!existsSync(path.join(ROOT, "src/content/lessons", `${slug}.mdx`))) continue;
    const file = path.join(ROUTES, slug, "page.tsx");
    if (existsSync(file)) {
      utimesSync(file, new Date(), new Date()); // The routes unused for longest go first.
      continue;
    }
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, source(slug));
    added = true;
  }
  if (added) {
    const oldest = routes().sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs);
    for (const file of oldest.slice(0, Math.max(0, oldest.length - KEEP))) unlinkSync(file);
  }
  return added;
}

// Under a name React's lint rule does not take for a hook inside this file.
export { addLessons as useLessons };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes("--clear")) for (const file of routes()) unlinkSync(file);
  else await addLessons(args.map((s) => s.replace(/^.*lessons\//, "")));
  console.log(`${routes().length} lesson routes in development`);
}
