// @docs-page
"use client";

import { GripVertical } from "lucide-react";
import {
    Children,
    isValidElement,
    useCallback,
    useId,
    useLayoutEffect,
    useMemo,
    useState,
    type ComponentProps,
    type CSSProperties,
    type ElementType,
    type FocusEvent,
    type HTMLAttributes,
    type KeyboardEvent,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";

import { cn } from "@/lib/tools/cn.tools";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";
import { Slot } from "@/components/ui/slot/slot.components";
import { useControllableState } from "@/hooks/useControllableState.hooks";
import {
    SortableContext,
    SortableItemContext,
    SortableOrderContext,
    useSortable,
    useSortableContext,
    useSortableItem,
    useSortableItemContext,
    useSortableOrder,
    type SortableContextValue,
    type SortableItemContextValue,
    type SortableOrderValue,
    type UseSortableItemResult,
    type UseSortableResult,
} from "@/components/ui/sortable/sortable.contexts";
import {
    createSortableStore,
    type SortTarget,
    type SortTargetArgs,
    type SortableDragEnd,
    type SortableDragStart,
} from "@/components/ui/sortable/sortable.store";
import {
    DEFAULT_MESSAGES,
    keyMove,
    uniqueOrder,
    type SortChange,
    type SortOrientation,
    type SortSource,
    type SortableMessages,
} from "@/components/ui/sortable/sortable.tools";
import type { DragAxis, DragBounds } from "@/lib/tools/drag.tools";

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Only what the drag needs: an item is positioned (so `z-index` applies) and sits above its neighbours while it moves
 * or settles, and its touch handling follows what starts the drag (the whole item, or only its handle).
 */
const ITEM_CLASSES =
    "relative touch-none data-dragging:z-10 data-settling:z-10 " +
    "data-has-handle:touch-auto data-disabled:touch-auto";

/** A handle starts the drag by touch too. */
const HANDLE_CLASSES = "touch-none";

/** Where a press starts something else: a link, a field, a button. Add `data-sortable-ignore` to anything more. */
const INTERACTIVE =
    "a[href],button,input,select,textarea,summary,label,[contenteditable]:not([contenteditable='false']),[data-sortable-ignore]";

const EMPTY: readonly string[] = [];

/* -------------------------------------------------------------------------- */
/*  Sortable                                                                  */
/* -------------------------------------------------------------------------- */

export type SortStartEvent = SortableDragStart;
export type SortEndEvent = SortableDragEnd;

export interface SortableProps extends Omit<ComponentProps<"div">, "defaultValue" | "children" | "onDragStart" | "onDragEnd"> {
    /**
     * The order of the items: the `value` of each `<Sortable.Item>`, first to last. Controlled. It changes live
     * while an item is dragged; pair it with `onValueChange`.
     */
    value?: readonly string[];

    /** The order to start with, when uncontrolled. @default [] */
    defaultValue?: readonly string[];

    /**
     * The order should change. It runs on every step of a drag (each time the item takes another place), not once
     * at the end: use `onSortEnd` to save. A controlled list that doesn't update `value` simply stays as it was.
     */
    onValueChange?: (next: string[], change: SortChange) => void;

    /** A drag, or a pick-up with the keyboard, begins. */
    onSortStart?: (event: SortStartEvent) => void;

    /** It ends, even if nothing moved. `cancelled` is Escape (or the browser): the order has been put back. */
    onSortEnd?: (event: SortEndEvent) => void;

    /**
     * Which arrow keys move a picked-up item: `"vertical"` is up and down, `"horizontal"` left and right (and
     * flipped in right-to-left text), `"both"` all four. The pointer doesn't care: it works in any layout.
     *
     * @default "both"
     */
    orientation?: SortOrientation;

    /** Nothing can be moved. @default false */
    disabled?: boolean;

    /**
     * How far, in px, the pointer must move before a press becomes a drag. Until then it is a click (and a link
     * or a button in the item keeps working). @default 4
     */
    threshold?: number;

    /** Hold the dragged item to one axis. @default free */
    axis?: DragAxis;

    /**
     * Keep the dragged item inside an area: an element (or a ref to one), a rectangle, `"parent"` or `"viewport"`.
     * Same as `bounds` of `useDrag`.
     *
     * Whatever you give, the item also stays inside the scrollable area of the nearest ancestor that clips it (the
     * page if none does): a dragged item that is moved with `translate` counts towards that area, so one dragged past
     * the end of a scrolling row would give the row a scrollbar, and make it longer for as long as the pointer stayed
     * there. That is `"scroll"`, which is what you get when you leave this out. Pass `false` to let it leave.
     *
     * @default "scroll"
     */
    bounds?: DragBounds | false;

    /**
     * Slide the other items to their new places, and the dragged one home when it is dropped. Always off for
     * people who ask for less motion. @default true
     */
    animate?: boolean;

    /** How long that takes, in ms. @default 200 */
    duration?: number;

    /** Scroll the page or a scrolling parent when the pointer is near its edge. @default true */
    autoScroll?: boolean;

    /**
     * Decide yourself which item the dragged one takes the place of, for a layout the default can't read. Called on
     * each pointer move: return an id, or `null` to leave things as they are.
     *
     * By default it is the item under the pointer, once the pointer is past the middle of it, so the dragged item
     * swaps places with a neighbour that is any size and in any direction: a column, a row or a wrapping grid.
     */
    getTarget?: SortTarget;

    /** What screen readers are told. Define it outside the component, or memoize it. Any part can be replaced. */
    messages?: Partial<SortableMessages>;

    /**
     * What is inside: the items, or a function of the order that returns them. Use the function when uncontrolled,
     * for the items to be rendered in the new order.
     */
    children?: ReactNode | ((order: readonly string[]) => ReactNode);

    /** Render as the one child element (a `<ul>`, a `<ol>`) instead of a `<div>`. @default false */
    asChild?: boolean;
}

/**
 * A list, grid, row, or any other arrangement of items that can be put in a new order by dragging, or with the
 * keyboard. It knows nothing about the layout. Style the list and the items however you like (a column, a row, a
 * wrapping grid) and it works out what is under the pointer.
 *
 * The order is the `value`: the ids of the items, as strings. Render the items in that order yourself, which is
 * what makes it work with anything: the DOM, the CSS and your data are all in the new order together.
 *
 * Each item gets `--sortable-index` and `--sortable-count` (for styles that depend on its place),
 * `data-dragging` while it is moved, `data-settling` while it goes home, and the list gets `data-sorting`.
 *
 * Unstyled: the list and its items carry no look (not even a grab cursor or a focus ring). Style hooks:
 * `data-slot` (`sortable` on the list, `sortable-item`, `sortable-handle` and `sortable-handle-icon`),
 * `data-orientation` and `data-disabled` on the list, and on an item `data-dragging`, `data-settling`,
 * `data-disabled`, `data-has-handle` and `data-index`.
 *
 * Dragging a whole item blocks scrolling by touch on it. If a list must scroll with a finger, add a
 * `<Sortable.Handle>` to each item: only the handle then starts a drag.
 *
 * @example
 * // Controlled.
 * const [tasks, setTasks] = useState(["write", "test", "ship"]);
 *
 * <Sortable value={tasks} onValueChange={setTasks} className="flex flex-col gap-2">
 *     {tasks.map((task) => (
 *         <Sortable.Item key={task} value={task} className="rounded-lg border bg-white p-3">
 *             {task}
 *         </Sortable.Item>
 *     ))}
 * </Sortable>
 *
 * @example
 * // Uncontrolled, with a handle, saving when it's dropped.
 * <Sortable defaultValue={ids} onSortEnd={({ cancelled, value }) => !cancelled && save(value)}>
 *     {(order) =>
 *         order.map((id) => (
 *             <Sortable.Item key={id} value={id} className="flex items-center gap-2">
 *                 <Sortable.Handle />
 *                 {titles[id]}
 *             </Sortable.Item>
 *         ))
 *     }
 * </Sortable>
 */
function Sortable({
    value: valueProp,
    defaultValue,
    onValueChange,
    onSortStart,
    onSortEnd,
    orientation = "both",
    disabled = false,
    threshold = 4,
    axis,
    bounds,
    animate = true,
    duration = 200,
    autoScroll = true,
    getTarget,
    messages,
    asChild = false,
    className,
    style,
    children,
    ref,
    ...rest
}: SortableProps) {
    const [store] = useState(createSortableStore);
    const instructionsId = useId();

    const [value, setValue] = useControllableState<readonly string[]>({
        value: valueProp,
        defaultValue: defaultValue ?? EMPTY,
    });

    const order = useMemo(() => uniqueOrder(value), [value]);
    const orderValue = useMemo<SortableOrderValue>(
        () => ({ order, indexes: new Map(order.map((id, index) => [id, index])) }),
        [order],
    );

    // A new order is about to be drawn: note where everything is, to slide it from there. Idempotent, so
    // renders that React repeats or throws away do no harm.
    store.willChange(order);

    const resolved = useMemo<SortableMessages>(
        () => ({ ...DEFAULT_MESSAGES, ...messages }),
        // The parts, not the object: an inline `messages` must not re-render every item each time.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [
            messages?.instructions,
            messages?.roleDescription,
            messages?.handleLabel,
            messages?.pickedUp,
            messages?.moved,
            messages?.dropped,
            messages?.cancelled,
        ],
    );

    // The store gets the latest of everything after each render, before paint.
    useLayoutEffect(() => {
        store.setOptions({
            orientation,
            threshold,
            axis,
            bounds,
            animate,
            duration,
            autoScroll,
            getTarget,
            messages: resolved,
            onReorder: (next, change) => {
                setValue(next);
                onValueChange?.(next, change);
            },
            onDragStart: onSortStart,
            onDragEnd: onSortEnd,
        });
        store.committed(order);
    });

    // Switching the whole list off mid-drag puts the item back.
    useLayoutEffect(() => {
        if (disabled) store.stop();
    }, [store, disabled]);

    useLayoutEffect(() => () => store.destroy(), [store]);

    const context = useMemo<SortableContextValue>(
        () => ({ store, instructionsId, disabled, orientation, messages: resolved }),
        [store, instructionsId, disabled, orientation, resolved],
    );

    const rootRef = useMemo(() => mergeRefs<HTMLElement>(ref, (node) => store.attachRoot(node)), [ref, store]);
    const liveRef = useCallback((node: HTMLElement | null) => store.attachLive(node), [store]);

    const content = typeof children === "function" ? children(order) : children;

    // `<ul>` and `<ol>` are lists already.
    const native =
        asChild && isValidElement(content) && (content.type === "ul" || content.type === "ol");

    const rootProps = {
        "data-slot": "sortable",
        ...rest,
        ref: rootRef,
        role: rest.role ?? (native ? undefined : "list"),
        "data-sortable": "",
        "data-orientation": orientation,
        "data-disabled": disabled ? "" : undefined,
        className,
        style,
    };

    let list: ReactNode;
    if (asChild) {
        const child = Children.only(content);
        if (!isValidElement(child)) throw new Error("<Sortable asChild> needs exactly one React element as its child.");

        list = (
            <Slot {...(rootProps as HTMLAttributes<HTMLElement>)} ref={rootRef as Ref<HTMLElement>}>
                {child}
            </Slot>
        );
    } else {
        list = <div {...rootProps}>{content}</div>;
    }

    return (
        <SortableContext value={context}>
            <SortableOrderContext value={orderValue}>
                {list}
                <span data-slot="sortable-instructions" id={instructionsId} hidden>
                    {resolved.instructions}
                </span>
                <div data-slot="sortable-status" ref={liveRef} role="status" aria-live="assertive" aria-atomic="true" className="sr-only" />
            </SortableOrderContext>
        </SortableContext>
    );
}

Sortable.displayName = "Sortable";

/* -------------------------------------------------------------------------- */
/*  Sortable.Item                                                             */
/* -------------------------------------------------------------------------- */

export interface SortableItemProps extends Omit<ComponentProps<"div">, "value"> {
    /** This item's id: a string that is in the list's `value`, and the `key` you give React. */
    value: string;

    /** This item can't be picked up (the others can still be moved past it). @default false */
    disabled?: boolean;

    /** What screen readers call it, when it is moved. @default its text */
    label?: string;

    /** Render as the one child element (an `<li>`) instead of a `<div>`. @default false */
    asChild?: boolean;
}

/** Runs the caller's handler first; ours only if they did not call `preventDefault`. */
function chain<E extends { defaultPrevented: boolean }>(theirs: ((event: E) => void) | undefined, ours: (event: E) => void) {
    return (event: E) => {
        theirs?.(event);
        if (!event.defaultPrevented) ours(event);
    };
}

/**
 * One thing in the list. Drag it, or focus it and press Space to pick it up, the arrow keys to move it, Space
 * to drop it and Escape to put it back.
 *
 * Links, buttons and fields inside it keep working (a press on them is not a drag); mark anything else that
 * should with `data-sortable-ignore`. With a `<Sortable.Handle>` inside, the item can only be dragged by that.
 *
 * An item that moves with `translate` of its own, or `transition: all`, loses it for the length of a drag:
 * the item is being placed with `translate`.
 *
 * @example
 * <Sortable.Item value="a" className="rounded-lg border p-3 data-dragging:shadow-lg">A</Sortable.Item>
 *
 * @example
 * // Your own element.
 * <Sortable.Item value="a" asChild>
 *     <li className="rounded border p-2">A</li>
 * </Sortable.Item>
 */
function SortableItem({
    value: id,
    disabled = false,
    label,
    asChild = false,
    className,
    style,
    children,
    tabIndex,
    ref,
    onPointerDown,
    onKeyDown,
    onBlur,
    ...rest
}: SortableItemProps) {
    const { store, instructionsId, disabled: listDisabled, orientation, messages } = useSortableContext("Sortable.Item");
    const { order, indexes } = useSortableOrder("Sortable.Item");

    const index = indexes.get(id) ?? -1;
    const inactive = disabled || listDisabled || index < 0;

    // How many handles this item has. With one, the handle is what is dragged, not the item.
    const [handles, setHandles] = useState(0);
    const hasHandle = handles > 0;

    const registerHandle = useCallback(
        (handle: HTMLElement | null) => {
            if (!handle) return () => {};

            store.setHandle(id, handle);
            setHandles((count) => count + 1);

            return () => {
                setHandles((count) => count - 1);
                if (store.handleOf(id) === handle) store.setHandle(id, null);
            };
        },
        [store, id],
    );

    const itemRef = useMemo(
        () => mergeRefs<HTMLElement>(ref as Ref<HTMLElement> | undefined, (node) => (node ? store.register(id, node) : undefined)),
        [ref, store, id],
    );

    useLayoutEffect(() => {
        store.setEntry(id, { disabled: inactive, label });
    });

    // Disabled while it is held: let go.
    useLayoutEffect(() => {
        if (inactive) store.stop(id);
    }, [store, id, inactive]);

    const itemContext = useMemo<SortableItemContextValue>(
        () => ({ id, label, disabled: inactive, registerHandle }),
        [id, label, inactive, registerHandle],
    );

    const press = (event: PointerEvent<HTMLElement>) => {
        if (inactive || hasHandle) return;

        // A press on a link or a field is theirs. A press on the item itself, even if it is a link, is ours.
        const interactive = (event.target as Element).closest?.(INTERACTIVE);
        if (interactive && interactive !== event.currentTarget && event.currentTarget.contains(interactive)) return;

        store.press(event, id, event.currentTarget);
    };

    const keys = (event: KeyboardEvent<HTMLElement>) => {
        if (inactive || event.altKey || event.ctrlKey || event.metaKey) return;

        // Keys are for what has focus: this item, or its handle. Not a field inside it.
        const target = event.target as Element;
        const own = hasHandle
            ? target.closest("[data-sortable-handle]")?.closest("[data-sortable-item]") === event.currentTarget
            : target === event.currentTarget;
        if (!own) return;

        const activate = event.key === " " || event.key === "Enter";

        if (!store.isPicked(id)) {
            if (activate) {
                event.preventDefault();
                store.pick(id);
            }
            return;
        }

        if (activate) {
            event.preventDefault();
            store.drop();
        } else if (event.key === "Escape") {
            // Not the dialog's or the popover's too.
            event.preventDefault();
            event.stopPropagation();
            store.cancel();
        } else {
            const move = keyMove(event.key, orientation, getComputedStyle(event.currentTarget).direction === "rtl");
            if (move === null) return;

            event.preventDefault();
            store.step(move);
        }
    };

    const blur = (event: FocusEvent<HTMLDivElement>) => {
        onBlur?.(event);
        store.blurred(id);
    };

    const native = asChild && isValidElement(children) && children.type === "li";
    const Comp: ElementType = asChild ? Slot : "div";

    const itemStyle = {
        ...style,
        "--sortable-index": index,
        "--sortable-count": order.length,
    } as CSSProperties;

    return (
        <SortableItemContext value={itemContext}>
            <Comp
                data-slot="sortable-item"
                {...rest}
                ref={itemRef}
                role={rest.role ?? (native ? undefined : "listitem")}
                tabIndex={tabIndex ?? (inactive || hasHandle ? undefined : 0)}
                aria-roledescription={hasHandle || inactive ? undefined : messages.roleDescription}
                aria-describedby={hasHandle || inactive ? undefined : instructionsId}
                data-sortable-item=""
                data-index={index}
                data-disabled={inactive ? "" : undefined}
                data-has-handle={hasHandle ? "" : undefined}
                className={cn(ITEM_CLASSES, className)}
                style={itemStyle}
                onPointerDown={chain(onPointerDown, press)}
                onKeyDown={chain(onKeyDown, keys)}
                onBlur={blur}
            >
                {children}
            </Comp>
        </SortableItemContext>
    );
}

SortableItem.displayName = "Sortable.Item";

/* -------------------------------------------------------------------------- */
/*  Sortable.Handle                                                           */
/* -------------------------------------------------------------------------- */

export interface SortableHandleProps extends ComponentProps<"button"> {
    /** Render as the one child element, for a handle of your own design. @default false */
    asChild?: boolean;
}

/**
 * The part of an item that drags it, when the rest of the item shouldn't: text that can be selected, or a list
 * that scrolls by touch. It is a button, so the keyboard can pick it up too (Space, arrows, Space). Style hooks:
 * `data-slot="sortable-handle"` (`sortable-handle-icon` for the default grip icon), `data-disabled`, and `data-dragging`.
 *
 * @example
 * <Sortable.Item value="a" className="flex items-center gap-2">
 *     <Sortable.Handle />
 *     A
 * </Sortable.Item>
 *
 * @example
 * <Sortable.Handle className="text-blue-600">Move</Sortable.Handle>
 */
function SortableHandle({ asChild = false, className, children, ref, onPointerDown, disabled: disabledProp, ...rest }: SortableHandleProps) {
    const { store, instructionsId, messages } = useSortableContext("Sortable.Handle");
    const { id, label, disabled: itemDisabled, registerHandle } = useSortableItemContext("Sortable.Handle");
    const disabled = disabledProp || itemDisabled;

    const handleRef = useMemo(
        () => mergeRefs<HTMLElement>(ref as Ref<HTMLElement> | undefined, (node) => (node ? registerHandle(node) : undefined)),
        [ref, registerHandle],
    );

    const press = (event: PointerEvent<HTMLElement>) => {
        if (!disabled) store.press(event, id, event.currentTarget);
    };

    const Comp: ElementType = asChild ? Slot : "button";

    return (
        <Comp
            data-slot="sortable-handle"
            type={asChild ? undefined : "button"}
            {...rest}
            ref={handleRef}
            disabled={asChild ? undefined : disabled}
            aria-label={rest["aria-label"] ?? (children ? undefined : messages.handleLabel(label))}
            aria-roledescription={messages.roleDescription}
            aria-describedby={instructionsId}
            data-sortable-handle=""
            data-disabled={disabled ? "" : undefined}
            className={cn(HANDLE_CLASSES, className)}
            onPointerDown={chain(onPointerDown, press)}
        >
            {children ?? <GripVertical data-slot="sortable-handle-icon" aria-hidden="true" />}
        </Comp>
    );
}

SortableHandle.displayName = "Sortable.Handle";

Sortable.Item = SortableItem;
Sortable.Handle = SortableHandle;

export { Sortable, SortableItem, SortableHandle, useSortable, useSortableItem };
export type { SortChange, SortOrientation, SortSource, SortableMessages, SortTarget, SortTargetArgs, UseSortableItemResult, UseSortableResult };
export { arrayMove, moveValue, sortByOrder, sameOrder, DEFAULT_MESSAGES } from "@/components/ui/sortable/sortable.tools";
export { createSortableStore } from "@/components/ui/sortable/sortable.store";
