/** The report page, with the failed page already filled in. */
export function reportHref(path: string, errorRef?: string): string {
  return `/report?page=${encodeURIComponent(errorRef ? `${path} (error ${errorRef})` : path)}`;
}
