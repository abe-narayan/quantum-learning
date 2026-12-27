import { describe, expect, it } from "vitest";
/* `createElement`, not JSX: vitest's `include` only parses `.ts` here. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LessonHook } from "@/components/narrative/LessonHook";

describe("LessonHook eyebrow", () => {
  it("is accepted but intentionally not rendered", () => {
    // Every lesson still passes `eyebrow`; the prop is kept so they compile.
    // This pins that it stays invisible, so docs and authors do not drift
    // back to treating it as visible text.
    const html = renderToStaticMarkup(
      // LessonHook types `children` as a required prop, so it has to go in the props object here.
      // eslint-disable-next-line react/no-children-prop
      createElement(LessonHook, { eyebrow: "EYEBROW-SENTINEL", children: "The claim itself." })
    );
    expect(html).toContain("The claim itself.");
    expect(html).not.toContain("EYEBROW-SENTINEL");
  });
});
