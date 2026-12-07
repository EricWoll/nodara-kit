"use client";

import { createContext, use, useSyncExternalStore } from "react";

import type { BoxStore } from "@/components/ui/resizeBox/resizeBox.store";
import type { BoxSize, MeasuredBoxSize } from "@/components/ui/resizeBox/resizeBox.tools";

/** Imperative control of a `<ResizeBox>`, from `apiRef` or `useResizeBox()`. */
export interface ResizeBoxApi {
    /** The size right now, measured. Works mid-drag. */
    getSize: () => MeasuredBoxSize;

    /**
     * Fix the size. Axes you leave out go back to `auto`. Goes through
     * `onSizeChange` and `onSizeChangeEnd` like a drag does.
     */
    setSize: (size: BoxSize) => void;

    /** Back to `defaultSize` (or to the content's own size, for an axis it does not give). */
    reset: () => void;
}

export interface ResizeBoxContextValue {
    store: BoxStore;
    api: ResizeBoxApi;
    id: string;
    disabled: boolean;
    withGrip: boolean;
    doubleClick: "reset" | false;
}

export const ResizeBoxContext = createContext<ResizeBoxContextValue | null>(null);

export function useResizeBoxContext(part: string): ResizeBoxContextValue {
    const context = use(ResizeBoxContext);
    if (!context) throw new Error(`<${part}> must be rendered inside <ResizeBox>.`);
    return context;
}

export interface UseResizeBoxResult extends ResizeBoxApi {
    /** The size that is fixed (committed): updates when a drag ends, not during it. */
    size: BoxSize | undefined;

    /** A drag or key press is in progress. */
    resizing: boolean;
}

/**
 * For components inside a `<ResizeBox>`: its committed size and whether it is
 * being resized, plus the imperative API. It re-renders only when those change,
 * which is once per gesture, never per pointer move.
 *
 * @example
 * function Toolbar() {
 *     const { size, reset } = useResizeBox();
 *     return <button onClick={reset}>{size?.width}px · reset</button>;
 * }
 */
export function useResizeBox(): UseResizeBoxResult {
    const { store, api } = useResizeBoxContext("useResizeBox()");

    const size = useSyncExternalStore(store.subscribe, store.getValue, () => undefined);
    const resizing = useSyncExternalStore(store.subscribe, store.isResizing, () => false);

    return { ...api, size, resizing };
}
