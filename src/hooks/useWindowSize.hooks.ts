// @docs-page
"use client";

import { useSyncExternalStore } from "react";

export interface WindowSize {
    width: number;
    height: number;
}

/** Tailwind's default breakpoint names. */
export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

/** What the server (and the hydration pass) sees. */
const SERVER_SIZE: WindowSize = Object.freeze({ width: 0, height: 0 });

/**
 * `useSyncExternalStore` requires getSnapshot to return the *same reference*
 * while nothing changed, otherwise React loops forever. Cache the object and
 * only replace it when a dimension really differs.
 */
let cached: WindowSize = SERVER_SIZE;

function getSnapshot(): WindowSize {
    const { innerWidth: width, innerHeight: height } = window;

    if (cached.width !== width || cached.height !== height) {
        cached = { width, height };
    }

    return cached;
}

function subscribe(onChange: () => void): () => void {
    window.addEventListener("resize", onChange);
    return () => window.removeEventListener("resize", onChange);
}

/**
 * Current viewport size. SSR-safe (reports 0×0 until hydrated).
 *
 * Pass a `selector` to subscribe to a derived value. The component re-renders
 * only when the selected value changes, so `(s) => s.width` really does ignore
 * height changes.
 *
 * The selector MUST return a primitive (or otherwise referentially stable)
 * value. Returning a fresh object or array each call re-renders forever.
 *
 * @example
 * const { width, height } = useWindowSize();
 * const width = useWindowSize((s) => s.width);
 * const isPortrait = useWindowSize((s) => s.height > s.width);
 */
export function useWindowSize(): WindowSize;
export function useWindowSize<T>(selector: (size: WindowSize) => T): T;
export function useWindowSize<T>(
    selector?: (size: WindowSize) => T,
): WindowSize | T {
    return useSyncExternalStore(
        subscribe,
        () => (selector ? selector(getSnapshot()) : getSnapshot()),
        () => (selector ? selector(SERVER_SIZE) : SERVER_SIZE),
    );
}

const BREAKPOINTS = [
    ["2xl", 1536],
    ["xl", 1280],
    ["lg", 1024],
    ["md", 768],
    ["sm", 640],
] as const;

/**
 * The Tailwind breakpoint a width falls in, for code that has a width but no
 * hook: `resolveBreakpoint(element.clientWidth)`. It uses Tailwind's default
 * widths (640, 768, 1024, 1280 and 1536px). If your theme changes them, change
 * the table above to match.
 */
export function resolveBreakpoint(width: number): Breakpoint {
    for (const [name, minWidth] of BREAKPOINTS) {
        if (width >= minWidth) return name;
    }
    return "xs";
}

/**
 * Current Tailwind breakpoint name. Re-renders only when the name changes.
 *
 * @example
 * const breakpoint = useBreakpoint(); // "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
 */
export function useBreakpoint(): Breakpoint {
    return useWindowSize((size) => resolveBreakpoint(size.width));
}

export default useWindowSize;
