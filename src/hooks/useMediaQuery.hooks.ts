// @docs-page
"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";

import { matchMediaSafe } from "@/lib/tools/matchMedia.tools";

/**
 * Subscribes to a CSS media query.
 *
 * Built on `useSyncExternalStore`, so it is tear-free and hydration-safe: the
 * server (and the hydration pass) use `serverFallback`, then React re-renders
 * with the real value without a mismatch warning. It only re-renders when the
 * boolean actually flips, not on every resize event.
 *
 * The `MediaQueryList` is created once per query and reused: reading the
 * value on a render costs a property read, not a new `matchMedia()` call.
 *
 * @param query          Any media query, e.g. `"(min-width: 48rem)"`.
 * @param serverFallback Value to assume when there is no `window`. @default false
 *
 * @example
 * const isWide = useMediaQuery("(min-width: 80rem)");
 * const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
 */
export function useMediaQuery(query: string, serverFallback = false): boolean {
    const cache = useRef<{ query: string; list: MediaQueryList | null } | null>(null);

    const getList = useCallback((): MediaQueryList | null => {
        if (cache.current?.query !== query) {
            cache.current = { query, list: matchMediaSafe(query) };
        }
        return cache.current.list;
    }, [query]);

    const subscribe = useCallback(
        (onChange: () => void) => {
            const list = getList();
            list?.addEventListener("change", onChange);
            return () => list?.removeEventListener("change", onChange);
        },
        [getList],
    );

    return useSyncExternalStore(
        subscribe,
        () => getList()?.matches ?? false,
        () => serverFallback,
    );
}

export default useMediaQuery;
