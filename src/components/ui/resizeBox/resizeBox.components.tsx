// @docs-page
"use client";

import {
    Children,
    cloneElement,
    isValidElement,
    useCallback,
    useEffect,
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type ComponentProps,
    type ElementType,
    type HTMLAttributes,
    type KeyboardEvent,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";

import { cn } from "@/lib/tools/cn.tools";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";
import { Slot } from "@/components/ui/slot/slot.components";
import { useControllableState } from "@/hooks/useControllableState.hooks";
import { useDrag } from "@/hooks/useDrag.hooks";
import {
    ResizeBoxContext,
    useResizeBox,
    useResizeBoxContext,
    type ResizeBoxApi,
    type ResizeBoxContextValue,
} from "@/components/ui/resizeBox/resizeBox.contexts";
import {
    createBoxStore,
    type BoxContainment,
    type ResizeInfo,
} from "@/components/ui/resizeBox/resizeBox.store";
import {
    ALL_HANDLES,
    HANDLE_CURSORS,
    sanitizeBoxSize,
    type BoxHandlePosition,
    type BoxLimitSpec,
    type BoxSize,
} from "@/components/ui/resizeBox/resizeBox.tools";

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

/*
 * Only what the behaviour needs. `relative` anchors the handles, and `box-border` makes the size you give (and the one
 * that is measured) the whole box, border included. Colours, cursors and how a handle looks are yours.
 */
const ROOT_CLASSES = "relative box-border";

/*
 * A handle sits on its edge or corner, above the content, takes no touch scrolling and no text selection, and a
 * disabled one lets the pointer through. The edge handles stop 1rem short of the corners, so the corner handles win there.
 */
const HANDLE_BASE = "absolute z-10 touch-none select-none data-disabled:pointer-events-none";

const HANDLE_CLASSES: Record<BoxHandlePosition, string> = {
    e: "inset-y-4 right-0 w-2",
    w: "inset-y-4 left-0 w-2",
    n: "inset-x-4 top-0 h-2",
    s: "inset-x-4 bottom-0 h-2",
    ne: "right-0 top-0 size-4",
    nw: "left-0 top-0 size-4",
    se: "bottom-0 right-0 size-4",
    sw: "bottom-0 left-0 size-4",
};

/*
 * The size readout is in the middle of the box, shows only while resizing (`data-show`), and never takes a press.
 * What it looks like is yours.
 */
const READOUT_CLASSES =
    "pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 opacity-0 data-show:opacity-100";

const DEFAULT_HANDLES: readonly BoxHandlePosition[] = ["e", "s", "se"];

const LABELS: Record<BoxHandlePosition, string> = {
    e: "Resize width",
    w: "Resize width",
    n: "Resize height",
    s: "Resize height",
    ne: "Resize",
    nw: "Resize",
    se: "Resize",
    sw: "Resize",
};

/* -------------------------------------------------------------------------- */
/*  Storage                                                                   */
/* -------------------------------------------------------------------------- */

/** Where `autoSaveId` keeps the size: anything shaped like `localStorage`. */
export interface ResizeBoxStorage {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
}

const STORAGE_PREFIX = "resizebox:";

function defaultStorage(): ResizeBoxStorage | undefined {
    try {
        return typeof localStorage === "undefined" ? undefined : localStorage;
    } catch {
        // Blocked (private mode, sandboxed iframe).
        return undefined;
    }
}

function readSaved(id: string, storage: ResizeBoxStorage | undefined): BoxSize | undefined {
    try {
        const raw = (storage ?? defaultStorage())?.getItem(STORAGE_PREFIX + id);
        return raw ? sanitizeBoxSize(JSON.parse(raw)) : undefined;
    } catch {
        return undefined;
    }
}

function writeSaved(id: string, size: BoxSize | undefined, storage: ResizeBoxStorage | undefined) {
    try {
        (storage ?? defaultStorage())?.setItem(STORAGE_PREFIX + id, JSON.stringify(size ?? {}));
    } catch {
        // Full or blocked: the size just is not remembered.
    }
}

/* -------------------------------------------------------------------------- */
/*  ResizeBox                                                                 */
/* -------------------------------------------------------------------------- */

export interface ResizeBoxProps extends Omit<ComponentProps<"div">, "defaultValue"> {
    /**
     * The fixed size, in px (controlled). An axis you leave out is `auto`.
     * Pair it with `onSizeChangeEnd`. Omit it to let the box keep its own.
     */
    size?: BoxSize;

    /** The size to start with when uncontrolled, and what a double-click resets to. @default content size */
    defaultSize?: BoxSize;

    /**
     * Runs while resizing, at most once per frame. Use it to keep something
     * else in step. For state, prefer `onSizeChangeEnd`: it runs once.
     */
    onSizeChange?: (size: BoxSize, info: ResizeInfo) => void;

    /** Runs when the size is final: the pointer is released, a key is pressed, or `setSize` is called. */
    onSizeChangeEnd?: (size: BoxSize) => void;

    /** A drag or key press begins. */
    onResizeStart?: (info: ResizeInfo) => void;

    /** A drag or key press ends, even if it changed nothing. Escape ends it with the size it started from. */
    onResizeEnd?: (size: BoxSize, info: ResizeInfo) => void;

    /**
     * Smallest size. Numbers are px; strings take `px`, `%` (of the parent),
     * `rem`, `em`, `vw` and `vh`.
     *
     * @example { width: 240, height: "10rem" }
     */
    minSize?: BoxLimitSpec;

    /** Largest size. Same units as `minSize`. @default no limit */
    maxSize?: BoxLimitSpec;

    /**
     * Where the handles are. `"all"` is the four edges and four corners,
     * `false` none (render your own `ResizeBox.Handle`s).
     *
     * The west and north sides grow towards the handle, so the box has to be
     * anchored on the opposite side (`ml-auto`, `right-0`...) for that edge to
     * follow the pointer.
     *
     * @default ["e", "s", "se"]
     */
    handles?: readonly BoxHandlePosition[] | "all" | false;

    /** Draw a grip on the bottom-right corner handle. @default true */
    withGrip?: boolean;

    /** Round the size to a grid: one number for both axes, or one per axis, in px. @default no grid */
    snap?: number | { width?: number; height?: number };

    /** Keep this width / height ratio (`16 / 9`). Every handle then moves both axes. @default free */
    aspectRatio?: number;

    /** Holding Shift while dragging keeps the proportions the box had when the drag began. @default true */
    lockAspectWithShift?: boolean;

    /**
     * Do not grow beyond the parent's edges, or the window's.
     * Looks at the handle's own side: a box can still be shrunk and moved.
     *
     * @default false
     */
    containment?: BoxContainment;

    /** Arrow key step in px; Shift moves five times as far. @default 10 */
    step?: number;

    /** What double-clicking a handle (or pressing Enter on it) does. @default "reset" */
    doubleClick?: "reset" | false;

    /** Show the size in the middle while resizing. @default false */
    showSize?: boolean;

    /** Turn all handles off. @default false */
    disabled?: boolean;

    /**
     * Remember the size in `localStorage` under this name and restore it on
     * the next visit. Uncontrolled boxes only. Restoring it runs `onSizeChangeEnd`.
     *
     * @default not saved
     */
    autoSaveId?: string;

    /** Where `autoSaveId` saves. @default localStorage */
    storage?: ResizeBoxStorage;

    /** Imperative control: `getSize`, `setSize`, `reset`. */
    apiRef?: Ref<ResizeBoxApi>;

    /** Render as the one child element instead of a `<div>`. Handles are added inside it. @default false */
    asChild?: boolean;
}

/**
 * A box the user can resize: edge and corner handles, drag, keyboard and touch,
 * with limits, grid, aspect ratio and containment.
 *
 * The size changes through the element's inline style while dragging, so the
 * box's children are not re-rendered per pointer move.
 *
 * Unstyled: the box is `position: relative` and border-box, and the handles are placed on its edges, with no colour,
 * cursor or hover look. Style hooks: `data-slot="resize-box"`, `"resize-box-handle"` (with `data-handle` = its
 * position, and `data-dragging` while it is pulled), `"resize-box-grip"` and `"resize-box-readout"` (`data-show`
 * while resizing); the box has `data-resizing` during a drag and `data-disabled`.
 *
 * @example
 * <ResizeBox
 *     defaultSize={{ width: 320, height: 200 }}
 *     minSize={{ width: 160, height: 100 }}
 *     onSizeChangeEnd={(size) => save(size)}
 *     className="rounded-lg border border-zinc-300"
 * >
 *     <Editor />
 * </ResizeBox>
 *
 * @example
 * // A right-anchored side panel that grows to the left.
 * <ResizeBox handles={["w"]} defaultSize={{ width: 360 }} minSize={{ width: 240 }} className="ml-auto h-full" />
 */
function ResizeBox({
    size,
    defaultSize,
    onSizeChange,
    onSizeChangeEnd,
    onResizeStart,
    onResizeEnd,
    minSize,
    maxSize,
    handles = DEFAULT_HANDLES,
    withGrip = true,
    snap,
    aspectRatio,
    lockAspectWithShift = true,
    containment = false,
    step = 10,
    doubleClick = "reset",
    showSize = false,
    disabled = false,
    autoSaveId,
    storage,
    apiRef,
    asChild = false,
    id: idProp,
    className,
    style,
    children,
    ref,
    ...rest
}: ResizeBoxProps) {
    const [store] = useState(createBoxStore);
    const generatedId = useId();
    // With `asChild`, the child's own id is the box's id.
    const childId = asChild && isValidElement(children) ? (children.props as { id?: string }).id : undefined;
    const id = idProp ?? childId ?? generatedId;

    const handleEnd = useCallback(
        (next: BoxSize | undefined) => {
            if (autoSaveId) writeSaved(autoSaveId, next, storage);
            onSizeChangeEnd?.(next ?? {});
        },
        [autoSaveId, storage, onSizeChangeEnd],
    );

    const [value, setValue] = useControllableState<BoxSize | undefined>({
        value: size,
        defaultValue: defaultSize,
        onChange: handleEnd,
    });

    // The store gets the latest of everything after each render, before paint.
    useLayoutEffect(() => {
        store.setOptions({
            minSize,
            maxSize,
            containment,
            snap,
            aspectRatio,
            lockAspectWithShift,
            step,
            defaultSize,
            disabled,
            onSizeChange,
            commit: setValue,
            onResizeStart,
            onResizeEnd,
        });
        store.setValue(value);
    });

    // A saved size comes back before the first paint.
    const restored = useRef(false);
    useLayoutEffect(() => {
        if (restored.current || !autoSaveId || size !== undefined) return;
        restored.current = true;

        const saved = readSaved(autoSaveId, storage);
        if (saved) setValue(saved);
        // Once, on mount.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useLayoutEffect(() => () => store.destroy(), [store]);

    const api = useMemo<ResizeBoxApi>(
        () => ({
            getSize: () => store.getSize(),
            setSize: (next) => store.setSize(next),
            reset: () => store.reset(),
        }),
        [store],
    );
    useImperativeHandle(apiRef, () => api, [api]);

    const context = useMemo<ResizeBoxContextValue>(
        () => ({ store, api, id, disabled, withGrip, doubleClick }),
        [store, api, id, disabled, withGrip, doubleClick],
    );

    const rootRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, (node) => store.attach(node)), [ref, store]);
    const readoutRef = useCallback((node: HTMLElement | null) => store.attachReadout(node), [store]);

    const positions = handles === "all" ? ALL_HANDLES : handles || [];
    const fixed = value?.width !== undefined || value?.height !== undefined;

    const rootStyle = {
        ...style,
        ...(value?.width !== undefined && { width: value.width, "--resize-width": `${value.width}px` }),
        ...(value?.height !== undefined && { height: value.height, "--resize-height": `${value.height}px` }),
        ...(fixed && { flexShrink: 0 }),
    };

    const extras = (
        <>
            {positions.map((position) => (
                <ResizeBoxHandle key={position} position={position} />
            ))}
            {showSize && <output ref={readoutRef} data-slot="resize-box-readout" aria-hidden="true" className={READOUT_CLASSES} />}
        </>
    );

    const rootProps = {
        "data-slot": "resize-box",
        ...rest,
        id,
        ref: rootRef,
        "data-resize-box": "",
        "data-disabled": disabled ? "" : undefined,
        className: cn(ROOT_CLASSES, className),
        style: rootStyle,
    };

    let content: ReactNode;
    if (asChild) {
        const child = Children.only(children);
        if (!isValidElement(child)) throw new Error("<ResizeBox asChild> needs exactly one React element as its child.");
        const element = child as ReactElement<{ children?: ReactNode }>;

        content = (
            <Slot {...(rootProps as HTMLAttributes<HTMLElement>)} ref={rootRef as Ref<HTMLElement>}>
                {cloneElement(element, undefined, element.props.children, extras)}
            </Slot>
        );
    } else {
        content = (
            <div {...rootProps}>
                {children}
                {extras}
            </div>
        );
    }

    return <ResizeBoxContext value={context}>{content}</ResizeBoxContext>;
}

ResizeBox.displayName = "ResizeBox";

/* -------------------------------------------------------------------------- */
/*  ResizeBox.Handle                                                          */
/* -------------------------------------------------------------------------- */

export interface ResizeBoxHandleProps extends ComponentProps<"div"> {
    /** The edge or corner this handle drags. */
    position: BoxHandlePosition;

    /** Turn this handle off. @default false */
    disabled?: boolean;

    /** Render as the one child element, for a handle of your own design. @default false */
    asChild?: boolean;
}

function Grip() {
    return (
        <svg
            data-slot="resize-box-grip"
            aria-hidden="true"
            viewBox="0 0 16 16"
            width="12"
            height="12"
            className="pointer-events-none"
            fill="currentColor"
        >
            <circle cx="12" cy="12" r="1.3" />
            <circle cx="12" cy="7.5" r="1.3" />
            <circle cx="7.5" cy="12" r="1.3" />
        </svg>
    );
}

/** Runs the caller's handler first; ours only if they did not call `preventDefault`. */
function chain<E extends { defaultPrevented: boolean }>(theirs: ((event: E) => void) | undefined, ours: (event: E) => void) {
    return (event: E) => {
        theirs?.(event);
        if (!event.defaultPrevented) ours(event);
    };
}

/**
 * One handle. `ResizeBox` renders these for its `handles` prop; render them
 * yourself (with `handles={false}`) to place or draw them differently.
 *
 * A handle is a slider to assistive technology: Arrow keys resize (Shift for
 * bigger steps), Home and End go to the limits, Enter resets, Escape cancels a drag.
 *
 * @example
 * <ResizeBox handles={false}>
 *     <ResizeBox.Handle position="se" className="size-6 rounded-full bg-blue-500" />
 * </ResizeBox>
 */
function ResizeBoxHandle({
    position,
    disabled = false,
    asChild = false,
    className,
    children,
    ref,
    onPointerDown,
    onKeyDown,
    onDoubleClick,
    ...rest
}: ResizeBoxHandleProps) {
    const { store, id, disabled: boxDisabled, withGrip, doubleClick } = useResizeBoxContext("ResizeBox.Handle");
    const inactive = disabled || boxDisabled;

    const element = useRef<HTMLDivElement | null>(null);
    useLayoutEffect(() => (element.current ? store.registerHandle(position, element.current) : undefined), [store, position]);

    const handleRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, element), [ref]);

    // The pointer drag (capture, the page lock, Escape, ending cleanly, also on unmount) is `useDrag`'s.
    // One pointer at a time: the store has a single drag, so a second finger is ignored.
    const drag = useDrag({
        disabled: inactive,
        // Sizes from where the pointer is, and moves nothing: there is no area for the handle to stay in.
        bounds: false,
        primaryOnly: true,
        cursor: HANDLE_CURSORS[position],
        onStart: ({ x, y }) => store.begin(position, x, y),
        onMove: ({ x, y, shiftKey }) => store.move(x, y, shiftKey),
        onEnd: ({ cancelled }) => store.end(cancelled),
    });

    // The store can end a drag on its own (`setSize()`, `reset()`, the box unmounting). The press is
    // still down then, so end the gesture with it: capture and the page lock go now, not on release.
    useEffect(
        () =>
            store.subscribe(() => {
                if (drag.isDragging() && store.activeHandle() !== position) drag.cancel();
            }),
        [store, position, drag],
    );

    const keys = (event: KeyboardEvent<HTMLDivElement>) => {
        if (inactive || event.altKey || event.ctrlKey || event.metaKey) return;

        let handled = false;
        if (event.key.startsWith("Arrow")) handled = store.nudge(position, event.key, event.shiftKey);
        else if (event.key === "Home") handled = store.toLimit(position, "min");
        else if (event.key === "End") handled = store.toLimit(position, "max");
        else if (event.key === "Enter" && doubleClick === "reset") {
            store.reset(position);
            handled = true;
        }

        if (handled) event.preventDefault();
    };

    const double = (_event: MouseEvent<HTMLDivElement>) => {
        if (!inactive && doubleClick === "reset") store.reset(position);
    };

    const vertical = position === "n" || position === "s";
    const horizontal = position === "e" || position === "w";

    const Comp: ElementType = asChild ? Slot : "div";

    return (
        <Comp
            data-slot="resize-box-handle"
            {...rest}
            ref={handleRef}
            role="slider"
            tabIndex={inactive ? -1 : 0}
            aria-label={rest["aria-label"] ?? LABELS[position]}
            aria-orientation={horizontal ? "horizontal" : vertical ? "vertical" : undefined}
            aria-controls={id}
            aria-disabled={inactive || undefined}
            data-handle={position}
            data-disabled={inactive ? "" : undefined}
            className={cn(HANDLE_BASE, HANDLE_CLASSES[position], className)}
            onPointerDown={chain(onPointerDown, drag.props.onPointerDown)}
            onKeyDown={chain(onKeyDown, keys)}
            onDoubleClick={chain(onDoubleClick, double)}
        >
            {children}
            {!asChild && withGrip && position === "se" && !children && <Grip />}
        </Comp>
    );
}

ResizeBoxHandle.displayName = "ResizeBox.Handle";

ResizeBox.Handle = ResizeBoxHandle;

export { ResizeBox, ResizeBoxHandle, useResizeBox };
export type { ResizeBoxApi, BoxHandlePosition, BoxLimitSpec, BoxSize, BoxContainment, ResizeInfo };
export type { MeasuredBoxSize, BoxLength } from "@/components/ui/resizeBox/resizeBox.tools";
export type { ResizeSource } from "@/components/ui/resizeBox/resizeBox.store";
export { createBoxStore } from "@/components/ui/resizeBox/resizeBox.store";
export {
    computeBoxSize,
    snapToGrid,
    resolveLength,
    ALL_HANDLES,
} from "@/components/ui/resizeBox/resizeBox.tools";
