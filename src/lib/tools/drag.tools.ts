// @docs-page
import { lockDragCursor } from "@/lib/tools/dragLock.tools";
import { reportError } from "@/lib/tools/reportError.tools";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * What `startDrag` needs from the press that begins a drag. A DOM
 * `PointerEvent` and a React `PointerEvent` both fit.
 */
export interface DragStartEvent {
    button: number;
    isPrimary: boolean;
    pointerId: number;
    pointerType: string;
    clientX: number;
    clientY: number;
    shiftKey: boolean;
    altKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
    /** The element the press landed on (the one the handler is attached to). */
    currentTarget: EventTarget | null;
    preventDefault(): void;
}

/** A rectangle in viewport coordinates, like the one `getBoundingClientRect()` returns. */
export interface DragRect {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

/** Something that leads to a `T`: the thing itself, a ref to it (`useRef`), or a function that returns it. */
export type DragSource<T> = T | { readonly current: T | null } | (() => T | null | undefined);

/**
 * An area to keep a drag inside. Measured when the drag starts.
 *
 * - an element, a ref to one, or a function returning one: its padding box (inside its border)
 * - a rectangle in viewport coordinates
 * - `"parent"`: the moving element's parent
 * - `"viewport"`: the window
 * - `"scroll"`: the scrollable area of the nearest ancestor that clips the element (the page when none does):
 *   where it can be without making that area any bigger. See `bounds` of `DragOptions`.
 */
export type DragBounds = DragSource<Element | DragRect> | "parent" | "viewport" | "scroll";

export type DragAxis = "x" | "y" | "both";

/** A grid in px: one step for both axes, or one per axis. */
export type DragSnap = number | { x?: number; y?: number };

/** Where the pointer is, and how far it has come. */
export interface DragPoint {
    /** The element being dragged. */
    element: HTMLElement;

    /** Pointer position, in viewport coordinates. Always the pointer's own, whatever `bounds`, `axis` and `snap` say. */
    x: number;
    y: number;

    /** Where the drag started. */
    startX: number;
    startY: number;

    /**
     * How far to move: the distance from the start, after `axis`, `snap` and `bounds` have had their say.
     * Positive is right and down. Apply this, not `x - startX`, to the thing you move.
     */
    dx: number;
    dy: number;

    pointerId: number;
    pointerType: string;

    /** The modifier keys held at this event. */
    shiftKey: boolean;
    altKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
}

/**
 * Why a drag ended.
 *
 * - `"release"`: the pointer was let go.
 * - `"lost"`: the browser took the pointer away (it left the window, say). Treated as finished, not cancelled.
 * - `"cancel"`: the browser cancelled the gesture (a touch became a scroll, a dialog opened).
 * - `"escape"`: the Escape key.
 * - `"stopped"`: your code called `cancel()`, the element unmounted, or the pointer could not be captured.
 */
export type DragEndReason = "release" | "lost" | "cancel" | "escape" | "stopped";

export interface DragEnd extends DragPoint {
    reason: DragEndReason;

    /** `true` for `"cancel"`, `"escape"` and `"stopped"`: the drag should be undone, not kept. */
    cancelled: boolean;
}

export interface DragOptions {
    /** The element to capture the pointer on and focus. Defaults to the event's `currentTarget`. */
    element?: HTMLElement;

    /**
     * The cursor to show over the whole page while dragging, so it doesn't flicker over other elements.
     * It is on every element, the dragged one and any link or button with a cursor of its own included
     * (see `lockDragCursor`).
     */
    cursor?: string;

    /** Stop the page selecting text during the drag, and show `cursor`. @default true */
    lockPage?: boolean;

    /**
     * Start only from a primary pointer: the first finger, not a second one. Leave it off to let two
     * fingers drag two different elements at once.
     *
     * @default false
     */
    primaryOnly?: boolean;

    /** Escape cancels the drag, and is kept from anything else listening (an enclosing dialog). @default true */
    cancelOnEscape?: boolean;

    /** Cancel the press's default action, which would otherwise start a text selection. @default true */
    preventDefault?: boolean;

    /** Move focus to the element when the drag starts. @default true */
    focus?: boolean;

    /**
     * Keep what you move inside an area: an element (its padding box), a ref to one, a function that returns
     * one, a rectangle in viewport coordinates, `"parent"` (the moving element's parent), `"viewport"` or
     * `"scroll"`. `dx` and `dy` stop growing when the moving element's edges reach the area, and the pointer
     * is free to carry on. The area is measured when the drag starts.
     *
     * An element bigger than the area can travel between the two positions where its edges touch it, so a
     * large image can be panned inside a small frame. One that starts outside can only move towards the area.
     *
     * Every drag has its own `bounds`, so containers are separate by nature: give each its own.
     *
     * Left out, it is `"scroll"`: the scrollable area of the nearest ancestor that clips the element, or of the
     * page. A moved element counts towards that area even when all it has is a `translate`, so one dragged past
     * the end of a scrolling list gives the list a scrollbar, and a page that was not scrolling one. Inside it the
     * element goes anywhere it could be without that. An element that is `position: fixed` is not in any scroll
     * area, so it is not held at all. Pass `false` for no limit, to let the element leave and make its container
     * scroll (a drag that also scrolls what it is in should work out its own: see `Sortable`).
     *
     * @default "scroll"
     */
    bounds?: DragBounds | false;

    /**
     * The element you move, when it isn't the one pressed: a grip on a card. Its size and position when the
     * drag starts are what `bounds` holds inside the area. Also `"parent"`'s starting point.
     *
     * @default the pressed element
     */
    target?: DragSource<Element>;

    /** Move along one axis only. The other `d` stays 0. @default "both" */
    axis?: DragAxis;

    /**
     * Round the distance moved to a grid, in px. It snaps the distance, so the element should start on the
     * grid. Applied before `bounds`, which a snap never goes past: at an edge the element sits on the edge.
     */
    snap?: DragSnap;

    /**
     * How far in px the pointer must move before a drag starts. A press released before that is a click:
     * `onStart` and `onEnd` never run, nothing is locked or marked, and the click goes on as normal.
     *
     * With a threshold `startDrag` returns the session at once, since the drag isn't accepted yet: `onStart`
     * runs when the distance is reached and can still refuse it. `session.started` tells which. `dx` and `dy`
     * still count from the press.
     *
     * @default 0
     */
    threshold?: number;

    /**
     * Capture the pointer on this element instead of `element`: one that stays in the document while the
     * pressed one is moved or re-rendered, such as the container of a list that is being reordered.
     *
     * @default the pressed element
     */
    capture?: DragSource<Element>;

    /** Called as the drag starts. Return `false` to refuse it: nothing else happens. */
    onStart?: (point: DragPoint) => boolean | void;

    /** Called on every pointer move. */
    onMove?: (point: DragPoint) => void;

    /** Called once, however the drag ended. Always called if `onStart` didn't refuse. */
    onEnd?: (end: DragEnd) => void;
}

export interface DragSession {
    readonly pointerId: number;

    /** Whether the press is still going: waiting for the `threshold`, or dragging. */
    readonly active: boolean;

    /** Whether it has become a drag (past the `threshold`, and `onStart` accepted it). `onEnd` is owed from then on. */
    readonly started: boolean;

    /** End the drag as cancelled (`reason: "stopped"`). Does nothing if it already ended. */
    cancel(): void;
}

/* -------------------------------------------------------------------------- */
/*  startDrag                                                                 */
/* -------------------------------------------------------------------------- */

const CANCELLING: ReadonlySet<DragEndReason> = new Set(["cancel", "escape", "stopped"]);

/** How far the moving element can go each way from where it started. Always includes 0. */
interface Limits {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
}

const isElement = (value: unknown): value is Element =>
    typeof value === "object" && value !== null && (value as Node).nodeType === 1;

const isRefLike = (value: unknown): value is { current: unknown } =>
    typeof value === "object" && value !== null && !isElement(value) && "current" in value;

const isRect = (value: unknown): value is DragRect =>
    typeof value === "object" &&
    value !== null &&
    [(value as DragRect).left, (value as DragRect).top, (value as DragRect).right, (value as DragRect).bottom].every(Number.isFinite);

/** Follows a function or a ref to what it leads to. */
function resolve(source: unknown): unknown {
    if (typeof source === "function") return source();
    return isRefLike(source) ? source.current : source;
}

/** The padding box of an element: where an absolutely positioned child can be, and what clips it. */
function paddingBox(element: Element): DragRect {
    const rect = element.getBoundingClientRect();
    const style = element.ownerDocument.defaultView?.getComputedStyle(element);
    const edge = (name: string) => Number.parseFloat(style?.getPropertyValue(name) ?? "") || 0;

    return {
        left: rect.left + edge("border-left-width"),
        top: rect.top + edge("border-top-width"),
        right: rect.right - edge("border-right-width"),
        bottom: rect.bottom - edge("border-bottom-width"),
    };
}

/* -------------------------------------------------------------------------- */
/*  Scroll area                                                               */
/* -------------------------------------------------------------------------- */

/**
 * The scrollable area of the nearest ancestor that clips an element, or of the page when none does: what the element
 * makes bigger by being somewhere. A transform doesn't move anything in the layout, but it counts as much as a
 * position does (and keeps counting when the ancestor clips it): drag one past the end of a scrolling list and the list
 * gets a scrollbar, and an autoscroll that follows the pointer makes it longer for as long as the pointer stays there.
 */
export interface ScrollArea {
    /**
     * Measures its size again, for when the layout changed. Pass the element that is being moved to leave out the
     * `translate` it has: it is the size of the area without that element's move that the element has to stay inside.
     */
    measure(moving?: HTMLElement): void;

    /** Where it is, in viewport coordinates. Read it when it is needed: it moves as its container scrolls. */
    box(): DragRect;
}

/** Overflow that clips: the content of such an element is cut off at its edge, scrolled or not. */
const CLIPS = /hidden|scroll|auto|clip|overlay/;

/** Is this style one that an element's `position: fixed` content is placed against? */
const holdsFixed = (style: CSSStyleDeclaration) =>
    style.transform !== "none" ||
    style.perspective !== "none" ||
    style.filter !== "none" ||
    /layout|paint|strict|content/.test(style.contain) ||
    /transform|perspective|filter/.test(style.willChange);

/** Is it one that an element's `position: absolute` content is placed against? */
const holdsAbsolute = (style: CSSStyleDeclaration) => style.position !== "static" || holdsFixed(style);

/**
 * The ancestor that clips an element, `"page"` when nothing does, `null` when nothing can: an element that is placed
 * against the window is not in any scroll area. Only what is in the element's containing blocks clips it: a scroller
 * in between that isn't one of them doesn't touch an absolutely positioned element.
 */
function clipperOf(element: Element): Element | "page" | null {
    const doc = element.ownerDocument;
    const view = doc.defaultView;
    if (!view) return "page";

    let position = view.getComputedStyle(element).position;

    for (let node = element.parentElement; node && node !== doc.body && node !== doc.documentElement; node = node.parentElement) {
        const style = view.getComputedStyle(node);

        if (position === "fixed" && holdsFixed(style)) position = "absolute";

        if (position === "absolute") {
            if (!holdsAbsolute(style)) continue;
            position = "relative";
        }

        if (position !== "fixed" && CLIPS.test(`${style.overflowX} ${style.overflowY}`)) return node;
    }

    return position === "fixed" ? null : "page";
}

/** The scroll area an element is in, or `null` if it is in none. */
export function scrollAreaOf(element: Element): ScrollArea | null {
    const clipper = clipperOf(element);
    if (!clipper) return null;

    const doc = element.ownerDocument;
    const isPage = clipper === "page";
    const container = isPage ? (doc.scrollingElement ?? doc.documentElement) : clipper;

    let width = 0;
    let height = 0;

    const measure = (moving?: HTMLElement) => {
        const saved = moving?.style.translate ?? "";
        if (moving) moving.style.translate = "none";

        // Never less than what is shown: that is the area even when what is in it is smaller.
        width = Math.max(container.scrollWidth, container.clientWidth);
        height = Math.max(container.scrollHeight, container.clientHeight);

        if (moving) moving.style.translate = saved;
    };

    measure();

    return {
        measure,

        box() {
            const rtl = doc.defaultView?.getComputedStyle(container).direction === "rtl";

            // The page's padding box is the window. Scrolling moves the content, not the box: `scrollLeft` is
            // negative in a right-to-left container, with the content's end where the box's is at 0.
            const origin = isPage ? { left: 0, top: 0 } : container.getBoundingClientRect();
            const inset = isPage ? { left: 0, top: 0 } : { left: container.clientLeft, top: container.clientTop };

            const left = origin.left + inset.left - container.scrollLeft + (rtl ? container.clientWidth - width : 0);
            const top = origin.top + inset.top - container.scrollTop;

            return { left, top, right: left + width, bottom: top + height };
        },
    };
}

function areaOf(bounds: DragBounds, target: Element): DragRect | null {
    if (bounds === "scroll") return scrollAreaOf(target)?.box() ?? null;

    if (bounds === "viewport") {
        const view = target.ownerDocument.defaultView;
        const root = target.ownerDocument.documentElement;
        return { left: 0, top: 0, right: root.clientWidth || view?.innerWidth || 0, bottom: root.clientHeight || view?.innerHeight || 0 };
    }

    const value = bounds === "parent" ? target.parentElement : resolve(bounds);
    if (isElement(value)) return paddingBox(value);
    return isRect(value) ? value : null;
}

/** How far the moving element can go each way before its edges meet the area. */
function limitsFor(bounds: DragBounds, moving: Element): Limits | null {
    const area = areaOf(bounds, moving);
    if (!area) return null;

    const rect = moving.getBoundingClientRect();

    // Sorting makes an element bigger than the area travel between the two positions where it touches it.
    // Including 0 means one that starts outside can still move, towards the area, without a jump.
    const span = (toStart: number, toEnd: number): [number, number] => [Math.min(toStart, toEnd, 0), Math.max(toStart, toEnd, 0)];
    const [minX, maxX] = span(area.left - rect.left, area.right - rect.right);
    const [minY, maxY] = span(area.top - rect.top, area.bottom - rect.bottom);

    return { minX, maxX, minY, maxY };
}

const stepOf = (snap: DragSnap | undefined, axis: "x" | "y") => {
    const step = typeof snap === "object" && snap !== null ? snap[axis] : snap;
    return typeof step === "number" && Number.isFinite(step) && step > 0 ? step : 0;
};

/** Rounds to the grid the same way each side of 0. */
const snapTo = (distance: number, step: number) => Math.sign(distance) * Math.round(Math.abs(distance) / step) * step;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Starts a pointer drag from a press, on any element, with no framework.
 * Call it from a `pointerdown` handler.
 *
 * It takes care of what every drag needs and is easy to get wrong. The
 * pointer is captured, so moves keep arriving when it leaves the element, the
 * window, or passes over an iframe. `onEnd` runs exactly once, whether the
 * pointer was released, the browser cancelled or took it away, Escape was
 * pressed, or `cancel()` was called; listeners, capture, focus and the page
 * lock are all released before it runs, so a callback that throws strands
 * nothing. The page is locked while the drag lasts (`cursor`, no text
 * selection), counted so overlapping drags restore it properly. Escape
 * cancels and reaches nothing else. Other pointers are ignored, so a second
 * finger can't disturb the drag. Callbacks that throw are reported with
 * `reportError` and the drag carries on. `data-dragging` is set on the
 * element for styling.
 *
 * `dx` and `dy` can be held to one axis, to a grid, and inside an area
 * (`axis`, `snap`, `bounds`), so a draggable stays in its container and two
 * containers never affect each other. Unless you say otherwise it also stays in
 * the scrollable area of what it is in, so dragging never makes a container
 * scroll (`bounds: false` turns that off). The pointer's own position (`x`, `y`)
 * is never altered.
 *
 * Moves are not throttled: one `onMove` per pointer event. Do your own
 * `requestAnimationFrame` batching if the work is heavy.
 *
 * With a `threshold`, a press only becomes a drag once the pointer has moved
 * that far, so a click on a draggable still is a click. Without one the drag
 * starts at the press.
 *
 * @returns The running drag, or `null` if it did not start: not the main
 * button, `onStart` returned `false` or threw, or the pointer could not be
 * captured. (With a `threshold` those are only known later, so the session
 * comes back at once and `session.started` tells whether the press became a
 * drag.)
 *
 * @example
 * element.addEventListener("pointerdown", (event) => {
 *     const origin = { x: element.offsetLeft, y: element.offsetTop };
 *
 *     startDrag(event, {
 *         cursor: "grabbing",
 *         onMove: ({ dx, dy }) => {
 *             element.style.left = `${origin.x + dx}px`;
 *             element.style.top = `${origin.y + dy}px`;
 *         },
 *         onEnd: ({ cancelled }) => {
 *             if (cancelled) element.style.left = element.style.top = "";
 *         },
 *     });
 * });
 */
export function startDrag(event: DragStartEvent, options: DragOptions = {}): DragSession | null {
    if (event.button !== 0 || (options.primaryOnly && !event.isPrimary)) return null;

    const element = options.element ?? (event.currentTarget as HTMLElement | null);
    if (!element) return null;

    const { pointerId } = event;
    const startX = event.clientX;
    const startY = event.clientY;

    const stepX = stepOf(options.snap, "x");
    const stepY = stepOf(options.snap, "y");
    let limits: Limits | null = null;

    /** The distance to move: the pointer's, held to the axis, the grid and the area, in that order. */
    const travel = (distance: number, lock: boolean, step: number, min: number, max: number) => {
        let moved = lock ? 0 : distance;
        if (step) moved = snapTo(moved, step);
        if (limits) moved = clamp(moved, min, max);
        return moved + 0; // -0 becomes 0
    };

    const pointOf = (source: DragStartEvent | PointerEvent): DragPoint => ({
        element,
        x: source.clientX,
        y: source.clientY,
        startX,
        startY,
        dx: travel(source.clientX - startX, options.axis === "y", stepX, limits?.minX ?? 0, limits?.maxX ?? 0),
        dy: travel(source.clientY - startY, options.axis === "x", stepY, limits?.minY ?? 0, limits?.maxY ?? 0),
        pointerId,
        pointerType: source.pointerType,
        shiftKey: source.shiftKey,
        altKey: source.altKey,
        ctrlKey: source.ctrlKey,
        metaKey: source.metaKey,
    });

    const threshold = typeof options.threshold === "number" && options.threshold > 0 ? options.threshold : 0;
    const doc = element.ownerDocument;

    let active = true;
    let started = false;
    let releaseLock: (() => void) | undefined;
    let captured = false;
    let captureElement: Element = element;
    let last = pointOf(event);

    const finish = (reason: DragEndReason) => {
        if (!active) return;
        active = false;

        doc.removeEventListener("pointermove", onMove, true);
        doc.removeEventListener("pointerup", onUp, true);
        doc.removeEventListener("pointercancel", onCancel, true);
        doc.removeEventListener("lostpointercapture", onLost, true);
        doc.removeEventListener("keydown", onKeyDown, true);

        // A press that never became a drag was a click: nothing was started, so nothing ends.
        if (!started) return;

        if (captured) {
            try {
                if (captureElement.hasPointerCapture?.(pointerId)) captureElement.releasePointerCapture(pointerId);
            } catch {
                // The pointer is already gone.
            }
        }

        element.removeAttribute("data-dragging");
        releaseLock?.();

        try {
            options.onEnd?.({ ...last, reason, cancelled: CANCELLING.has(reason) });
        } catch (error) {
            reportError(error);
        }
    };

    /**
     * Accepts the press as a drag: `onStart`, then the pointer, the page lock, the attribute and the bounds.
     * From here on `onEnd` is owed, exactly once. False if it was refused or could not be captured (in the
     * second case `onEnd` has already run).
     */
    const begin = (point: DragPoint, withPress: boolean): boolean => {
        const refused = (() => {
            try {
                return options.onStart?.(point) === false;
            } catch (error) {
                reportError(error);
                return true;
            }
        })();

        if (refused) return false;
        started = true;

        // Take the pointer. jsdom has no pointer capture, so there the drag simply follows the events it is
        // sent. A pointer that is there but can't be captured can't be followed either: give the drag up.
        const wanted = resolve(options.capture);
        if (isElement(wanted)) captureElement = wanted;

        if (typeof captureElement.setPointerCapture === "function") {
            try {
                captureElement.setPointerCapture(pointerId);
                captured = true;
            } catch {
                finish("stopped");
                return false;
            }
        }

        // Without this the press would start a text selection, and not focus the element.
        if (withPress) {
            if (options.preventDefault !== false) event.preventDefault();
            if (options.focus !== false) element.focus?.({ preventScroll: true });
        }

        if (options.lockPage !== false) releaseLock = lockDragCursor(options.cursor);
        element.setAttribute("data-dragging", "");

        // Measured now, after `onStart` has had its say about the layout, and not again: a drag is one
        // gesture in one layout. A bounds that can't be measured is reported and the drag goes on without it.
        const bounds = options.bounds === undefined ? "scroll" : options.bounds;
        if (bounds !== false) {
            try {
                const moving = (resolve(options.target) as Element | null | undefined) ?? element;
                limits = limitsFor(bounds, isElement(moving) ? moving : element);
            } catch (error) {
                reportError(error);
            }
        }

        return true;
    };

    const onMove = (move: PointerEvent) => {
        if (move.pointerId !== pointerId) return;

        if (!started) {
            if (Math.hypot(move.clientX - startX, move.clientY - startY) < threshold) return;

            last = pointOf(move);
            if (!begin(last, false)) {
                finish("stopped");
                return;
            }
        }

        last = pointOf(move);

        try {
            options.onMove?.(last);
        } catch (error) {
            reportError(error);
        }
    };

    const onUp = (up: PointerEvent) => {
        if (up.pointerId !== pointerId) return;
        last = pointOf(up);
        finish("release");
    };

    const onCancel = (cancel: PointerEvent) => {
        if (cancel.pointerId !== pointerId) return;
        last = pointOf(cancel);
        finish("cancel");
    };

    const onLost = (lost: PointerEvent) => {
        if (lost.pointerId !== pointerId) return;

        // A finger is captured by the element it touched, and taking the pointer from it (above) makes that
        // element report the loss. That is not the drag losing the pointer.
        if (captured && lost.target !== captureElement) return;

        finish("lost");
    };

    const onKeyDown = (key: KeyboardEvent) => {
        // Before the threshold there is no drag to cancel, so Escape is left for whoever else wants it.
        if (!started || key.key !== "Escape" || options.cancelOnEscape === false) return;

        key.preventDefault();
        key.stopPropagation();
        finish("escape");
    };

    if (threshold === 0) {
        if (!begin(last, true)) return null;
    } else {
        // The press itself can't wait: its default action happens when it is dispatched.
        if (options.preventDefault !== false) event.preventDefault();
        if (options.focus !== false) element.focus?.({ preventScroll: true });
    }

    // The document, in the capture phase: a handler that stops propagation
    // further down can't make the drag miss its end.
    doc.addEventListener("pointermove", onMove, true);
    doc.addEventListener("pointerup", onUp, true);
    doc.addEventListener("pointercancel", onCancel, true);
    doc.addEventListener("lostpointercapture", onLost, true);
    doc.addEventListener("keydown", onKeyDown, true);

    return {
        pointerId,
        get active() {
            return active;
        },
        get started() {
            return started;
        },
        cancel: () => finish("stopped"),
    };
}
