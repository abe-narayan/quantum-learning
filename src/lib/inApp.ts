import { useSyncExternalStore } from "react";

/**
 * Another app's own browser, such as the one inside Reddit, as far as it says
 * so. Google may refuse a sign-in there (its policy for embedded web views), and
 * what it saves is not in the reader's usual browser. The Safari sheet of an
 * iPhone app names itself Safari and is not told apart.
 */
export function isInApp(agent: string): boolean {
  if (/; wv\)|\b(?:FBAN|FBAV|Instagram|Reddit)\b/.test(agent)) return true;
  return /\b(?:iPhone|iPad|iPod)\b/.test(agent) && /AppleWebKit/.test(agent) && !/Safari\//.test(agent);
}

const never = () => () => {};

export function useInApp(): boolean {
  return useSyncExternalStore(
    never,
    () => isInApp(navigator.userAgent),
    () => false,
  );
}
