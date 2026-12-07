/**
 * The sizing engine of `<ResizeBox>`: pure functions, no DOM, no React. A drag,
 * a key press and an imperative call all end up in `computeBoxSize`, so every
 * rule (limits, grid, aspect ratio) is unit-tested once.
 */

/**
 * The size you have fixed, in CSS px. An axis you leave out is left to the
 * content (`auto`), so dragging only the east edge never freezes the height.
 */
export interface BoxSize {
    width?: number;
    height?: number;
}

/** Both dimensions, always. What is measured, as opposed to what is fixed. */
export interface MeasuredBoxSize {
    width: number;
    height: number;
}

/**
 * Where a handle sits: an edge (`n`, `e`, `s`, `w`) or a corner (`ne`, `se`, `sw`, `nw`).
 * Sides are physical, not logical: `e` is the right edge in left-to-right and right-to-left alike.
 */
export type BoxHandlePosition = "n" | "e" | "s" | "w" | "ne" | "se" | "sw" | "nw";

export const ALL_HANDLES: readonly BoxHandlePosition[] = ["n", "e", "s", "w", "ne", "se", "sw", "nw"];

/** The cursor the page keeps showing while a handle is dragged (a handle's hover cursor is yours to set). */
export const HANDLE_CURSORS: Readonly<Record<BoxHandlePosition, string>> = {
    n: "ns-resize",
    s: "ns-resize",
    e: "ew-resize",
    w: "ew-resize",
    ne: "nesw-resize",
    sw: "nesw-resize",
    nw: "nwse-resize",
    se: "nwse-resize",
};

/** Which way each handle pushes: `+1` grows with the pointer, `-1` grows against it. */
export const HANDLE_VECTORS: Readonly<Record<BoxHandlePosition, { x: -1 | 0 | 1; y: -1 | 0 | 1 }>> = {
    n: { x: 0, y: -1 },
    e: { x: 1, y: 0 },
    s: { x: 0, y: 1 },
    w: { x: -1, y: 0 },
    ne: { x: 1, y: -1 },
    se: { x: 1, y: 1 },
    sw: { x: -1, y: 1 },
    nw: { x: -1, y: -1 },
};

/** A length. A bare number is px; `%` is of the parent's content box. */
export type BoxLength = number | `${number}px` | `${number}%` | `${number}rem` | `${number}em` | `${number}vw` | `${number}vh`;

export interface BoxLimitSpec {
    width?: BoxLength;
    height?: BoxLength;
}

/** The context lengths are resolved in. */
export interface LengthContext {
    /** Parent's content size on this axis, for `%`. */
    parentPx: number;
    remPx: number;
    emPx: number;
    viewportWidth: number;
    viewportHeight: number;
}

/** Limits in px. Nothing is smaller than 0 or larger than `Infinity`. */
export interface BoxLimits {
    minWidth: number;
    maxWidth: number;
    minHeight: number;
    maxHeight: number;
}

export const NO_LIMITS: BoxLimits = {
    minWidth: 0,
    maxWidth: Number.POSITIVE_INFINITY,
    minHeight: 0,
    maxHeight: Number.POSITIVE_INFINITY,
};

const LENGTH_PATTERN = /^\s*(-?\d*\.?\d+)\s*(px|%|rem|em|vw|vh)\s*$/;

/** A length in px, or `fallback` for anything that cannot be read. */
export function resolveLength(value: BoxLength | undefined, context: LengthContext, fallback: number): number {
    if (value === undefined) return fallback;
    if (typeof value === "number") return Number.isFinite(value) ? value : fallback;

    const match = LENGTH_PATTERN.exec(value);
    if (!match) return fallback;

    const amount = Number.parseFloat(match[1] ?? "");
    switch (match[2]) {
        case "px":
            return amount;
        case "%":
            return (amount / 100) * context.parentPx;
        case "rem":
            return amount * context.remPx;
        case "em":
            return amount * context.emPx;
        case "vw":
            return (amount / 100) * context.viewportWidth;
        case "vh":
            return (amount / 100) * context.viewportHeight;
        default:
            return fallback;
    }
}

/**
 * Resolves `minSize` and `maxSize` to px. A maximum below its minimum is
 * raised to it, so the range is never empty.
 */
export function resolveLimits(
    minSize: BoxLimitSpec | undefined,
    maxSize: BoxLimitSpec | undefined,
    context: { width: LengthContext; height: LengthContext },
): BoxLimits {
    const minWidth = Math.max(0, resolveLength(minSize?.width, context.width, 0));
    const minHeight = Math.max(0, resolveLength(minSize?.height, context.height, 0));
    const maxWidth = Math.max(minWidth, resolveLength(maxSize?.width, context.width, Number.POSITIVE_INFINITY));
    const maxHeight = Math.max(minHeight, resolveLength(maxSize?.height, context.height, Number.POSITIVE_INFINITY));

    return { minWidth, maxWidth, minHeight, maxHeight };
}

/** Tighten limits with the room there is (containment). Never loosens, never empties. */
export function limitRoom(limits: BoxLimits, roomWidth: number, roomHeight: number): BoxLimits {
    return {
        ...limits,
        maxWidth: Math.max(limits.minWidth, Math.min(limits.maxWidth, roomWidth)),
        maxHeight: Math.max(limits.minHeight, Math.min(limits.maxHeight, roomHeight)),
    };
}

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Snaps to the nearest multiple of `grid` that is still inside `[min, max]`.
 * If no multiple fits, the limit wins.
 */
export function snapToGrid(value: number, grid: number | undefined, min: number, max: number): number {
    const clamped = clamp(value, min, max);
    if (!grid || !(grid > 0) || !Number.isFinite(grid)) return clamped;

    const snapped = Math.round(clamped / grid) * grid;
    if (snapped < min) {
        const up = Math.ceil(min / grid) * grid;
        return up <= max ? up : clamped;
    }
    if (snapped > max) {
        const down = Math.floor(max / grid) * grid;
        return down >= min ? down : clamped;
    }
    return snapped;
}

export interface ComputeBoxSizeInput {
    /** Size when the gesture began, measured. */
    start: MeasuredBoxSize;

    handle: BoxHandlePosition;

    /** Pointer movement since the gesture began, in px (screen direction). */
    dx: number;
    dy: number;

    limits: BoxLimits;

    /** Grid in px. */
    snap?: { width?: number; height?: number };

    /** Width / height to keep. Both axes then follow the handle. */
    ratio?: number;
}

export interface ComputedBoxSize extends MeasuredBoxSize {
    /** Which axes the gesture decides. The others stay as they were. */
    axes: { width: boolean; height: boolean };
}

/**
 * The size a handle drag produces.
 *
 * - An edge handle moves one axis; a corner moves two.
 * - Limits are respected on both axes; a grid snaps to its nearest multiple that fits.
 * - With a `ratio` the box keeps its proportions: the dragged edge decides, and
 *   for a corner the larger of the two pointer movements does. Limits are then
 *   those of both axes combined, so neither is ever exceeded.
 */
export function computeBoxSize({ start, handle, dx, dy, limits, snap, ratio }: ComputeBoxSizeInput): ComputedBoxSize {
    const vector = HANDLE_VECTORS[handle];
    const wantsWidth = vector.x !== 0;
    const wantsHeight = vector.y !== 0;

    const targetWidth = Math.max(0, start.width + vector.x * dx);
    const targetHeight = Math.max(0, start.height + vector.y * dy);

    const locked = ratio !== undefined && Number.isFinite(ratio) && ratio > 0;

    if (!locked) {
        return {
            width: wantsWidth
                ? snapToGrid(targetWidth, snap?.width, limits.minWidth, limits.maxWidth)
                : start.width,
            height: wantsHeight
                ? snapToGrid(targetHeight, snap?.height, limits.minHeight, limits.maxHeight)
                : start.height,
            axes: { width: wantsWidth, height: wantsHeight },
        };
    }

    const r = ratio as number;
    const axes = { width: true, height: true };

    // Edges up and down are driven by height, everything else by width.
    const byHeight = !wantsWidth;

    if (byHeight) {
        const min = Math.max(limits.minHeight, limits.minWidth / r);
        const max = Math.max(min, Math.min(limits.maxHeight, limits.maxWidth / r));
        const grid = snap?.height ?? (snap?.width ? snap.width / r : undefined);
        const height = snapToGrid(targetHeight, grid, min, max);
        return { width: height * r, height, axes };
    }

    // A corner follows whichever pointer movement asks for more.
    const desired = wantsHeight ? Math.max(targetWidth, targetHeight * r) : targetWidth;
    const min = Math.max(limits.minWidth, limits.minHeight * r);
    const max = Math.max(min, Math.min(limits.maxWidth, limits.maxHeight * r));
    const grid = snap?.width ?? (snap?.height ? snap.height * r : undefined);
    const width = snapToGrid(desired, grid, min, max);
    return { width, height: width / r, axes };
}

/** `true` if both sizes fix the same axes at the same values (to a thousandth of a px). */
export function sameBoxSize(a: BoxSize | undefined, b: BoxSize | undefined): boolean {
    const eq = (x: number | undefined, y: number | undefined) =>
        x === y || (x !== undefined && y !== undefined && Math.abs(x - y) < 0.001);
    return eq(a?.width, b?.width) && eq(a?.height, b?.height);
}

/** Only valid, finite, non-negative axes; `undefined` if nothing is left. */
export function sanitizeBoxSize(value: unknown): BoxSize | undefined {
    if (typeof value !== "object" || value === null) return undefined;

    const { width, height } = value as Record<string, unknown>;
    const ok = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;

    const result: BoxSize = {};
    if (ok(width)) result.width = width;
    if (ok(height)) result.height = height;
    return result.width === undefined && result.height === undefined ? undefined : result;
}

/** The one-grid-or-two shorthand of the `snap` prop. */
export function normalizeSnap(
    snap: number | { width?: number; height?: number } | undefined,
): { width?: number; height?: number } | undefined {
    if (snap === undefined) return undefined;
    return typeof snap === "number" ? { width: snap, height: snap } : snap;
}

/** A readout like `640 × 480`. */
export function formatBoxSize(size: MeasuredBoxSize): string {
    return `${Math.round(size.width)} × ${Math.round(size.height)}`;
}

/**
 * What an arrow key does to a handle, as the pointer movement it stands for
 * (`+1` right or down, `-1` left or up, `0` not a key for this handle). The
 * arrow that pushes the edge outward grows the box, as dragging would. A handle
 * only answers to the keys on its own axes.
 */
export function keyDirection(handle: BoxHandlePosition, key: string): { x: number; y: number } {
    const vector = HANDLE_VECTORS[handle];

    switch (key) {
        case "ArrowRight":
            return { x: vector.x !== 0 ? 1 : 0, y: 0 };
        case "ArrowLeft":
            return { x: vector.x !== 0 ? -1 : 0, y: 0 };
        case "ArrowDown":
            return { x: 0, y: vector.y !== 0 ? 1 : 0 };
        case "ArrowUp":
            return { x: 0, y: vector.y !== 0 ? -1 : 0 };
        default:
            return { x: 0, y: 0 };
    }
}
