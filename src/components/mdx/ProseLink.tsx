import type { ComponentPropsWithoutRef } from "react";
import { IntentLink } from "@/components/ui/IntentLink";

/**
 * A markdown link. One to another page of the site changes page without a
 * reload. A `#` link, a download and a file (`/feed.xml`, a picture) stay
 * plain, and a link to another site opens in a new tab, as a lesson's source
 * links do.
 */
export function ProseLink({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) {
  if (/^(https?:)?\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  // A dot in the path means a file in public/ or a feed, not a page.
  const page = href.startsWith("/") && !/^[^?#]*\./.test(href);
  if (page && props.download === undefined) {
    return (
      <IntentLink href={href} {...props}>
        {children}
      </IntentLink>
    );
  }

  return (
    <a href={href || undefined} {...props}>
      {children}
    </a>
  );
}
