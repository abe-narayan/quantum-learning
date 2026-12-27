"use client";

import { useEffect, useRef, useState } from "react";
import { PracticeProblem } from "./PracticeProblem";

/** The answer panel under a question the server has already set. The answer and
 *  solution are fetched only once the reader is close to it. */
export function InlineAnswer({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    // The height of the panel is reserved before it is fetched.
    <div ref={ref} className="min-h-112 print:hidden">
      {near ? <PracticeProblem slug={slug} /> : null}
    </div>
  );
}
