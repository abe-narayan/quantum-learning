"use client";

import { useEffect, useRef, useState } from "react";
import { PhotoCredit, type PhotoCreditProps } from "@/components/mdx/PhotoCredit";
import { cn } from "@/lib/utils";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";

export type FigurePin = {
  /** Unique within the figure. */
  id: string;
  /** Position as a percentage of the image's width and height. */
  x: number;
  y: number;
  /** What the pin points at. */
  label: string;
};

/**
 * A photograph or drawing with numbered pins and a key under it. For a picture
 * that needs only one caption, use `ExternalFigure`, whose notes on where the
 * file lives apply here too.
 *
 * ```mdx
 * <AnnotatedFigure
 *   src="/images/photos/dilution-fridge.webp"
 *   alt="Cutaway of a dilution refrigerator"
 *   aspect="aspect-[4/3]"
 *   pins={[{ id: "mc", x: 55, y: 78, label: "Mixing chamber, where the qubits sit." }]}
 *   credit="..."
 * />
 * ```
 */
export function AnnotatedFigure({
  src,
  alt,
  caption,
  pins,
  aspect,
  title,
  credit,
  creditUrl,
  license,
  licenseUrl,
  changes,
}: Partial<PhotoCreditProps> & {
  src: string;
  alt: string;
  caption?: string;
  pins: FigurePin[];
  /** The image's own ratio as a Tailwind class. A wrong ratio stretches the
   *  picture. Without it the pins wait until the image has loaded. */
  aspect?: string;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // A cached image can finish loading before React attaches `onLoad`, and a
  // broken one before it attaches `onError`.
  useEffect(() => {
    const img = imgRef.current;
    if (!img || !img.complete) return;
    if (img.naturalHeight > 0) setLoaded(true);
    else setFailed(true);
  }, []);

  return (
    <figure className="photo not-prose">
      {/* Pins are percentages of this box, so it must be exactly the image. */}
      <div className={cn("relative max-w-measure", aspect ?? (loaded && !failed ? undefined : "aspect-video"))}>
        {failed ? (
          <div role="img" aria-label={alt} className="photo-missing">
            Image unavailable. {alt}
          </div>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className={cn("max-h-none w-full", aspect && "h-full object-fill")}
            />
            {aspect || loaded
              ? pins.map((pin, index) => (
                  <span key={pin.id} className="photo-pin" style={{ left: `${pin.x}%`, top: `${pin.y}%` }}>
                    <span aria-hidden="true">{index + 1}</span>
                    <span className="sr-only">{`Note ${index + 1}: ${curlQuotes(pin.label)}`}</span>
                  </span>
                ))
              : null}
          </>
        )}
      </div>
      <figcaption>
        {caption ? <p>{caption}</p> : null}
        {pins.length > 0 ? (
          <ol className="photo-key">
            {pins.map((pin) => (
              <li key={pin.id}>{curlQuotes(pin.label)}</li>
            ))}
          </ol>
        ) : null}
        {credit && license ? <PhotoCredit {...{ title, credit, creditUrl, license, licenseUrl, changes }} /> : null}
      </figcaption>
    </figure>
  );
}
