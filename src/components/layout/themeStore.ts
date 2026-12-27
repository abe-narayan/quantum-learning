/**
 * The theme choice behind the Light / Dark / System switch.
 *
 * It is a module of its own because the state belongs to the document: the
 * switch is on screen twice (footer and compact menu) and a `storage` event
 * from another tab arrives here, not at a component. It also keeps the parts
 * that fail silently testable without a DOM renderer (`themeStore.test.ts`).
 */

export type Theme = "light" | "dark" | "system";

/** The no-flash script in src/app/layout.tsx reads the same two keys. */
export const THEME_STORAGE_KEY = "studyquantum:theme";

/** The key from before the site was renamed, still read so that a returning
 *  reader keeps their choice. Writes only go to the new key. */
export const LEGACY_THEME_STORAGE_KEY = "quantumlearn:theme";

const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify() {
  listeners.forEach((listener) => listener());
}

/** The choice made in this page view. It is what keeps the switch working when
 *  `setItem` throws (private browsing, blocked site data, a full quota).
 *  `null` means read storage. */
let sessionTheme: Theme | null = null;

export function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

/** "system" means no choice: globals.css then follows the device. */
export function getThemeSnapshot(): Theme {
  if (sessionTheme !== null) return sessionTheme;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isTheme(stored)) return stored;
    const legacy = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (isTheme(legacy)) return legacy;
  } catch {
    // Storage is unreadable; `sessionTheme` carries any choice made here.
  }
  return "system";
}

export function getServerThemeSnapshot(): Theme {
  return "system";
}

/** --page of each theme, as layout.tsx writes it for the device's scheme. */
const BAR_COLOR = { light: "#E2E8EB", dark: "#0C1626" };

/** The browser's own bar takes the first `theme-color` that applies, so a
 *  choice is one more, ahead of the two in layout.tsx that follow the device.
 *  Theirs are left alone: React writes them again on a change of page. */
function paintBrowserBar(theme: Theme) {
  const chosen = document.querySelector("meta[data-chosen-theme]");
  if (theme === "system") {
    chosen?.remove();
    return;
  }
  const meta = chosen ?? document.createElement("meta");
  meta.setAttribute("data-chosen-theme", "");
  meta.setAttribute("name", "theme-color");
  meta.setAttribute("content", BAR_COLOR[theme]);
  if (!chosen) document.head.prepend(meta);
}

/** "system" is the absence of `data-theme`, as in the server-rendered HTML. */
export function applyTheme(theme: Theme) {
  if (theme === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
  paintBrowserBar(theme);
}

export function setTheme(next: Theme) {
  sessionTheme = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // The choice holds for this page view and is lost on reload.
  }
  applyTheme(next);
  notify();
}

/** The browser sends `storage` only to other tabs. Returns whether the event
 *  was about the theme (a `null` key means the other tab cleared storage). */
export function handleExternalThemeStorageChange(event: Pick<StorageEvent, "key">): boolean {
  if (event.key !== null && event.key !== THEME_STORAGE_KEY && event.key !== LEGACY_THEME_STORAGE_KEY) {
    return false;
  }
  sessionTheme = null;
  applyTheme(getThemeSnapshot());
  return true;
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (handleExternalThemeStorageChange(event)) notify();
  });
}
