/**
 * Asks the browser not to evict this origin's storage under pressure. Called
 * once, after the reader first has something worth keeping. Chrome and Safari
 * decide silently; Firefox may ask the reader. Failure is harmless.
 */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (typeof navigator !== "undefined" && navigator.storage?.persist) {
      const already = await navigator.storage.persisted?.();
      if (!already) await navigator.storage.persist();
    }
  } catch {
    // Not supported or refused: progress still saves, just without the guarantee.
  }
}
