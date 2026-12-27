"use client";

import { usePathname } from "next/navigation";
import { ErrorPage, type ErrorBoundaryProps } from "@/components/ui/ErrorPage";

export default function LessonsError(props: ErrorBoundaryProps) {
  // This boundary covers the list too, where a link back to the list would do
  // nothing: Next clears an error only when the pathname changes.
  if (usePathname() === "/lessons") {
    return (
      <ErrorPage
        {...props}
        title="The list of lessons did not load"
        message="Try again, or go back to the home page."
        backHref="/"
        backLabel="Back to home"
      />
    );
  }

  return (
    <ErrorPage
      {...props}
      title="This lesson did not load"
      message="Try again, or go back to the list of lessons."
      // `/lessons`, the flat list of every lesson, not `/learn`, the courses.
      backHref="/lessons"
      backLabel="Back to all lessons"
    />
  );
}
