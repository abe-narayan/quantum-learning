"use client";

import { ErrorPage, type ErrorBoundaryProps } from "@/components/ui/ErrorPage";

// Catches render errors below the root layout wherever a segment has no
// error.tsx of its own.
export default function Error(props: ErrorBoundaryProps) {
  return (
    <ErrorPage
      {...props}
      title="Something went wrong"
      message="This page ran into an error. Try again, or go back to the home page."
      backHref="/"
      backLabel="Back to home"
    />
  );
}
