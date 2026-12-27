import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { isValidElement, type ReactNode } from "react";
import { TableOfContentsDesktop, TableOfContentsMobile } from "@/components/lessons/TableOfContents";

/**
 * The table of contents stays mounted while the reader moves between lessons,
 * so it has to be tested as one instance rendered twice. The suite has no DOM,
 * so this runs the component's hooks itself against a stand-in page: render,
 * run the effects whose dependencies changed, render again until settled.
 */

const host = vi.hoisted(() => ({
  pathname: "",
  slots: [] as unknown[],
  cursor: 0,
  effects: [] as (() => void)[],
  dirty: false,
}));

vi.mock("next/navigation", () => ({ usePathname: () => host.pathname }));

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  const slot = <T>(initial: () => T): { value: T } => {
    const index = host.cursor++;
    if (!(index in host.slots)) host.slots[index] = { value: initial() };
    return host.slots[index] as { value: T };
  };
  return {
    ...actual,
    useState: (initial: unknown) => {
      const state = slot(() => initial);
      const set = (next: unknown) => {
        const value = typeof next === "function" ? (next as (v: unknown) => unknown)(state.value) : next;
        if (!Object.is(value, state.value)) host.dirty = true;
        state.value = value;
      };
      return [state.value, set];
    },
    useEffect: (effect: () => void | (() => void), deps?: unknown[]) => {
      const state = slot(() => ({ deps: undefined as unknown[] | undefined, cleanup: undefined as void | (() => void) }));
      const previous = state.value.deps;
      if (previous && deps && deps.every((dep, i) => Object.is(dep, previous[i]))) return;
      state.value.deps = deps;
      host.effects.push(() => {
        state.value.cleanup?.();
        state.value.cleanup = effect();
      });
    },
  };
});

type Heading = { id: string; top: number };
let headings: Heading[] = [];
let frames: (() => void)[] = [];
const listeners = new Map<string, Set<() => void>>();

beforeEach(() => {
  host.slots = [];
  host.effects = [];
  headings = [];
  frames = [];
  listeners.clear();
  const element = (heading: Heading) => ({
    id: heading.id,
    textContent: heading.id,
    // No math in these headings, so the list shows their text.
    querySelector: () => null,
    getBoundingClientRect: () => ({ top: heading.top }),
  });
  vi.stubGlobal("document", {
    getElementById: (id: string) => {
      if (id === "lesson-prose") return { querySelectorAll: () => headings.map(element) };
      const heading = headings.find((h) => h.id === id);
      return heading ? element(heading) : null;
    },
  });
  vi.stubGlobal("window", {
    innerHeight: 900,
    addEventListener: (type: string, fn: () => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener: (type: string, fn: () => void) => listeners.get(type)?.delete(fn),
  });
  vi.stubGlobal("requestAnimationFrame", (fn: () => void) => frames.push(fn));
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    frames[id - 1] = () => {};
  });
  vi.stubGlobal("getComputedStyle", () => ({ scrollMarginTop: "96px" }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

type Link = { href: string; current: string | undefined };

function links(node: ReactNode): Link[] {
  if (Array.isArray(node)) return node.flatMap(links);
  if (!isValidElement(node)) return [];
  const props = node.props as { href?: string; "aria-current"?: string; children?: ReactNode };
  if (node.type === "a") return [{ href: props.href!, current: props["aria-current"] }];
  return links(props.children);
}

function settle(component: () => ReactNode): Link[] {
  let tree: ReactNode = null;
  for (let pass = 0; pass < 10; pass += 1) {
    host.cursor = 0;
    host.dirty = false;
    tree = component();
    host.effects.splice(0).forEach((run) => run());
    const due = frames;
    frames = [];
    due.forEach((run) => run());
    if (!host.dirty) return links(tree);
  }
  throw new Error("the component never settled");
}

function open(pathname: string, ids: string[]) {
  host.pathname = pathname;
  headings = ids.map((id, i) => ({ id, top: 1000 + i * 1000 }));
}

const rail = () => TableOfContentsDesktop({ containerId: "lesson-prose" });
const phone = () => TableOfContentsMobile({ containerId: "lesson-prose" });
const hrefs = (found: Link[]) => found.map((link) => link.href);

const FIRST = ["motivation", "setup", "boxes", "summary"];
const SECOND = ["motivation", "ladder", "states", "zero-point", "summary"];

describe("the table of contents after moving to another lesson", () => {
  it("lists the new lesson's sections, not the previous lesson's", () => {
    open("/lessons/a", FIRST);
    expect(hrefs(settle(rail))).toEqual(FIRST.map((id) => `#${id}`));

    open("/lessons/b", SECOND);
    // The very first render on the new route, before any effect has run.
    host.cursor = 0;
    expect(links(rail())).toEqual([]);
    expect(hrefs(settle(rail))).toEqual(SECOND.map((id) => `#${id}`));

    // Back.
    open("/lessons/a", FIRST);
    expect(hrefs(settle(rail))).toEqual(FIRST.map((id) => `#${id}`));
  });

  it("appears on a long lesson reached from a short one", () => {
    open("/lessons/short", ["one", "two"]);
    expect(settle(rail)).toEqual([]);

    open("/lessons/b", SECOND);
    expect(settle(rail)).toHaveLength(SECOND.length);
  });
});

describe("the current section", () => {
  const current = (found: Link[]) => found.filter((link) => link.current === "location").map((link) => link.href);

  /** Puts the window `y` pixels down a page whose headings sit every 1000px. */
  function scrollTo(y: number) {
    headings.forEach((heading, i) => {
      heading.top = 1000 + i * 1000 - y;
    });
    listeners.get("scroll")?.forEach((fn) => fn());
  }

  it.each([
    ["the desktop rail", rail],
    ["the phone list", phone],
  ])("follows the reading position: %s", (_name, component) => {
    open("/lessons/b", SECOND);
    settle(component);

    const at = (y: number) => {
      scrollTo(y);
      return current(settle(component));
    };
    expect(at(0)).toEqual([]);
    expect(at(4900)).toEqual(["#summary"]);
    // Back up to the middle of a long section, where no heading is on screen.
    expect(at(2500)).toEqual(["#ladder"]);
    // Where an in-page link parks its heading.
    expect(at(3000 - 96)).toEqual(["#states"]);
    expect(at(0)).toEqual([]);
  });
});

describe("the desktop list", () => {
  it("comes before the article in the lesson page, and so in tab order", () => {
    const layout = readFileSync("src/components/lessons/LessonLayout.tsx", "utf8");
    const list = layout.indexOf("<TableOfContentsDesktop");
    expect(list).toBeGreaterThan(-1);
    expect(list).toBeLessThan(layout.indexOf("id={LESSON_PROSE_ID}"));
  });
});
