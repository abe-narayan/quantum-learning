"use client";

import { usePathname } from "next/navigation";
import { ErrorPage, type ErrorBoundaryProps } from "@/components/ui/ErrorPage";

export default function SimulatorsError(props: ErrorBoundaryProps) {
  // This boundary covers the list too, where a link back to the list would do
  // nothing: Next clears an error only when the pathname changes.
  if (usePathname() === "/simulators") {
    return (
      <ErrorPage
        {...props}
        title="The list of simulators did not load"
        message="Try again, or go back to the home page."
        backHref="/"
        backLabel="Back to home"
      />
    );
  }

  return (
    <ErrorPage
      {...props}
      title="This simulator did not load"
      message="Try again, or go back to the list of simulators."
      backHref="/simulators"
      backLabel="Back to all simulators"
    />
  );
}
