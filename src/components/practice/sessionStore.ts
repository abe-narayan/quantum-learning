/**
 * One string kept for the life of the tab, for `useSyncExternalStore`, with a
 * copy in memory for a browser that blocks `sessionStorage`.
 */
export function sessionStore(key: string) {
  let memory: string | null | undefined;
  const listeners = new Set<() => void>();

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    read(): string | null {
      if (memory !== undefined) return memory;
      try {
        return window.sessionStorage.getItem(key);
      } catch {
        return null;
      }
    },
    write(value: string | null) {
      memory = value;
      try {
        if (value === null) window.sessionStorage.removeItem(key);
        else window.sessionStorage.setItem(key, value);
      } catch {
        // Blocked storage: `memory` holds the value until the tab closes.
      }
      listeners.forEach((listener) => listener());
    },
  };
}
