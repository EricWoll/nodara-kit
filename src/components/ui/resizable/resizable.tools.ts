/**
 * The layout engine of `<Resizable>`: pure functions on arrays of percentages,
 * with no DOM and no React, so every rule here is unit-tested and the same
 * code runs for a drag, a key press and an imperative call.
 *
 * A layout is the size of each panel as a percentage of the space the panels
 * share (the group minus its handles). It always adds up to 100.
 */

/** A panel's sizes by its `id`. */
export type ResizableLayout = Record<string, number>;

/**
 * A size. A bare number is a percentage of the panels' shared space; strings
 * carry a unit: `"20%"`, `"240px"`, `"15rem"`, `"15em"`. Pixel and rem sizes
 * follow the group as it is resized.
 */
export type ResizableSize = number | `${number}%` | `${number}px` | `${number}rem` | `${number}em`;

export interface SizeContext {
    /** Pixels the panels share. `0` while unknown (before the first measurement, on the server). */
    totalPx: number;

    /** Pixels in one `rem`. */
    remPx: number;
}

export interface PanelSpec {
    minSize?: ResizableSize;
    maxSize?: ResizableSize;
    collapsible?: boolean;
    collapsedSize?: ResizableSize;
}

/** A panel's limits, resolved to percentages. */
export interface PanelConstraints {
    min: number;
    max: number;
    collapsible: boolean;
    collapsedSize: number;
}

/** Layouts are compared with this much slack: float error from many drags must not look like change. */
export const EPSILON = 1e-4;

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

export function sameLayout(a: readonly number[], b: readonly number[]): boolean {
    return a.length === b.length && a.every((value, index) => Math.abs(value - (b[index] ?? NaN)) < EPSILON);
}

/* -------------------------------------------------------------------------- */
/*  Units                                                                     */
/* -------------------------------------------------------------------------- */

const SIZE_PATTERN = /^\s*(-?\d*\.?\d+)\s*(%|px|rem|em)\s*$/;

/**
 * A size as a percentage. Pixel and rem sizes need to know how much space
 * there is; while that is unknown they resolve to `fallback`.
 */
export function resolveSize(
    value: ResizableSize | undefined,
    { totalPx, remPx }: SizeContext,
    fallback: number,
): number {
    if (value === undefined) return fallback;
    if (typeof value === "number") return Number.isFinite(value) ? value : fallback;

    const match = SIZE_PATTERN.exec(value);
    if (!match) return fallback;

    const amount = Number.parseFloat(match[1] ?? "");
    const unit = match[2];

    if (unit === "%") return amount;
    if (totalPx <= 0) return fallback;

    return ((unit === "px" ? amount : amount * remPx) / totalPx) * 100;
}

export function resolveConstraints(spec: PanelSpec, context: SizeContext): PanelConstraints {
    const collapsible = Boolean(spec.collapsible);
    const min = clamp(resolveSize(spec.minSize, context, 0), 0, 100);
    const max = Math.max(min, clamp(resolveSize(spec.maxSize, context, 100), 0, 100));
    const collapsedSize = collapsible ? clamp(resolveSize(spec.collapsedSize, context, 0), 0, min) : 0;

    return { min, max, collapsible, collapsedSize };
}

/* -------------------------------------------------------------------------- */
/*  Snapping                                                                  */
/* -------------------------------------------------------------------------- */

/** Halfway between collapsed and the minimum: drag a collapsible panel past it and it collapses. */
const thresholdOf = (c: PanelConstraints) => (c.collapsedSize + c.min) / 2;

export function isCollapsedSize(size: number, c: PanelConstraints): boolean {
    return c.collapsible && size <= c.collapsedSize + EPSILON && c.collapsedSize < c.min - EPSILON;
}

/** The nearest size the panel can have: collapsed, or between its min and max. */
export function snapSize(size: number, c: PanelConstraints): number {
    if (c.collapsible && size < thresholdOf(c) && c.collapsedSize < c.min - EPSILON) return c.collapsedSize;

    return clamp(size, c.min, c.max);
}

/** The least a panel can shrink to by being pushed (a collapsed one cannot shrink at all). */
const lowLimit = (size: number, c: PanelConstraints) => (isCollapsedSize(size, c) ? size : c.min);

/* -------------------------------------------------------------------------- */
/*  Building and repairing layouts                                            */
/* -------------------------------------------------------------------------- */

/**
 * The starting layout: panels that gave a size get it, the rest share what is
 * left equally. Not yet checked against any limits (see `normalizeLayout`).
 */
export function initialLayout(defaults: readonly (number | undefined)[]): number[] {
    const given = sum(defaults.map((size) => size ?? 0));
    const open = defaults.filter((size) => size === undefined).length;

    if (open > 0) {
        const share = Math.max(0, 100 - given) / open;
        return defaults.map((size) => size ?? share);
    }

    if (given <= 0) return defaults.map(() => 100 / Math.max(defaults.length, 1));

    return defaults.map((size) => ((size ?? 0) / given) * 100);
}

/**
 * Makes any list of sizes a valid layout: every panel collapsed or inside its
 * limits, adding up to 100. Space that has to move goes to the panels that
 * have room, in proportion to their size. If the limits make 100 impossible
 * (the minimums add up to more), the limits win.
 */
export function normalizeLayout(sizes: readonly number[], constraints: readonly PanelConstraints[]): number[] {
    const out = sizes.map((size, index) => {
        const c = constraints[index];
        const finite = Number.isFinite(size) ? size : 0;
        return c ? snapSize(finite, c) : finite;
    });

    for (let pass = 0; pass <= out.length + 2; pass++) {
        const diff = 100 - sum(out);
        if (Math.abs(diff) < EPSILON) break;

        const growing = diff > 0;
        const takers: { index: number; room: number; weight: number }[] = [];

        out.forEach((size, index) => {
            const c = constraints[index];
            if (!c) return;

            const room = growing ? c.max - size : size - lowLimit(size, c);
            // A collapsed panel is not a place to put space: it would land between collapsed and minimum.
            if (room > EPSILON && !(growing && isCollapsedSize(size, c))) {
                takers.push({ index, room, weight: Math.max(size, 1e-6) });
            }
        });

        const weights = sum(takers.map((taker) => taker.weight));
        if (takers.length === 0 || weights === 0) break;

        for (const taker of takers) {
            const share = (Math.abs(diff) * taker.weight) / weights;
            out[taker.index] = (out[taker.index] ?? 0) + Math.sign(diff) * Math.min(share, taker.room);
        }
    }

    return out;
}

/* -------------------------------------------------------------------------- */
/*  Moving a handle                                                           */
/* -------------------------------------------------------------------------- */

export interface ResizeByDeltaInput {
    /** The layout to move from. For a drag, the layout when it started. */
    layout: readonly number[];
    constraints: readonly PanelConstraints[];

    /** The handle between panel `handleIndex` and the next one. */
    handleIndex: number;

    /** How far to move it, in percent, positive toward the end. */
    delta: number;
}

/**
 * Moves one handle, the way an editor's split does.
 *
 * - The panel the handle moves *away from* shrinks, the one it moves *toward* grows.
 * - A panel stops at its minimum or maximum, and the handle with it.
 * - A panel that is at its minimum and cannot collapse is pushed no further, but
 *   the next panel in line gives up space instead, so one drag can move several
 *   panels.
 * - A collapsible panel holds at its minimum until the drag passes the halfway
 *   point to collapsed, then snaps shut; and a collapsed one snaps open to its
 *   minimum once the drag passes the same point.
 *
 * Always computed from the layout where the drag started, so dragging back
 * and forth is exact and nothing accumulates.
 */
export function resizeByDelta({ layout, constraints, handleIndex, delta }: ResizeByDeltaInput): number[] {
    const n = layout.length;
    if (handleIndex < 0 || handleIndex >= n - 1 || Math.abs(delta) < EPSILON) return [...layout];

    const forward = delta > 0;
    const amount = Math.abs(delta);
    const growerIndex = forward ? handleIndex : handleIndex + 1;
    const shrinkers: number[] = [];

    if (forward) for (let i = handleIndex + 1; i < n; i++) shrinkers.push(i);
    else for (let i = handleIndex; i >= 0; i--) shrinkers.push(i);

    const grower = constraints[growerIndex];
    const growerStart = layout[growerIndex];
    if (!grower || growerStart === undefined) return [...layout];

    const growerWasCollapsed = isCollapsedSize(growerStart, grower);
    const target = Math.max(snapSize(growerStart + amount, grower), growerStart);
    let remaining = target - growerStart;
    if (remaining < EPSILON) return [...layout];

    const out = [...layout];
    let taken = 0;

    for (const index of shrinkers) {
        const c = constraints[index];
        const size = layout[index];
        if (!c || size === undefined || isCollapsedSize(size, c)) continue;

        const raw = size - remaining;

        if (c.collapsible && c.collapsedSize < c.min - EPSILON) {
            if (raw < thresholdOf(c)) {
                // Past halfway: it snaps shut and the drag carries on into the next panel.
                out[index] = c.collapsedSize;
                taken += size - c.collapsedSize;
                remaining -= size - c.collapsedSize;
                if (remaining <= EPSILON) break;
                continue;
            }

            // Short of halfway: it holds at its minimum and the drag stops here.
            const held = Math.max(raw, c.min);
            out[index] = held;
            taken += size - held;
            remaining = 0;
            break;
        }

        if (raw >= c.min - EPSILON) {
            out[index] = Math.max(raw, c.min);
            taken += size - out[index];
            remaining = 0;
            break;
        }

        out[index] = c.min;
        taken += size - c.min;
        remaining -= size - c.min;
    }

    if (taken < EPSILON) return [...layout];

    const final = growerStart + taken;

    // A half-open panel is not a state: either it opens to its minimum or it stays shut.
    if (growerWasCollapsed && final < grower.min - EPSILON) return [...layout];
    // A collapse that would overfill the growing panel is not offered.
    if (final > grower.max + EPSILON) return [...layout];

    out[growerIndex] = final;
    return out;
}

/* -------------------------------------------------------------------------- */
/*  Setting one panel's size                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Gives one panel an exact size, taking the space from (or handing it to) the
 * other panels, the next one first and then the ones before it. Others never
 * go below their minimum or collapse. If there is not enough room the panel
 * gets as much as there is.
 */
export function setPanelSize(
    layout: readonly number[],
    constraints: readonly PanelConstraints[],
    index: number,
    size: number,
): number[] {
    const c = constraints[index];
    const start = layout[index];
    if (!c || start === undefined) return [...layout];

    const wanted = snapSize(size, c);
    const delta = wanted - start;
    if (Math.abs(delta) < EPSILON) return [...layout];

    const others: number[] = [];
    for (let i = index + 1; i < layout.length; i++) others.push(i);
    for (let i = index - 1; i >= 0; i--) others.push(i);

    const out = [...layout];
    let remaining = Math.abs(delta);

    for (const other of others) {
        const oc = constraints[other];
        const os = layout[other];
        if (!oc || os === undefined || remaining < EPSILON) continue;

        if (delta > 0) {
            const room = os - lowLimit(os, oc);
            const take = Math.min(room, remaining);
            out[other] = os - take;
            remaining -= take;
        } else {
            if (isCollapsedSize(os, oc)) continue;
            const room = oc.max - os;
            const give = Math.min(room, remaining);
            out[other] = os + give;
            remaining -= give;
        }
    }

    const moved = Math.abs(delta) - remaining;
    const final = start + Math.sign(delta) * moved;

    if (isCollapsedSize(start, c) && delta > 0 && final < c.min - EPSILON) return [...layout];

    out[index] = final;
    return out;
}

/* -------------------------------------------------------------------------- */
/*  When the group itself changes size                                        */
/* -------------------------------------------------------------------------- */

export interface ReflowInput {
    layout: readonly number[];

    /** Limits resolved for the *new* size. */
    constraints: readonly PanelConstraints[];

    prevTotalPx: number;
    nextTotalPx: number;

    /** Panels that keep their pixel size. The rest absorb the change in proportion to their size. */
    keepPixelSize: readonly boolean[];
}

/**
 * Re-lays-out after the group grew or shrank. Plain panels keep their
 * percentage, so they scale with the group. Panels that keep their pixel size
 * (a sidebar, say) stay the same width and the others take the difference.
 * The result is always a valid layout for the new limits.
 */
export function reflowLayout({
    layout,
    constraints,
    prevTotalPx,
    nextTotalPx,
    keepPixelSize,
}: ReflowInput): number[] {
    const anyKept = keepPixelSize.some(Boolean);
    const canScale = prevTotalPx > 0 && nextTotalPx > 0;

    if (!anyKept || !canScale || keepPixelSize.every(Boolean)) {
        return normalizeLayout(layout, constraints);
    }

    const kept = layout.map((size, index) => {
        const c = constraints[index];
        if (!keepPixelSize[index] || !c) return undefined;

        const percent = (((size / 100) * prevTotalPx) / nextTotalPx) * 100;
        return snapSize(percent, c);
    });

    const keptTotal = sum(kept.map((size) => size ?? 0));
    const flexible = layout.reduce((total, size, index) => total + (kept[index] === undefined ? size : 0), 0);
    const room = Math.max(0, 100 - keptTotal);

    const scaled = layout.map((size, index) => {
        const fixed = kept[index];
        if (fixed !== undefined) return fixed;
        return flexible > 0 ? (size / flexible) * room : room / Math.max(layout.length, 1);
    });

    return normalizeLayout(scaled, constraints);
}

/* -------------------------------------------------------------------------- */
/*  Records, ARIA                                                             */
/* -------------------------------------------------------------------------- */

export function layoutToRecord(ids: readonly string[], layout: readonly number[]): ResizableLayout {
    const record: ResizableLayout = {};
    ids.forEach((id, index) => {
        record[id] = layout[index] ?? 0;
    });
    return record;
}

/** The sizes for `ids` from a record, or `undefined` if any is missing (a saved layout from other panels). */
export function recordToLayout(ids: readonly string[], record: Readonly<Record<string, number>>): number[] | undefined {
    const out: number[] = [];

    for (const id of ids) {
        const size = record[id];
        if (typeof size !== "number" || !Number.isFinite(size)) return undefined;
        out.push(size);
    }

    return out;
}

export interface SeparatorValues {
    now: number;
    min: number;
    max: number;
}

/**
 * `aria-valuenow/min/max` of the handle after panel `index`, as the ARIA
 * window-splitter pattern wants: the size of that panel, how small it can get
 * (0 if it can collapse) and how large the other panels let it get.
 */
export function separatorValues(
    layout: readonly number[],
    constraints: readonly PanelConstraints[],
    index: number,
): SeparatorValues {
    const c = constraints[index];
    const size = layout[index] ?? 0;
    if (!c) return { now: Math.round(size), min: 0, max: 100 };

    let room = 0;
    layout.forEach((other, i) => {
        const oc = constraints[i];
        if (i !== index && oc) room += Math.max(0, other - lowLimit(other, oc));
    });

    return {
        now: Math.round(size),
        min: Math.round(c.collapsible ? c.collapsedSize : c.min),
        max: Math.round(Math.min(c.max, size + room)),
    };
}
