/* Class strings the overlay and /search share. Not in a client module: the
   page that reads them is rendered on the server. */

/** The column the field and results sit on: the lesson page's figure column. */
export const COLUMN_PAD = "lg:pl-[calc(var(--rail)+var(--rail-gap))]";

export const FIELD =
  "h-13 w-full min-w-0 max-w-[60.75rem] bg-panel px-3.5 text-t3 font-medium text-ink placeholder:font-normal placeholder:text-ink-2 focus-visible:outline-offset-0 max-[701px]:placeholder:text-t2 lg:h-15 lg:px-4.5 [&::-webkit-search-cancel-button]:appearance-none";

/** The line under the field that says how many results there are. */
export const STATUS_LINE = "min-h-11 pt-2.5 pb-3 text-t1 text-ink-2 wrap-anywhere lg:pt-3 lg:pb-3.5";
