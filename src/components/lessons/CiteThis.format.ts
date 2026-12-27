import { longDate } from "@/lib/longDate";

export type CitedPage = {
  title: string;
  /** The page's canonical address. */
  url: string;
  /** The day the reader opened it, "2026-12-26". */
  accessed: string;
};

export function plainCitation({ title, url, accessed }: CitedPage): string {
  const stop = /[.?!]$/.test(title) ? "" : ".";
  return `“${title}${stop}” StudyQuantum, ${url}. Accessed ${longDate(accessed)}.`;
}

export function bibtex({ title, url, accessed }: CitedPage): string {
  const key = url.split("/").pop() ?? "page";
  return [
    `@misc{studyquantum-${key},`,
    "  author       = {{StudyQuantum}},",
    `  title        = {{${title.replace(/[&%#$_{}]/g, "\\$&")}}},`,
    `  howpublished = {\\url{${url}}},`,
    `  note         = {Accessed ${accessed}}`,
    "}",
  ].join("\n");
}
