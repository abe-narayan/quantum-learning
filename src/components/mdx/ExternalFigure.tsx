"use client";

import { useEffect, useRef, useState } from "react";
import { PhotoCredit, type PhotoCreditProps } from "@/components/mdx/PhotoCredit";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { cn } from "@/lib/utils";

type ExternalFigureProps = PhotoCreditProps & {
  src: string;
  alt: string;
  /** Pixel size of the file at `src`, so the browser knows its shape before
   *  it arrives. */
  width?: number;
  height?: number;
  caption?: string;
  className?: string;
  /** Tailwind aspect class that reserves the space for a picture whose pixel
   *  size is unknown. */
  aspect?: string;
  /** For a picture with labels too small to read on a phone: link the file,
   *  where it can be zoomed. */
  fullSizeLink?: boolean;
  /** For a monochrome line drawing on white: inverted in the dark theme. Never
   *  for a photograph or a drawing in color. */
  lineArt?: boolean;
};

/**
 * A photograph or illustration from somewhere else, with its caption and credit.
 *
 * ```mdx
 * <ExternalFigure
 *   src="/images/photos/stern-gerlach.webp"
 *   width={960}
 *   height={640}
 *   alt="Schematic of the Stern–Gerlach apparatus"
 *   caption="Silver atoms split into two beams."
 *   title="SternGerlach2"
 *   credit="Peng"
 *   creditUrl="https://commons.wikimedia.org/wiki/File:..."
 *   license="CC BY-SA 3.0"
 *   licenseUrl="https://creativecommons.org/licenses/by-sa/3.0/"
 *   changes="resized"
 * />
 * ```
 *
 * The picture is a file of ours under public/images/photos: the site loads
 * nothing from other hosts, which next.config.ts's `img-src` enforces. Record
 * where it came from in src/lib/legal/photoSources.json
 * (`lessonImages.test.ts` checks both).
 */
export function ExternalFigure({
  src,
  alt,
  width,
  height,
  caption,
  title,
  credit,
  creditUrl,
  license,
  licenseUrl,
  changes,
  className,
  aspect,
  fullSizeLink,
  lineArt,
}: ExternalFigureProps) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // An image that fails before React has hydrated never reaches `onError`, so
  // look once for a finished load with nothing in it. A lazy image that has not
  // started yet is not `complete`.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  const sized = Boolean(width && height);
  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={sized ? undefined : "h-full w-full object-contain"}
    />
  );

  return (
    <figure className={cn("photo not-prose", lineArt && "photo-line-art", className)}>
      {failed ? (
        <div role="img" aria-label={alt} className="photo-missing">
          Image unavailable. {alt}
        </div>
      ) : sized ? (
        image
      ) : (
        <div className={aspect ?? "aspect-video"}>{image}</div>
      )}
      <figcaption>
        {fullSizeLink ? (
          <p className="sm:hidden">
            <a href={src}>Open the picture at full size</a>
          </p>
        ) : null}
        {caption ? <p>{curlQuotes(caption)}</p> : null}
        <PhotoCredit {...{ title, credit, creditUrl, license, licenseUrl, changes }} />
      </figcaption>
    </figure>
  );
}
