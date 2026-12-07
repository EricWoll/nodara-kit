import { useSyncExternalStore } from "react";

/**
 * A choice the viewer makes that is kept in this browser and shared by everything on the page that reads it: the
 * package manager, the import path, React or Next.js. It is a store, not state, so changing it in one place changes it
 * in all of them, and reading it is safe: the server renders `initial`, and the client switches to the saved value
 * after it has hydrated, with no mismatch.
 *
 * `parse` takes what was saved and returns the value, or `null` for something that is not one (an old or edited value).
 */
export function createPreference<T extends string>({
  key,
  initial,
  parse,
}: {
  key: string;
  initial: T;
  parse: (saved: string) => T | null;
}) {
  const listeners = new Set<() => void>();
  let current: T | null = null;

  function get(): T {
    if (current !== null) return current;
    try {
      const saved = localStorage.getItem(key);
      const value = saved === null ? null : parse(saved);
      if (value !== null) return (current = value);
    } catch {}
    return initial;
  }

  function set(next: T) {
    current = next;
    try {
      localStorage.setItem(key, next);
    } catch {}
    listeners.forEach((l) => l());
  }

  /** Forget the choice: back to `initial`, and nothing kept, so a later change of `initial` is seen. */
  function clear() {
    current = null;
    try {
      localStorage.removeItem(key);
    } catch {}
    listeners.forEach((l) => l());
  }

  function subscribe(onChange: () => void) {
    listeners.add(onChange);
    // Another tab changed it.
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) {
        current = null;
        onChange();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onStorage);
    };
  }

  const use = () => useSyncExternalStore(subscribe, get, () => initial);

  return { use, get, set, clear, initial };
}
