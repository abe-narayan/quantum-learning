"use client";

import { usePathname } from "next/navigation";
import { ErrorPage, type ErrorBoundaryProps } from "@/components/ui/ErrorPage";

export default function ProblemsError(props: ErrorBoundaryProps) {
  // This boundary covers the list too, where a link back to the list would do
  // nothing: Next clears an error only when the pathname changes.
  if (usePathname() === "/problems") {
    return (
      <ErrorPage
        {...props}
        title="The list of problems did not load"
        message="Try again, or go back to the home page."
        backHref="/"
        backLabel="Back to home"
      />
    );
  }

  return (
    <ErrorPage
      {...props}
      title="This problem did not load"
      message="Try again, or go back to the list of problems."
      backHref="/problems"
      backLabel="Back to all problems"
    />
  );
}
