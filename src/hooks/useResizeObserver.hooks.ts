// @docs-page
"use client";

import { useCallback, useInsertionEffect, useRef, useState, type RefCallback } from "react";

/** Width and height of an element, in CSS px. */
export interface ElementSize {
    width: number;
    height: number;
}

/** Which box of the element is measured. */
export type ObservedBox = "content-box" | "border-box";

/* -------------------------------------------------------------------------- */
/*  One ResizeObserver per box type, shared by every hook in the app          */
/* -------------------------------------------------------------------------- */

type Listener = (entry: ResizeObserverEntry) => void;

interface Pool {
    observer: ResizeObserver;
    listeners: Map<Element, Set<Listener>>;
}

const pools = new Map<ObservedBox, Pool>();

function getPool(box: ObservedBox): Pool {
    let pool = pools.get(box);
    if (pool) return pool;

    const listeners = new Map<Element, Set<Listener>>();
    const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
            const set = listeners.get(entry.target);
            if (set) for (const listener of set) listener(entry);
        }
    });

    pool = { observer, listeners };
    pools.set(box, pool);
    return pool;
}

/** Many components watching many elements cost one observer, not one each. */
function observe(element: Element, box: ObservedBox, listener: Listener): () => void {
    const { observer, listeners } = getPool(box);

    let set = listeners.get(element);
    if (!set) {
        set = new Set();
        listeners.set(element, set);
        observer.observe(element, { box });
    }
    set.add(listener);

    return () => {
        set.delete(listener);
        if (set.size === 0) {
            listeners.delete(element);
            observer.unobserve(element);
        }
    };
}

/** The size the observer reports, assuming a horizontal writing mode. */
function sizeOf(entry: ResizeObserverEntry, box: ObservedBox): ElementSize {
    const boxSize = (box === "border-box" ? entry.borderBoxSize : entry.contentBoxSize)?.[0];
    return boxSize
        ? { width: boxSize.inlineSize, height: boxSize.blockSize }
        : { width: entry.contentRect.width, height: entry.contentRect.height };
}

/** Synchronous read for the first render, so there is no 0×0 flash. */
function measure(element: Element, box: ObservedBox): ElementSize {
    if (!(element instanceof HTMLElement)) {
        const rect = element.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
    }

    if (box === "border-box") return { width: element.offsetWidth, height: element.offsetHeight };

    const style = getComputedStyle(element);
    const x = (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
    const y = (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0);
    return {
        width: Math.max(0, element.clientWidth - x),
        height: Math.max(0, element.clientHeight - y),
    };
}

/* -------------------------------------------------------------------------- */
/*  useResizeObserver                                                         */
/* -------------------------------------------------------------------------- */

export interface UseResizeObserverOptions {
    /**
     * Which box to watch. `"content-box"` is the room inside padding;
     * `"border-box"` includes padding and border.
     *
     * @default "content-box"
     */
    box?: ObservedBox;

    /** Pause observing without unmounting. @default true */
    enabled?: boolean;
}

/**
 * Calls `onResize` whenever the element's size changes, and once when it is
 * first measured, without re-rendering anything. Use it for work that is not
 * state: drawing to a canvas, telling a chart to redraw, writing a CSS variable.
 *
 * Every hook shares one `ResizeObserver` per box type, and `onResize` may be a
 * new function on every render: the latest one is always called, so there is
 * nothing to memoize. Sizes are exact (they can be fractional). A vertical
 * writing mode is not handled: width is the inline size.
 *
 * Returns a ref callback. Combine it with other refs using `mergeRefs`.
 *
 * @example
 * const ref = useResizeObserver<HTMLCanvasElement>(({ width, height }) => {
 *     chart.resize(width, height);
 * });
 *
 * return <canvas ref={ref} />;
 */
export function useResizeObserver<T extends Element = HTMLElement>(
    onResize: (size: ElementSize, entry: ResizeObserverEntry) => void,
    { box = "content-box", enabled = true }: UseResizeObserverOptions = {},
): RefCallback<T> {
    const latest = useRef(onResize);

    // Not written during render (that is impure under concurrent rendering).
    useInsertionEffect(() => {
        latest.current = onResize;
    });

    return useCallback(
        (node: T | null) => {
            if (!node || !enabled || typeof ResizeObserver === "undefined") return;

            return observe(node, box, (entry) => latest.current(sizeOf(entry, box), entry));
        },
        [box, enabled],
    );
}

/* -------------------------------------------------------------------------- */
/*  useElementSize                                                            */
/* -------------------------------------------------------------------------- */

export interface UseElementSizeOptions extends UseResizeObserverOptions {
    /**
     * Which dimension to re-render for. `"width"` ignores height-only
     * changes (and the other way round), which matters when an element grows
     * with its content.
     *
     * @default "both"
     */
    axis?: "both" | "width" | "height";

    /**
     * Round to whole pixels, so sub-pixel layout noise does not re-render.
     *
     * @default true
     */
    round?: boolean;

    /** What to report before the element is measured (on the server). @default { width: 0, height: 0 } */
    initial?: ElementSize;
}

export interface UseElementSizeResult extends ElementSize {
    /** Put it on the element to measure. */
    ref: RefCallback<Element>;
}

const ZERO: ElementSize = Object.freeze({ width: 0, height: 0 });

/**
 * The size of an element, as state. It is measured before the first paint and
 * then kept current. The component only re-renders when the size (of the
 * watched `axis`) really changes.
 *
 * @example
 * const { ref, width } = useElementSize({ axis: "width" });
 *
 * return (
 *     <div ref={ref}>
 *         {width < 480 ? <Compact /> : <Full />}
 *     </div>
 * );
 */
export function useElementSize<T extends Element = HTMLElement>({
    box = "content-box",
    enabled = true,
    axis = "both",
    round = true,
    initial = ZERO,
}: UseElementSizeOptions = {}): Omit<UseElementSizeResult, "ref"> & { ref: RefCallback<T> } {
    const [size, setSize] = useState<ElementSize>(initial);

    // What was last handed to React. Comparing against it (rather than inside a
    // state updater) means an ignored change costs no render at all.
    const reported = useRef<ElementSize>(initial);

    const apply = useCallback(
        (next: ElementSize) => {
            const width = round ? Math.round(next.width) : next.width;
            const height = round ? Math.round(next.height) : next.height;

            const widthSame = reported.current.width === width;
            const heightSame = reported.current.height === height;
            if (axis === "width" ? widthSame : axis === "height" ? heightSame : widthSame && heightSame) return;

            reported.current = { width, height };
            setSize(reported.current);
        },
        [axis, round],
    );

    const watch = useResizeObserver<T>((next) => apply(next), { box, enabled });

    const ref = useCallback(
        (node: T | null) => {
            if (node && enabled) apply(measure(node, box));
            return watch(node);
        },
        [apply, box, enabled, watch],
    );

    return { ref, width: size.width, height: size.height };
}
