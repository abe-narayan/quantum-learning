import { preload } from "react-dom";
import mathFontUrl from "@/app/fonts/SQMath.woff2" with { turbopackModuleType: "asset" };

/**
 * Asks for the math font with the page, where formulas are on it. The face
 * itself is declared once, in app/layout.tsx, without a preload, so that a page
 * with no formula never fetches the file. This import gives the address that
 * declaration points at, so it is one download.
 */
export function PreloadMathFont() {
  preload(mathFontUrl, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return null;
}
