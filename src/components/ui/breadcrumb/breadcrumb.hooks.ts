"use client";

import {
    useEffect,
    useEffectEvent,
    useLayoutEffect,
    useRef,
    useState,
    type RefObject,
} from "react";
import { flushSync } from "react-dom";

import {
    NO_FIT,
    fitBreadcrumbs,
    sameFit,
    type BreadcrumbFit,
} from "@/components/ui/breadcrumb/breadcrumb.tools";

export interface UseBreadcrumbFitOptions {
    /** How many items there are. */
    count: number;

    /**
     * Changes whenever the items' widths could have changed (labels, icons,
     * separator). The widths are measured again when it does, and when the trail's font size changes along with its width.
     */
    measureKey: string;

    /**
     * `"auto"` measures and collapses to fit. `"never"` only applies
     * `maxItems`, which needs no measuring and works on the server.
     *
     * @default "auto"
     */
    collapse?: "auto" | "never";

    /** @default 1 */
    itemsBefore?: number;

    /** @default 1 */
    itemsAfter?: number;

    /** @default Infinity */
    maxItems?: number;

    /** Show everything and stop measuring (the trail has been expanded). @default false */
    expanded?: boolean;
}

export interface UseBreadcrumbFitResult {
    /** Put on the element whose width is the room available (the `<nav>`). */
    rootRef: RefObject<HTMLElement | null>;

    /**
     * Put on the list. Its children must be the items in order, each marked
     * `data-bc-item`, plus one entry marked `data-bc-ellipsis`.
     * Collapsed entries carry `data-collapsed`.
     */
    listRef: RefObject<HTMLElement | null>;

    /** The run of items to hide. */
    fit: BreadcrumbFit;
}

interface Measured {
    items: number[];
    ellipsis: number;
}

/**
 * Measures every entry once and keeps the arithmetic in memory, so a resize
 * is a subtraction, not a layout. The DOM is only read when the items change
 * or a web font arrives, in one batch: all entries are shown at their natural
 * width for the duration of a synchronous read, which the browser never
 * paints. React is only told when the *answer* changes.
 *
 * Use it directly to build a breadcrumb of your own with the same collapsing.
 *
 * @example
 * const { rootRef, listRef, fit } = useBreadcrumbFit({
 *     count: items.length,
 *     measureKey: items.map((item) => item.label).join(),
 * });
 */
export function useBreadcrumbFit({
    count,
    measureKey,
    collapse = "auto",
    itemsBefore = 1,
    itemsAfter = 1,
    maxItems = Infinity,
    expanded = false,
}: UseBreadcrumbFitOptions): UseBreadcrumbFitResult {
    const rootRef = useRef<HTMLElement | null>(null);
    const listRef = useRef<HTMLElement | null>(null);
    const measured = useRef<Measured | null>(null);

    // Counting needs no DOM, so the first render (and the server) is already right.
    const countOnly = (n: number): BreadcrumbFit =>
        fitBreadcrumbs({
            widths: new Array<number>(n).fill(0),
            ellipsisWidth: 0,
            available: Infinity,
            itemsBefore,
            itemsAfter,
            maxItems,
        });

    const [stored, setStored] = useState<BreadcrumbFit>(() => countOnly(count));

    // The effect below may not have caught up with a change in `count` yet.
    const fit: BreadcrumbFit = expanded
        ? NO_FIT
        : {
              start: Math.min(stored.start, Math.max(0, count - 1)),
              end: Math.min(stored.end, Math.max(0, count - 1)),
          };

    const apply = useEffectEvent((next: BreadcrumbFit, sync: boolean) => {
        if (sameFit(next, stored)) return;
        if (sync) flushSync(() => setStored(next));
        else setStored(next);
    });

    const fitTo = useEffectEvent((available: number): BreadcrumbFit => {
        const sizes = measured.current;
        if (!sizes) return countOnly(count);

        return fitBreadcrumbs({
            widths: sizes.items,
            ellipsisWidth: sizes.ellipsis,
            available,
            itemsBefore,
            itemsAfter,
            maxItems,
        });
    });

    useLayoutEffect(() => {
        const root = rootRef.current;
        const list = listRef.current;

        if (expanded) return;

        if (!root || !list) {
            apply(countOnly(count), false);
            return;
        }

        const measure = () => {
            measured.current = measureEntries(list);
        };

        // Even when never collapsing, measuring publishes `--bc-natural`,
        // which keeps short entries whole when CSS has to truncate.
        measure();

        if (collapse === "never") {
            apply(countOnly(count), false);
            return;
        }

        apply(fitTo(contentWidth(root)), false);

        if (typeof ResizeObserver === "undefined") return;

        let lastWidth = contentWidth(root);

        // Entry widths are in `em`: a new font size (a breakpoint's `text-base`) makes every measurement stale.
        let lastFont = getComputedStyle(root).fontSize;

        const observer = new ResizeObserver((entries) => {
            const box = entries[entries.length - 1]?.contentBoxSize?.[0];
            const width = box ? box.inlineSize : contentWidth(root);

            if (width === lastWidth) return;
            lastWidth = width;

            const font = getComputedStyle(root).fontSize;

            if (font !== lastFont) {
                lastFont = font;
                measure();
            }

            // Measured while hidden (a closed tab, `display: none`) there were no widths to
            // measure: take them now that the list is on screen.
            if (width > 0 && !hasSizes(measured.current)) measure();

            apply(fitTo(width), true);
        });
        observer.observe(root);

        // A web font changes every width after the first paint.
        const remeasure = () => {
            measure();
            lastWidth = contentWidth(root);
            apply(fitTo(lastWidth), true);
        };

        document.fonts?.addEventListener("loadingdone", remeasure);

        return () => {
            observer.disconnect();
            document.fonts?.removeEventListener("loadingdone", remeasure);
        };
        // `count`, the fit options and `measureKey` all invalidate the measurement.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [collapse, expanded, count, measureKey, itemsBefore, itemsAfter, maxItems]);

    // Fonts that are still loading when we mount.
    useEffect(() => {
        if (expanded) return;

        let cancelled = false;
        document.fonts?.ready.then(() => {
            const list = listRef.current;
            const root = rootRef.current;
            if (cancelled || !list || !root) return;

            measured.current = measureEntries(list);
            if (collapse === "auto") apply(fitTo(contentWidth(root)), true);
        });

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [collapse, expanded, measureKey]);

    return { rootRef, listRef, fit };
}

/* -------------------------------------------------------------------------- */
/*  DOM reads                                                                 */
/* -------------------------------------------------------------------------- */

/** Content-box width, to the sub-pixel. */
function hasSizes(sizes: Measured | null): boolean {
    return sizes !== null && sizes.items.some((width) => width > 0);
}

function contentWidth(element: HTMLElement): number {
    const style = getComputedStyle(element);
    const padding =
        (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
    const border =
        (Number.parseFloat(style.borderLeftWidth) || 0) + (Number.parseFloat(style.borderRightWidth) || 0);

    return element.getBoundingClientRect().width - padding - border;
}

/**
 * Natural width of every entry, also published on each as `--bc-natural`. Collapsed entries are un-collapsed, and
 * shrinking is switched off, for the length of this function only: all the
 * writes come first, then all the reads (one layout), then the undo. The
 * browser cannot paint in between.
 */
function measureEntries(list: HTMLElement): Measured {
    const entries = Array.from(list.children).filter(
        (child): child is HTMLElement => child instanceof HTMLElement,
    );

    const collapsed = entries.filter((entry) => entry.hasAttribute("data-collapsed"));
    for (const entry of collapsed) entry.removeAttribute("data-collapsed");
    list.setAttribute("data-measuring", "");

    const items: number[] = [];
    let ellipsis = 0;

    for (const entry of entries) {
        // Exact, not rounded: the entries sit edge to edge, so their widths add
        // up to precisely the width they need, and a trail that exactly fills
        // its box must count as fitting (rounding up would collapse it, and a
        // box that wraps its content would then stay collapsed).
        const width = entry.getBoundingClientRect().width;

        // Lets CSS keep short entries whole when it has to squeeze: an entry
        // may shrink down to its natural width or 9em, whichever is smaller.
        entry.style.setProperty("--bc-natural", `${width}px`);

        if (entry.hasAttribute("data-bc-ellipsis")) ellipsis = width;
        else if (entry.hasAttribute("data-bc-item")) items.push(width);
    }

    list.removeAttribute("data-measuring");
    for (const entry of collapsed) entry.setAttribute("data-collapsed", "");

    return { items, ellipsis };
}
