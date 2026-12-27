/**
 * Lessons loaded by the development-only routes that
 * scripts/audit/dev-lesson.mjs writes. Always empty in production.
 */
const store = globalThis as { __sqDevLessons?: Map<string, unknown> };
export const devLessons = (store.__sqDevLessons ??= new Map<string, unknown>());
