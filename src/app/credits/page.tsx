import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/lib/legal/LegalPage";
import { OTHER_PICTURES } from "@/lib/legal/otherPictures";
import { photosByTrack, type Photo } from "@/lib/legal/photos";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Picture credits",
  description: "Who made each photograph and borrowed drawing on StudyQuantum, where it came from and under what license.",
  path: "/credits",
});

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  if (href.startsWith("/")) return <a href={href}>{children}</a>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

type Credit = Omit<Photo, "src" | "lessons">;

function Row({ photo, places }: { photo: Credit; places: { href: string; label: string }[] }) {
  return (
    <li className="py-3.5">
      <p className="font-semibold">
        {/* A title that is a whole sentence makes a link name nobody can listen through. */}
        {photo.title.length > 100 ? (
          <>
            {photo.title}. <Out href={photo.creditUrl}>Source page</Out>
          </>
        ) : (
          <Out href={photo.creditUrl}>{photo.title}</Out>
        )}
      </p>
      <p className="mt-1">
        {photo.credit}.{" "}
        {photo.licenseUrl ? <Out href={photo.licenseUrl}>{photo.license}</Out> : photo.license}
        {photo.changes ? `, ${photo.changes}` : null}.
      </p>
      <p className="small mt-1">
        Used in{" "}
        {places.map((place, index) => (
          <span key={place.href}>
            {index > 0 ? "; " : null}
            <Link href={place.href} prefetch={false}>
              {place.label}
            </Link>
          </span>
        ))}
      </p>
    </li>
  );
}

/** A list of credits, one ruled row each. */
function Credits({ children }: { children: React.ReactNode }) {
  return <ul className="rows not-prose mt-5 max-w-measure font-sans [&_a]:underline">{children}</ul>;
}

export default function CreditsPage() {
  const sections: LegalSection[] = photosByTrack().map((track) => ({
    id: track.slug,
    heading: track.title,
    body: (
      <Credits>
        {track.photos.map((photo) => (
          <Row
            key={photo.src}
            photo={photo}
            places={photo.lessons.map((lesson) => ({ href: `/lessons/${lesson.slug}`, label: lesson.title }))}
          />
        ))}
      </Credits>
    ),
  }));
  sections.push({
    id: "other",
    heading: "Other pictures and drawings",
    body: (
      <Credits>
        {OTHER_PICTURES.map((picture) => (
          <Row key={picture.creditUrl} photo={picture} places={[picture.usedOn]} />
        ))}
      </Credits>
    ),
  });

  return (
    <LegalPage
      title="Picture credits"
      lede="Every photograph and borrowed drawing on the site, who made it and its license. The photograph files are stored as WebP copies; a drawing with a see-through background was given a white one."
      sections={sections}
    />
  );
}
