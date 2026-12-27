import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION } from "@/lib/structuredData";

// `icons` lists what exists: favicon.ico and the two PNG sizes an install
// prompt asks for, all written by scripts/generate-favicon.mjs.
//
// `background_color` (the splash-screen ground while an installed launch is
// loading) and `theme_color` (the OS chrome around the page) are the light page
// color (`--page` in globals.css), as literal hex because a manifest
// cannot read CSS tokens or follow the device's color scheme.
//
// `description` is now imported from `SITE_DESCRIPTION` rather than copied and
// kept in step by hand — the copy here had already fallen 7 problems behind the
// real corpus. An installed shortcut and a search result are the same promise
// made in two places; when they disagree, the reader has no way to tell which
// one the site meant. `name` still matches `title.default` in
// src/app/layout.tsx by hand, which is safe because it carries no figure.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StudyQuantum: a free quantum mechanics and computing course",
    short_name: "StudyQuantum",
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#E2E8EB",
    theme_color: "#E2E8EB",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
