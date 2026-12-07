import type { DragRect } from "@/lib/tools/drag.tools";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type SortOrientation = "vertical" | "horizontal" | "both";

export type SortSource = "pointer" | "keyboard" | "api";

/** What changed the order. */
export interface SortChange {
    /** The item that moved. */
    id: string;

    /** Where it was and where it went. */
    from: number;
    to: number;

    /** What moved it: a drag, the keyboard, or code (`useSortable().move`). */
    source: SortSource;
}

export interface Point {
    x: number;
    y: number;
}

/** What is said to screen reader users. Every part can be replaced. */
export interface SortableMessages {
    /** Read once with each item or handle: how to use it. */
    instructions: string;

    /** `aria-roledescription` of an item or handle. */
    roleDescription: string;

    /** The accessible name of a drag handle. `label` is the item's `label`, when it has one. */
    handleLabel: (label: string | undefined) => string;

    pickedUp: (label: string, position: number, total: number) => string;
    moved: (label: string, position: number, total: number) => string;
    dropped: (label: string, position: number, total: number) => string;
    cancelled: (label: string, position: number, total: number) => string;
}

export const DEFAULT_MESSAGES: SortableMessages = {
    instructions:
        "Press space or enter to pick this item up. Use the arrow keys to move it, space or enter to drop it, and escape to cancel.",
    roleDescription: "sortable",
    handleLabel: (label) => (label ? `Reorder ${label}` : "Reorder"),
    pickedUp: (label, position, total) => `Picked up ${label}. Position ${position} of ${total}.`,
    moved: (label, position, total) => `${label} moved to position ${position} of ${total}.`,
    dropped: (label, position, total) => `${label} dropped at position ${position} of ${total}.`,
    cancelled: (label, position, total) => `Move cancelled. ${label} is back at position ${position} of ${total}.`,
};

/* -------------------------------------------------------------------------- */
/*  Orders                                                                    */
/* -------------------------------------------------------------------------- */

/** Whether two orders list the same ids in the same places. */
export function sameOrder(a: readonly string[], b: readonly string[]): boolean {
    if (a === b) return true;
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
}

/** The order with repeated ids dropped (the first one stays). A repeated id would make two items one. */
export function uniqueOrder(order: readonly string[]): readonly string[] {
    const seen = new Set<string>();
    const unique = order.filter((id) => (seen.has(id) ? false : (seen.add(id), true)));
    return unique.length === order.length ? order : unique;
}

/**
 * A copy of `array` with the item at `from` moved to `to`. The other items keep their order and close the gap,
 * the way a list does when you drag a row. Out-of-range indexes are held to the ends.
 *
 * @example
 * arrayMove(["a", "b", "c", "d"], 0, 2); // ["b", "c", "a", "d"]
 */
export function arrayMove<T>(array: readonly T[], from: number, to: number): T[] {
    const next = array.slice();
    if (from < 0 || from >= next.length) return next;

    const target = Math.min(Math.max(to, 0), next.length - 1);
    const [item] = next.splice(from, 1);
    next.splice(target, 0, item as T);
    return next;
}

/**
 * The order with `id` moved to index `to`, or `null` if that changes nothing (it is unknown, or already there).
 */
export function moveValue(order: readonly string[], id: string, to: number): string[] | null {
    const from = order.indexOf(id);
    if (from < 0) return null;

    const target = Math.min(Math.max(to, 0), order.length - 1);
    return target === from ? null : arrayMove(order, from, target);
}

/**
 * `items` in the order of `order`, for data you keep as objects. Items whose id is not in `order` go last, in
 * their own order; ids with no item are skipped.
 *
 * @example
 * const sorted = sortByOrder(tasks, order, (task) => task.id);
 */
export function sortByOrder<T>(items: readonly T[], order: readonly string[], getId: (item: T) => string): T[] {
    const rank = new Map(order.map((id, index) => [id, index]));
    return items
        .map((item, index) => ({ item, index, rank: rank.get(getId(item)) ?? Number.POSITIVE_INFINITY }))
        .sort((a, b) => (a.rank === b.rank ? a.index - b.index : a.rank - b.rank))
        .map(({ item }) => item);
}

/* -------------------------------------------------------------------------- */
/*  The rule that decides when two items swap                                 */
/* -------------------------------------------------------------------------- */

export const centerOf = (rect: DragRect): Point => ({ x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2 });

/**
 * Whether the pointer has gone far enough into `target` to take its place: past its centre, in the direction
 * the dragged item would have to travel to get there.
 *
 * Swapping the moment the pointer touches a neighbour looks eager, and it flip-flops when the two differ in size: the
 * neighbour slides under the pointer again as soon as they swap. Crossing the centre leaves room: to swap back, the
 * pointer has to cross it the other way.
 *
 * The direction is from the dragged item's slot to the target, which makes the rule the same for a column, a row or a
 * wrapping grid. Near-axis directions (within about 20 degrees) snap to the axis, so a column of
 * different widths still compares heights only.
 *
 * @param pointer where the pointer is
 * @param target the target's rectangle, as it is on screen now
 * @param slot the centre of the dragged item's slot (where it would be, not where the pointer has taken it)
 * @param forward which of the two comes first in the order: used when the two sit on top of each other
 */
export function crossedCenter(pointer: Point, target: DragRect, slot: Point, forward: boolean): boolean {
    const center = centerOf(target);

    let ux = center.x - slot.x;
    let uy = center.y - slot.y;
    const length = Math.hypot(ux, uy);

    if (length < 1) {
        // Stacked: nothing to go by but the order.
        ux = forward ? 1 : -1;
        uy = 0;
    } else {
        if (Math.abs(uy) < 0.35 * Math.abs(ux)) uy = 0;
        else if (Math.abs(ux) < 0.35 * Math.abs(uy)) ux = 0;

        const snapped = Math.hypot(ux, uy);
        ux /= snapped;
        uy /= snapped;
    }

    return (pointer.x - center.x) * ux + (pointer.y - center.y) * uy >= 0;
}

/* -------------------------------------------------------------------------- */
/*  Keyboard                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * What a key does to a picked-up item: a step (-1 earlier, 1 later), `"start"` or `"end"`, or `null` if it is not a
 * move. `vertical` listens to Up and Down, `horizontal` to Left and Right (swapped in a right-to-left page), `both` to
 * all four, so a layout that is neither a row nor a column still has a way to move.
 */
export function keyMove(key: string, orientation: SortOrientation, rtl: boolean): number | "start" | "end" | null {
    if (key === "Home") return "start";
    if (key === "End") return "end";

    if (orientation !== "horizontal") {
        if (key === "ArrowUp") return -1;
        if (key === "ArrowDown") return 1;
    }

    if (orientation !== "vertical") {
        if (key === "ArrowLeft") return rtl ? 1 : -1;
        if (key === "ArrowRight") return rtl ? -1 : 1;
    }

    return null;
}

/* -------------------------------------------------------------------------- */
/*  Auto-scroll                                                               */
/* -------------------------------------------------------------------------- */

/**
 * How fast to scroll along one axis, in px per frame: negative towards the start, positive towards the end, 0 in
 * the middle. It rises from 0 at the edge of the `zone` to `max` at the edge of the container, and stays at `max`
 * beyond it. A small container shrinks the zone so the middle third is always still.
 */
export function scrollSpeed(pointer: number, start: number, end: number, zone: number, max: number): number {
    const size = end - start;
    if (!(size > 0)) return 0;

    const edge = Math.min(zone, size / 3);
    if (!(edge > 0)) return 0;

    if (pointer < start + edge) return -max * Math.min((start + edge - pointer) / edge, 1);
    if (pointer > end - edge) return max * Math.min((pointer - (end - edge)) / edge, 1);
    return 0;
}
