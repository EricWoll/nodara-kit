"use client";

import { createContext, use, useMemo, useSyncExternalStore } from "react";

import type { Direction, GroupStore } from "@/components/ui/resizable/resizable.store";
import type { ResizableLayout, ResizableSize } from "@/components/ui/resizable/resizable.tools";

export interface GroupContextValue {
    store: GroupStore;
    direction: Direction;
    /** Sizes the group was told to start from, for the first (server) render. */
    seed: Readonly<Record<string, number>> | undefined;
}

export const ResizableGroupContext = createContext<GroupContextValue | null>(null);

export interface PanelContextValue {
    id: string;
}

export const ResizablePanelContext = createContext<PanelContextValue | null>(null);

export function useGroupContext(part: string): GroupContextValue {
    const context = use(ResizableGroupContext);

    if (!context) {
        throw new Error(`<${part}> must be used inside <Resizable>.`);
    }

    return context;
}

/** What you can do to a group from code. Nothing here re-renders you; see `useResizableLayout` for that. */
export interface ResizableGroupApi {
    /** The current sizes by panel id, in percent. */
    getLayout(): ResizableLayout;

    /** Set sizes by panel id. Missing panels keep theirs; the result is always made valid. */
    setLayout(layout: Readonly<Record<string, number>>, options?: { animate?: boolean }): void;

    /** Back to the sizes the panels started with. */
    reset(): void;

    /** Collapse a collapsible panel. The space goes to its neighbour. */
    collapse(id: string): void;

    /** Open a collapsed panel to the size it had before, or its minimum. */
    expand(id: string): void;

    toggle(id: string): void;

    /** Give a panel a size: a number is percent, or `"240px"`, `"20rem"`. The others make room. */
    resize(id: string, size: ResizableSize): void;

    isCollapsed(id: string): boolean;

    /** A panel's size in percent, or in pixels. `undefined` for an unknown panel. */
    getSize(id: string, unit?: "%" | "px"): number | undefined;
}

export function createGroupApi(store: GroupStore): ResizableGroupApi {
    return {
        getLayout: () => store.getLayout(),
        setLayout: (layout, options) => store.setLayout(layout, options),
        reset: () => store.reset(),
        collapse: (id) => store.collapse(id),
        expand: (id) => store.expand(id),
        toggle: (id) => store.toggle(id),
        resize: (id, size) => store.resize(id, size),
        isCollapsed: (id) => store.isCollapsed(id),
        getSize: (id, unit) => store.getSize(id, unit),
    };
}

/**
 * Controls for the group you are inside. Stable between renders and never
 * causes one, so it is free to call from anywhere in the group.
 *
 * @example
 * const group = useResizableGroup();
 * <button onClick={() => group.reset()}>Reset layout</button>
 */
export function useResizableGroup(): ResizableGroupApi {
    const { store } = useGroupContext("useResizableGroup");

    return useMemo(() => createGroupApi(store), [store]);
}

export interface ResizablePanelState {
    id: string;

    /** Whether the panel is collapsed. The only thing here that re-renders you, and only when it flips. */
    collapsed: boolean;

    collapse(): void;
    expand(): void;
    toggle(): void;
    resize(size: ResizableSize): void;

    /** The size now, in percent or pixels. Read it when you need it: it does not re-render. */
    getSize(unit?: "%" | "px"): number | undefined;
}

/**
 * The panel you are inside (or, with an `id`, any panel of the group): is it
 * collapsed, and the means to collapse, expand or resize it. A toolbar button
 * that toggles its own panel is the typical use.
 *
 * @example
 * function SidebarToggle() {
 *     const { collapsed, toggle } = useResizablePanel();
 *     return <button onClick={toggle}>{collapsed ? "Show" : "Hide"} sidebar</button>;
 * }
 */
export function useResizablePanel(id?: string): ResizablePanelState {
    const { store } = useGroupContext("useResizablePanel");
    const panel = use(ResizablePanelContext);
    const target = id ?? panel?.id;

    if (target === undefined) {
        throw new Error("useResizablePanel() needs an `id` outside of a <Resizable.Panel>.");
    }

    const collapsed = useSyncExternalStore(
        store.subscribe,
        () => store.isCollapsed(target),
        () => false,
    );

    return useMemo(
        () => ({
            id: target,
            collapsed,
            collapse: () => store.collapse(target),
            expand: () => store.expand(target),
            toggle: () => store.toggle(target),
            resize: (size: ResizableSize) => store.resize(target, size),
            getSize: (unit?: "%" | "px") => store.getSize(target, unit),
        }),
        [store, target, collapsed],
    );
}

const EMPTY: ResizableLayout = {};

/**
 * The layout as of the last *finished* change (a drag released, a key pressed,
 * a call made), by panel id. It does not update during a drag, so it is cheap
 * to render, for a readout or a "reset" button that appears when it differs.
 */
export function useResizableLayout(): ResizableLayout {
    const { store } = useGroupContext("useResizableLayout");

    return useSyncExternalStore(
        store.subscribeCommit,
        () => store.getCommittedLayout(),
        () => EMPTY,
    );
}
