"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportHref } from "./reportHref";

interface ComponentErrorBoundaryProps {
  children: ReactNode;
  /**
   * What failed, in the reader's terms, not the component's. The first line of
   * the fallback: "This simulator did not load."
   */
  what: string;
  /** Optional custom fallback. Receives the caught error and a reset callback. */
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ComponentErrorBoundaryState {
  error: Error | null;
}

/**
 * Scopes a render or lifecycle crash to one lazily-mounted component.
 *
 * Every `Lazy*` wrapper in this codebase splits a heavy client component out
 * of the eager graph, which means its chunk is fetched separately and can fail
 * separately: a dropped connection mid-scroll, a stale hashed filename after a
 * deploy, or a genuine bug in the component's own render. Without a boundary
 * the nearest `error.tsx` catches it, and that is the *page*, so one failed
 * chunk blanks out an entire lesson or the whole `/map` route around it.
 *
 * Error boundaries must be class components; React still has no hook
 * equivalent. This is the generic one. `SimulatorErrorBoundary` wraps it with
 * the simulator sentence and is what the simulator wrappers use.
 */
export class ComponentErrorBoundary extends Component<
  ComponentErrorBoundaryProps,
  ComponentErrorBoundaryState
> {
  state: ComponentErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ComponentErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // No error-reporting service is wired up in this project; console.error is
    // the honest fallback so the failure is not silent.
    console.error(error, info.componentStack);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;

    if (error) {
      if (this.props.fallback) {
        return this.props.fallback(error, this.reset);
      }

      return (
        <div role="alert" className="note not-prose">
          <p>{this.props.what}</p>
          <p>The rest of the page still works.</p>
          {/* A full reload, not `reset`: React keeps a failed lazy import for
              good, so rendering it again only throws the same error. The
              wrapper keeps a direct child of `.note` out of the text face. */}
          <div className="flex flex-wrap gap-x-6">
            <button type="button" className="btn-text" onClick={() => window.location.reload()}>
              Reload the page
            </button>
            <a href={reportHref(window.location.pathname)} className="btn-text">
              Report this error
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
