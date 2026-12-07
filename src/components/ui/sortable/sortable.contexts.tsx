"use client";

import { createContext, use, useSyncExternalStore } from "react";

import type { SortableStore } from "@/components/ui/sortable/sortable.store";
import type { SortOrientation, SortableMessages } from "@/components/ui/sortable/sortable.tools";

/** What `<Sortable>` shares with its parts. It changes when `disabled`, `orientation` or the messages do. */
export interface SortableContextValue {
    store: SortableStore;

    /** The id of the hidden instructions that each item points to. */
    instructionsId: string;
    disabled: boolean;
    orientation: SortOrientation;
    messages: SortableMessages;
}

export const SortableContext = createContext<SortableContextValue | null>(null);

/** The order, and where each id is in it. It changes when the order does. */
export interface SortableOrderValue {
    order: readonly string[];
    indexes: ReadonlyMap<string, number>;
}

export const SortableOrderContext = createContext<SortableOrderValue | null>(null);

/** What `<Sortable.Item>` shares with its handle. */
export interface SortableItemContextValue {
    id: string;
    label: string | undefined;
    disabled: boolean;

    /** The handle says it is there (or gone), so the item stops (or starts) taking presses itself. */
    registerHandle: (handle: HTMLElement | null) => () => void;
}

export const SortableItemContext = createContext<SortableItemContextValue | null>(null);

export function useSortableContext(part: string): SortableContextValue {
    const context = use(SortableContext);
    if (!context) throw new Error(`<${part}> must be rendered inside <Sortable>.`);
    return context;
}

export function useSortableOrder(part: string): SortableOrderValue {
    const context = use(SortableOrderContext);
    if (!context) throw new Error(`<${part}> must be rendered inside <Sortable>.`);
    return context;
}

export function useSortableItemContext(part: string): SortableItemContextValue {
    const context = use(SortableItemContext);
    if (!context) throw new Error(`<${part}> must be rendered inside <Sortable.Item>.`);
    return context;
}

export interface UseSortableResult {
    /** The order on screen. */
    order: readonly string[];

    /** The item that is being dragged or has been picked up with the keyboard. */
    activeId: string | null;

    /** Something is being moved. */
    sorting: boolean;

    /** Move an item to an index. Goes through `onValueChange` like a drag does (`source: "api"`). Returns `false` if nothing moved. */
    move: (id: string, to: number) => boolean;
}

/**
 * For components inside a `<Sortable>`: the order, and whether something is being moved. It re-renders when
 * the order changes and when a move starts or ends, never per pointer move.
 *
 * @example
 * function Counter() {
 *     const { order, sorting } = useSortable();
 *     return <p>{sorting ? "Moving…" : `${order.length} items`}</p>;
 * }
 */
export function useSortable(): UseSortableResult {
    const { store } = useSortableContext("useSortable()");
    const { order } = useSortableOrder("useSortable()");

    const activeId = useSyncExternalStore(store.subscribe, store.getActiveId, () => null);

    return { order, activeId, sorting: activeId !== null, move: store.move };
}

export interface UseSortableItemResult {
    id: string;

    /** Where the item is in the order, from 0. */
    index: number;

    /** How many items there are. */
    count: number;

    /** It is being dragged, or has been picked up with the keyboard. */
    dragging: boolean;

    /** It has been picked up with the keyboard. */
    picked: boolean;

    disabled: boolean;

    /** Move this item to an index. */
    move: (to: number) => boolean;

    /** Move this item up or down the order by some places (`-1` is one earlier). */
    moveBy: (places: number) => boolean;
}

/**
 * For components inside a `<Sortable.Item>`: its place in the order and whether it is being moved. Handy for
 * your own "move up" and "move down" buttons, which keyboard and screen reader users can reach too.
 *
 * @example
 * function MoveButtons() {
 *     const { index, count, moveBy } = useSortableItem();
 *     return (
 *         <>
 *             <button disabled={index === 0} onClick={() => moveBy(-1)}>Up</button>
 *             <button disabled={index === count - 1} onClick={() => moveBy(1)}>Down</button>
 *         </>
 *     );
 * }
 */
export function useSortableItem(): UseSortableItemResult {
    const { store } = useSortableContext("useSortableItem()");
    const { order, indexes } = useSortableOrder("useSortableItem()");
    const { id, disabled } = useSortableItemContext("useSortableItem()");

    const dragging = useSyncExternalStore(store.subscribe, () => store.getActiveId() === id, () => false);
    const picked = useSyncExternalStore(store.subscribe, () => store.isPicked(id), () => false);

    return {
        id,
        index: indexes.get(id) ?? -1,
        count: order.length,
        dragging,
        picked,
        disabled,
        move: (to) => store.move(id, to),
        moveBy: (places) => store.move(id, store.indexOf(id) + places),
    };
}
