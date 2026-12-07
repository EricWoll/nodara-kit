// @docs-page
"use client";

import {
    useEffect,
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
    type ComponentProps,
    type KeyboardEvent,
    type MouseEvent,
    type PointerEvent,
    type ReactNode,
    type Ref,
} from "react";
import { GripHorizontal, GripVertical } from "lucide-react";

import { cn } from "@/lib/tools/cn.tools";
import { callSafely } from "@/lib/tools/reportError.tools";
import { useDrag } from "@/hooks/useDrag.hooks";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";
import { Slot } from "@/components/ui/slot/slot.components";
import {
    ResizableGroupContext,
    ResizablePanelContext,
    createGroupApi,
    useGroupContext,
    useResizableGroup,
    useResizableLayout,
    useResizablePanel,
    type ResizableGroupApi,
    type ResizablePanelState,
} from "@/components/ui/resizable/resizable.contexts";
import {
    createGroupStore,
    type Direction,
    type PanelCallbacks,
    type PanelEntry,
} from "@/components/ui/resizable/resizable.store";
import {
    sameLayout,
    type ResizableLayout,
    type ResizableSize,
} from "@/components/ui/resizable/resizable.tools";

export type { Direction, ResizableGroupApi, ResizableLayout, ResizablePanelState, ResizableSize };
export { useResizableGroup, useResizableLayout, useResizablePanel };

const warned = new Set<string>();

function warnOnce(message: string) {
    if (process.env.NODE_ENV === "production" || warned.has(message)) return;

    warned.add(message);
    console.warn(message);
}

/* -------------------------------------------------------------------------- */
/*  Persistence                                                               */
/* -------------------------------------------------------------------------- */

/** Where `autoSaveId` keeps layouts. `localStorage` fits, so does a cookie wrapper. */
export interface ResizableStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}

function defaultStorage(): ResizableStorage | undefined {
    try {
        return typeof localStorage === "undefined" ? undefined : localStorage;
    } catch {
        // Blocked storage (private modes, sandboxed frames) throws on access.
        return undefined;
    }
}

const storageKey = (id: string) => `resizable:${id}`;
const idsKey = (ids: readonly string[]) => ids.join("|");

function readSaved(storage: ResizableStorage | undefined, id: string, ids: readonly string[]) {
    try {
        const raw = storage?.getItem(storageKey(id));
        if (!raw) return undefined;

        const saved = (JSON.parse(raw) as Record<string, Record<string, number>> | null)?.[idsKey(ids)];
        return saved && typeof saved === "object" ? saved : undefined;
    } catch {
        return undefined;
    }
}

function writeSaved(
    storage: ResizableStorage | undefined,
    id: string,
    ids: readonly string[],
    layout: ResizableLayout,
) {
    try {
        const raw = storage?.getItem(storageKey(id));
        const all = (raw ? JSON.parse(raw) : {}) as Record<string, ResizableLayout>;

        // Layouts are kept per set of panels, so a page whose panels come and go remembers each shape.
        storage?.setItem(storageKey(id), JSON.stringify({ ...all, [idsKey(ids)]: layout }));
    } catch {
        // Full or blocked storage: the layout simply isn't remembered.
    }
}

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

/*
 * Panels are flex items with `flex: <percent> 1 0px`, so the browser shares the
 * space (minus the handles) in the layout's proportions. `data-animating` is on
 * for a moment after a collapse, expand or keyboard resize: a transition on the
 * panels' `flex-grow` is yours to define, and only then, since a drag must follow
 * the pointer exactly.
 *
 * `overflow-clip` is for the handles. A handle's hit area (and its grip) reaches past the handle, and a handle that
 * is at the end of the group, with a panel dragged shut, reaches past the group. That counts towards the scrollable
 * area of whatever scrolls around the group: drag a handle to the end and it grows a scrollbar, that stays. Clip, unlike
 * hidden, makes the group no scroll container, and what it clips was only ever the part of a handle outside it.
 */
const GROUP_CLASSES = "flex h-full min-h-0 w-full min-w-0 overflow-clip data-[direction=vertical]:flex-col";

const PANEL_CLASSES = "min-h-0 min-w-0 overflow-auto";

/*
 * A handle does not shrink, takes no touch scrolling, and has a hit area wider than whatever you draw for it (an
 * invisible pseudo-element, 12px across), so a thin line can still be grabbed. How it looks, and how wide it is, is yours.
 */
const HANDLE_CLASSES =
    "relative shrink-0 touch-none select-none after:absolute data-disabled:pointer-events-none data-[direction=horizontal]:after:inset-y-0 data-[direction=horizontal]:after:-inset-x-1.5 data-[direction=vertical]:after:inset-x-0 data-[direction=vertical]:after:-inset-y-1.5";

/* -------------------------------------------------------------------------- */
/*  Resizable (the group)                                                     */
/* -------------------------------------------------------------------------- */

export interface ResizableProps extends ComponentProps<"div"> {
    /**
     * Which way the panels sit. `"horizontal"` puts them side by side with
     * vertical handles; `"vertical"` stacks them.
     *
     * @default "horizontal"
     */
    direction?: Direction;

    /**
     * Controlled layout: sizes by panel id, in percent. Update it from
     * `onLayoutChanged`; while a drag is going it follows the pointer on its
     * own, and settles on this value when released.
     */
    layout?: ResizableLayout;

    /**
     * Sizes to start from, by panel id. Use it to render a saved layout on the
     * server (read it from a cookie) so there is no jump when the page loads.
     * Wins over each panel's `defaultSize`.
     */
    defaultLayout?: ResizableLayout;

    /**
     * Called as the layout changes, including during a drag (at most once per
     * frame). For live readouts. To save, use `onLayoutChanged`.
     */
    onLayoutChange?: (layout: ResizableLayout) => void;

    /**
     * Called when a change is finished: a drag released, a key pressed, an
     * imperative call. Save the layout here.
     */
    onLayoutChanged?: (layout: ResizableLayout) => void;

    /**
     * Remember the layout under this name and restore it next time. Panels
     * need an `id`. The layout is applied before the first paint on the
     * client; for no jump at all, also render `defaultLayout` on the server.
     */
    autoSaveId?: string;

    /** Where `autoSaveId` keeps the layout. @default localStorage */
    storage?: ResizableStorage;

    /** Controls for the group from outside it. Inside it, use `useResizableGroup()`. */
    apiRef?: Ref<ResizableGroupApi>;
}

/**
 * A group of resizable panels. Drag a handle, or focus it and use the arrow
 * keys, to move the space between its neighbours.
 *
 * Unstyled: it lays the panels out (a flex row or column that fills its container) and nothing else. Style hooks:
 * `data-slot="resizable"`, `data-direction`, `data-animating` for a moment after a collapse, expand or keyboard
 * resize (the only time a `flex-grow` transition on the panels should run), and `data-dragging` during a drag.
 *
 * Dragging does not render React: the layout lives in a store, and a drag
 * writes straight to the panels' styles, so even a heavy panel stays smooth.
 * Sizes are percentages of the space the panels share, and limits can be in
 * `px` or `rem`, which follow the window as it is resized.
 *
 * @example
 * <Resizable direction="horizontal" autoSaveId="app">
 *     <Resizable.Panel id="nav" defaultSize={20} minSize="12rem" collapsible>
 *         Navigation
 *     </Resizable.Panel>
 *     <Resizable.Handle />
 *     <Resizable.Panel id="main">Content</Resizable.Panel>
 * </Resizable>
 *
 * @example
 * // Nested: an editor with a terminal below
 * <Resizable direction="horizontal">
 *     <Resizable.Panel defaultSize={25}>Files</Resizable.Panel>
 *     <Resizable.Handle />
 *     <Resizable.Panel>
 *         <Resizable direction="vertical">
 *             <Resizable.Panel>Editor</Resizable.Panel>
 *             <Resizable.Handle />
 *             <Resizable.Panel defaultSize={30} collapsible>Terminal</Resizable.Panel>
 *         </Resizable>
 *     </Resizable.Panel>
 * </Resizable>
 */
function Resizable({
    direction = "horizontal",
    layout: controlledLayout,
    defaultLayout,
    onLayoutChange,
    onLayoutChanged,
    autoSaveId,
    storage,
    apiRef,
    className,
    ref,
    children,
    ...props
}: ResizableProps) {
    const [store] = useState(() => createGroupStore());
    const element = useRef<HTMLDivElement | null>(null);
    const setRefs = useMemo(() => mergeRefs<HTMLDivElement>(element, ref), [ref]);

    // The latest props, read by listeners that outlive a render.
    const latest = useRef({ controlledLayout, onLayoutChange, onLayoutChanged, autoSaveId, storage });
    useLayoutEffect(() => {
        latest.current = { controlledLayout, onLayoutChange, onLayoutChanged, autoSaveId, storage };
    });

    const seed = controlledLayout ?? defaultLayout;

    useLayoutEffect(() => {
        store.setOptions({
            seed: () => seed,
            restore: (ids) => {
                const { autoSaveId: id, storage: custom } = latest.current;
                return id ? readSaved(custom ?? defaultStorage(), id, ids) : undefined;
            },
        });
    });

    useLayoutEffect(() => {
        store.attach(element.current, direction);
    }, [store, direction]);

    useImperativeHandle(apiRef, () => createGroupApi(store), [store]);

    // Resizing the group itself: percent panels scale, pixel limits and pixel-keeping panels are re-applied.
    useEffect(() => {
        const group = element.current;
        if (!group || typeof ResizeObserver === "undefined") return;

        const observer = new ResizeObserver(() => store.remeasure());
        observer.observe(group);

        return () => observer.disconnect();
    }, [store]);

    // Live callback: once per frame at most, however fast the pointer moves.
    useEffect(() => {
        let frame = 0;

        const stop = store.subscribeChange(() => {
            if (frame) return;

            frame = requestAnimationFrame(() => {
                frame = 0;
                callSafely(latest.current.onLayoutChange, store.getLayout());
            });
        });

        return () => {
            stop();
            cancelAnimationFrame(frame);
        };
    }, [store]);

    // Finished changes: callback, saving, and settling a controlled layout.
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;

        const stop = store.subscribeCommit(() => {
            const record = store.getCommittedLayout();
            const { onLayoutChanged: callback, autoSaveId: id, storage: custom, controlledLayout: controlled } = latest.current;

            // Saving and settling happen even if the callback throws.
            callSafely(callback, record);
            if (id) writeSaved(custom ?? defaultStorage(), id, store.getPanelIds(), record);

            if (controlled) {
                // The parent has had its chance to take the new layout. If it didn't, go back to its value.
                clearTimeout(timer);
                timer = setTimeout(() => {
                    const wanted = latest.current.controlledLayout;
                    if (wanted && !sameLayout(Object.values(wanted), Object.values(store.getLayout()))) {
                        store.setLayout(wanted, { commit: false });
                    }
                }, 0);
            }
        });

        return () => {
            stop();
            clearTimeout(timer);
        };
    }, [store]);

    // A controlled layout that changes from outside.
    useLayoutEffect(() => {
        if (!controlledLayout || store.isDragging()) return;

        const current = store.getLayout();
        const keys = Object.keys(controlledLayout);

        if (keys.length > 0 && keys.every((key) => key in current) && !sameLayout(keys.map((key) => controlledLayout[key] ?? 0), keys.map((key) => current[key] ?? 0))) {
            store.setLayout(controlledLayout, { commit: false });
        }
    }, [store, controlledLayout]);

    useEffect(() => () => store.destroy(), [store]);

    const context = useMemo(() => ({ store, direction, seed }), [store, direction, seed]);

    return (
        <ResizableGroupContext value={context}>
            <div
                data-slot="resizable"
                {...props}
                ref={setRefs}
                data-panel-group=""
                data-direction={direction}
                className={cn(GROUP_CLASSES, className)}
            >
                {children}
            </div>
        </ResizableGroupContext>
    );
}

Resizable.displayName = "Resizable";

/* -------------------------------------------------------------------------- */
/*  Resizable.Panel                                                           */
/* -------------------------------------------------------------------------- */

export interface ResizablePanelProps extends Omit<ComponentProps<"div">, "onResize"> {
    /**
     * The panel's name in layouts, saved layouts and the API. Give one to any
     * panel you save, address from code, or add and remove conditionally.
     *
     * @default a generated id
     */
    id?: string;

    /**
     * Starting size: a percentage, or `"240px"`, `"15rem"`. Panels without one
     * share what is left equally. Pixel sizes need the group measured, so
     * give every panel a percentage to render the right layout on the server.
     */
    defaultSize?: ResizableSize;

    /** Smallest size: a percentage, or `"200px"`, `"12rem"`. @default 0 */
    minSize?: ResizableSize;

    /** Largest size, same units. @default 100 */
    maxSize?: ResizableSize;

    /**
     * Let it collapse. Dragging it past halfway to `collapsedSize` snaps it
     * shut, and a collapsed panel snaps open the same way. Also enables
     * Enter on its handle, double-click, and `collapse()`.
     *
     * @default false
     */
    collapsible?: boolean;

    /** The size when collapsed: `0` hides it, a larger value keeps a rail. @default 0 */
    collapsedSize?: ResizableSize;

    /** Start collapsed. Needs `collapsible`. @default false */
    defaultCollapsed?: boolean;

    /**
     * When the group is resized, keep this panel the same number of pixels and
     * let the others take the difference, like a sidebar in an editor.
     * Otherwise it scales with the group.
     *
     * @default false
     */
    keepPixelSize?: boolean;

    /** Size changed, in percent. Not called for the starting layout. */
    onResize?: (size: number, previousSize: number) => void;

    /** It collapsed, by any means. */
    onCollapse?: () => void;

    /** It opened from collapsed, by any means. */
    onExpand?: () => void;

    /** Render your own element instead of a `<div>`; it gets the size and ref. */
    asChild?: boolean;
}

/**
 * A resizable region. Needs a size to fill, so put it in a container with a
 * height (and a width). Panels scroll their own content by default.
 *
 * Style hooks: `data-slot="resizable-panel"`, `data-collapsed` when collapsed, and `data-panel-id`.
 * A fully collapsed panel is `inert`, so it can't be tabbed into.
 *
 * @example
 * <Resizable.Panel id="sidebar" defaultSize={20} minSize="14rem" maxSize={40} collapsible>
 *     <Sidebar />
 * </Resizable.Panel>
 */
function ResizablePanel({
    id: idProp,
    defaultSize,
    minSize,
    maxSize,
    collapsible = false,
    collapsedSize,
    defaultCollapsed = false,
    keepPixelSize = false,
    onResize,
    onCollapse,
    onExpand,
    asChild = false,
    className,
    style,
    ref,
    children,
    ...props
}: ResizablePanelProps) {
    const { store, seed } = useGroupContext("Resizable.Panel");
    const generated = useId();
    const id = idProp ?? generated;

    const element = useRef<HTMLElement | null>(null);
    const setRefs = useMemo(() => mergeRefs<HTMLElement>(element, ref as Ref<HTMLElement>), [ref]);
    const callbacks = useRef<PanelCallbacks>({});
    const entry = useRef<PanelEntry | null>(null);

    useLayoutEffect(() => {
        callbacks.current = { onResize, onCollapse, onExpand };
    });

    useLayoutEffect(() => {
        const node = element.current;
        if (!node) return;

        const registered: PanelEntry = {
            id,
            element: node,
            spec: { minSize, maxSize, collapsible, collapsedSize },
            keepPixelSize,
            defaultSize,
            defaultCollapsed,
            callbacks,
        };
        if (store.getPanelIds().includes(id)) {
            warnOnce(`<Resizable.Panel>: two panels in one group have the id "${id}". Ids must be unique.`);
        }

        entry.current = registered;

        const unregister = store.registerPanel(registered);

        return () => {
            entry.current = null;
            unregister();
        };
        // The panel is (re)registered only when its identity changes; limits are updated below.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [store, id]);

    useLayoutEffect(() => {
        const registered = entry.current;
        if (!registered) return;

        registered.spec = { minSize, maxSize, collapsible, collapsedSize };
        registered.keepPixelSize = keepPixelSize;
        registered.defaultSize = defaultSize;
        store.refresh();
    }, [store, minSize, maxSize, collapsible, collapsedSize, keepPixelSize, defaultSize]);

    // Before the panel registers (the server, the first render) the size can only come from props.
    const known = store.getSize(id) !== undefined;
    const fallback = defaultCollapsed ? 0 : (seed?.[id] ?? (typeof defaultSize === "number" ? defaultSize : undefined));
    const collapsedNow = known ? store.isCollapsed(id) : defaultCollapsed;

    const shared = {
        "data-slot": "resizable-panel",
        ...props,
        id: generated,
        "data-panel": "",
        "data-panel-id": id,
        "data-collapsed": collapsedNow || undefined,
        className: cn(PANEL_CLASSES, className),
        style: { ...style, flex: store.getFlex(id, fallback) } as CSSProperties,
    };

    if (asChild) {
        return (
            <ResizablePanelContext value={{ id }}>
                <Slot {...shared} ref={setRefs}>
                    {children}
                </Slot>
            </ResizablePanelContext>
        );
    }

    return (
        <ResizablePanelContext value={{ id }}>
            <div {...shared} ref={setRefs as Ref<HTMLDivElement>}>
                {children}
            </div>
        </ResizablePanelContext>
    );
}

ResizablePanel.displayName = "Resizable.Panel";

/* -------------------------------------------------------------------------- */
/*  Resizable.Handle                                                          */
/* -------------------------------------------------------------------------- */

export interface ResizableHandleProps extends Omit<ComponentProps<"div">, "role" | "tabIndex"> {
    /** Ignore the pointer and the keyboard. @default false */
    disabled?: boolean;

    /** Show a small grip in the middle of the handle. @default false */
    withGrip?: boolean;

    /** How far an arrow key moves it, in percent. Shift moves five times as far. @default 5 */
    step?: number;

    /**
     * What a double-click does: `"reset"` returns the layout to its starting
     * sizes, `"toggle"` collapses or opens the neighbouring collapsible panel.
     * `false` turns it off.
     *
     * @default "reset"
     */
    doubleClick?: "reset" | "toggle" | false;

    /** Called when a drag starts and ends. */
    onDragging?: (dragging: boolean) => void;

    /** Render your own element instead of a `<div>`. It gets the role, the keyboard and the drag. */
    asChild?: boolean;
}

/**
 * The bar between two panels. It is a focusable `separator` (the ARIA window
 * splitter pattern): `aria-valuenow` is the size of the panel before it.
 *
 * Keyboard: the arrows along the group's axis move it (reversed in right-to-left
 * layouts), Shift for bigger steps, Home and End push it as far as it goes,
 * Enter collapses or opens the neighbouring collapsible panel, and Escape
 * during a drag puts everything back.
 *
 * Unstyled: it has no width, colour or cursor of its own, only a hit area wider than it is (an invisible pseudo-element).
 * Style hooks: `data-slot="resizable-handle"` (`resizable-grip` for the grip of `withGrip`), `data-dragging`,
 * `data-disabled`, `data-direction`.
 *
 * @example
 * <Resizable.Handle withGrip className="data-[direction=horizontal]:w-px bg-zinc-200 hover:bg-blue-500" />
 */
function ResizableHandle({
    disabled = false,
    withGrip = false,
    step = 5,
    doubleClick = "reset",
    onDragging,
    asChild = false,
    className,
    onPointerDown,
    onKeyDown,
    onDoubleClick,
    ref,
    children,
    ...props
}: ResizableHandleProps) {
    const { store, direction } = useGroupContext("Resizable.Handle");
    const element = useRef<HTMLElement | null>(null);
    const setRefs = useMemo(() => mergeRefs<HTMLElement>(element, ref as Ref<HTMLElement>), [ref]);

    useLayoutEffect(() => {
        const node = element.current;
        return node ? store.registerHandle(node) : undefined;
    }, [store]);

    // The pointer drag: capture, the page lock, Escape, and ending cleanly (also if the handle
    // unmounts mid-drag) are `useDrag`'s. The store only resizes.
    const horizontal = direction === "horizontal";

    const drag = useDrag({
        disabled,
        // The handle's distance is the panels' to share out: it is not a thing that is moved, and has no area.
        bounds: false,
        cursor: horizontal ? "col-resize" : "row-resize",
        onStart: ({ element: handle }) => {
            if (!store.beginDrag(handle)) return false;

            callSafely(onDragging, true);
        },
        onMove: ({ dx, dy }) => store.dragBy(horizontal ? dx : dy),
        onEnd: ({ cancelled }) => {
            store.endDrag(cancelled);
            callSafely(onDragging, false);
        },
    });

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || disabled) return;

        const handle = event.currentTarget;

        const along = horizontal ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
        const rtl = horizontal && getComputedStyle(handle).direction === "rtl";
        const size = step * (event.shiftKey ? 5 : 1);

        if (event.key === along[0]) store.nudge(handle, rtl ? size : -size);
        else if (event.key === along[1]) store.nudge(handle, rtl ? -size : size);
        else if (event.key === "Home") store.nudge(handle, rtl ? 100 : -100);
        else if (event.key === "End") store.nudge(handle, rtl ? -100 : 100);
        else if (event.key === "Enter") store.toggleAround(handle);
        else return;

        event.preventDefault();
    };

    const shared = {
        "data-slot": "resizable-handle",
        ...props,
        role: "separator",
        tabIndex: disabled ? -1 : 0,
        "aria-orientation": (horizontal ? "vertical" : "horizontal") as "vertical" | "horizontal",
        "aria-disabled": disabled || undefined,
        "data-panel-handle": "",
        "data-direction": direction,
        "data-disabled": disabled || undefined,
        className: cn(HANDLE_CLASSES, className),
        onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
            onPointerDown?.(event);
            drag.props.onPointerDown(event);
        },
        onKeyDown: handleKeyDown,
        onDoubleClick: (event: MouseEvent<HTMLDivElement>) => {
            onDoubleClick?.(event);
            if (event.defaultPrevented || disabled || doubleClick === false) return;

            if (doubleClick === "toggle") store.toggleAround(event.currentTarget);
            else store.reset();
        },
    };

    const grip: ReactNode = withGrip ? (
        <div data-slot="resizable-grip" data-direction={direction} aria-hidden="true">
            {direction === "horizontal" ? <GripVertical /> : <GripHorizontal />}
        </div>
    ) : null;

    if (asChild) {
        return (
            <Slot {...shared} ref={setRefs}>
                {children}
            </Slot>
        );
    }

    return (
        <div {...shared} ref={setRefs as Ref<HTMLDivElement>}>
            {children ?? grip}
        </div>
    );
}

ResizableHandle.displayName = "Resizable.Handle";

Resizable.Panel = ResizablePanel;
Resizable.Handle = ResizableHandle;

export { Resizable, ResizablePanel, ResizableHandle };

export { createGroupStore } from "@/components/ui/resizable/resizable.store";
export {
    initialLayout,
    normalizeLayout,
    resizeByDelta,
    resolveSize,
    setPanelSize,
} from "@/components/ui/resizable/resizable.tools";
