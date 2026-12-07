import {
    scrollAreaOf,
    startDrag,
    type DragAxis,
    type DragBounds,
    type DragPoint,
    type DragRect,
    type DragSession,
    type DragStartEvent,
    type ScrollArea,
} from "@/lib/tools/drag.tools";
import { callSafely } from "@/lib/tools/reportError.tools";
import {
    DEFAULT_MESSAGES,
    crossedCenter,
    moveValue,
    sameOrder,
    scrollSpeed,
    type Point,
    type SortChange,
    type SortOrientation,
    type SortSource,
    type SortableMessages,
} from "@/components/ui/sortable/sortable.tools";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface SortableDragStart {
    id: string;
    index: number;
    source: "pointer" | "keyboard";
}

export interface SortableDragEnd {
    id: string;

    /** The index it had when the drag began, and the one it has now. */
    from: number;
    to: number;

    /** Escape (or the browser) cancelled it: the order was put back. */
    cancelled: boolean;
    source: "pointer" | "keyboard";

    /** The order after the drag. */
    value: string[];
}

/** What a `getTarget` function is told. */
export interface SortTargetArgs {
    /** The item being dragged. */
    activeId: string;

    /** Where the pointer is, in viewport coordinates. */
    x: number;
    y: number;

    /** The order right now. */
    order: readonly string[];

    /** An item's element, or `null` if it isn't rendered. */
    getElement: (id: string) => HTMLElement | null;
}

/** Decides which item the dragged one should take the place of. Return `null` to leave the order alone. */
export type SortTarget = (args: SortTargetArgs) => string | null | undefined;

export interface SortableStoreOptions {
    orientation: SortOrientation;
    threshold: number;
    axis: DragAxis | undefined;
    bounds: DragBounds | false | undefined;
    animate: boolean;
    duration: number;
    autoScroll: boolean;
    getTarget: SortTarget | undefined;
    messages: SortableMessages;

    /** Asks for a new order. The owner decides whether to take it. */
    onReorder: (next: string[], change: SortChange) => void;
    onDragStart: ((event: SortableDragStart) => void) | undefined;
    onDragEnd: ((event: SortableDragEnd) => void) | undefined;
}

export interface SortableStore {
    attachRoot(element: HTMLElement | null): void;
    attachLive(element: HTMLElement | null): void;
    setOptions(options: SortableStoreOptions): void;

    /** An item's element. Returns what undoes it. */
    register(id: string, element: HTMLElement): () => void;
    setEntry(id: string, entry: { disabled: boolean; label: string | undefined }): void;
    setHandle(id: string, handle: HTMLElement | null): void;
    handleOf(id: string): HTMLElement | null;

    /** Called while rendering with an order about to be committed: notes where everything is, to animate from. */
    willChange(next: readonly string[]): void;

    /** Called after each commit, with the order that is now on screen. */
    committed(next: readonly string[]): void;

    /** A press on an item. Starts a drag once the pointer has moved `threshold` px. */
    press(event: DragStartEvent, id: string, pressed: HTMLElement): void;

    pick(id: string): boolean;
    step(by: number | "start" | "end"): boolean;
    drop(): void;
    cancel(): void;
    blurred(id: string): void;

    /** Ends what is going on as cancelled (a list or an item was disabled). Only if it is `id`'s, when given. */
    stop(id?: string): void;

    /** Moves an item to an index, as code asked to. */
    move(id: string, to: number): boolean;

    /** Where an item is in the order that is on screen or about to be (`-1` if it isn't in it). */
    indexOf(id: string): number;

    getActiveId(): string | null;
    isPicked(id: string): boolean;
    isSorting(): boolean;
    subscribe(listener: () => void): () => void;

    /** Lets go of everything. The store stays usable (StrictMode remounts it). */
    destroy(): void;
}

interface Entry {
    element: HTMLElement;
    disabled: boolean;
    label: string | undefined;
}

interface Scroller {
    element: Element;

    /** The page itself (`document.scrollingElement`). */
    page: boolean;
}

interface Active {
    id: string;
    source: "pointer" | "keyboard";
    element: HTMLElement;
    from: number;
    startOrder: readonly string[];
    cancelled: boolean;
    ending: boolean;

    /* Pointer drags only. */
    scrollers: Scroller[];
    /** What the scrollers had scrolled when the drag began. */
    scrolled: Point;
    /** How far the item's place in the layout has moved since then. */
    shift: Point;
    /** Stops listening for scrolling. */
    unlisten: (() => void) | null;
    /** Where the pointer is held to be: the press plus the distance moved, so `axis`, `bounds` and `snap` apply. */
    x: number;
    y: number;
    /** Where the pointer really is, for scrolling. */
    rx: number;
    ry: number;
    /** What the item can't make bigger by being moved: the scrollable area it is in. `null`: nothing holds it. */
    area: ScrollArea | null;
    dx: number;
    dy: number;
    tx: number;
    ty: number;
    transition: TransitionStyle | null;
    autoScroll: { x: Scroller | null; y: Scroller | null; vx: number; vy: number; frame: number };
}

interface Before {
    order: readonly string[];
    rects: Map<string, { left: number; top: number }>;
    tx: number;
    ty: number;
}

const EASING = "cubic-bezier(0.2, 0, 0, 1)";
const SCROLL_ZONE = 64;
const SCROLL_SPEED = 18;

const DEFAULTS: SortableStoreOptions = {
    orientation: "both",
    threshold: 4,
    axis: undefined,
    bounds: undefined,
    animate: true,
    duration: 200,
    autoScroll: true,
    getTarget: undefined,
    messages: DEFAULT_MESSAGES,
    onReorder: () => {},
    onDragStart: undefined,
    onDragEnd: undefined,
};

/* -------------------------------------------------------------------------- */
/*  DOM helpers                                                               */
/* -------------------------------------------------------------------------- */

const frame = (callback: () => void) =>
    typeof requestAnimationFrame === "function" ? requestAnimationFrame(callback) : (setTimeout(callback, 16) as unknown as number);
const unframe = (id: number) => (typeof cancelAnimationFrame === "function" ? cancelAnimationFrame(id) : clearTimeout(id));

const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The elements that can scroll, from the nearest outwards, ending with the page. */
function scrollersOf(element: Element): Scroller[] {
    const doc = element.ownerDocument;
    const page = doc.scrollingElement ?? doc.documentElement;
    const found: Scroller[] = [];

    for (let node = element.parentElement; node && node !== page; node = node.parentElement) {
        const style = doc.defaultView?.getComputedStyle(node);
        if (style && /auto|scroll|overlay/.test(`${style.overflowX} ${style.overflowY}`)) found.push({ element: node, page: false });
    }

    found.push({ element: page, page: true });
    return found;
}

function scrolledBy(scrollers: readonly Scroller[]): Point {
    let x = 0;
    let y = 0;
    for (const { element } of scrollers) {
        x += element.scrollLeft;
        y += element.scrollTop;
    }
    return { x, y };
}

/** The part of a scroller you can see, in viewport coordinates. */
function visibleBox(scroller: Scroller) {
    const view = scroller.element.ownerDocument.documentElement;
    const viewport = { left: 0, top: 0, right: view.clientWidth, bottom: view.clientHeight };
    if (scroller.page) return viewport;

    const rect = scroller.element.getBoundingClientRect();
    return {
        left: Math.max(rect.left, viewport.left),
        top: Math.max(rect.top, viewport.top),
        right: Math.min(rect.right, viewport.right),
        bottom: Math.min(rect.bottom, viewport.bottom),
    };
}

function canScroll(element: Element, axis: "x" | "y", direction: number): boolean {
    if (axis === "x") return direction < 0 ? element.scrollLeft > 0 : element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
    return direction < 0 ? element.scrollTop > 0 : element.scrollTop + element.clientHeight < element.scrollHeight - 1;
}

const TRANSITION_PARTS = ["transitionProperty", "transitionDuration", "transitionDelay", "transitionTimingFunction"] as const;

/** What an element had set inline for its transitions. */
type TransitionStyle = Record<(typeof TRANSITION_PARTS)[number], string>;

/** A comma list, split where the commas are not inside brackets (`cubic-bezier(0, 0, 1, 1), ease`). */
function splitList(list: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let from = 0;

    for (let i = 0; i < list.length; i++) {
        const char = list[i];
        if (char === "(") depth++;
        else if (char === ")") depth--;
        else if (char === "," && depth === 0) {
            parts.push(list.slice(from, i).trim());
            from = i + 1;
        }
    }

    parts.push(list.slice(from).trim());
    return parts;
}

/**
 * Takes `translate` out of the transitions of an element that is following the pointer: a transition on it
 * would make it lag behind. The rest of them (a lift, a shadow) keep going. Returns what to put back.
 */
function withoutTranslateTransition(element: HTMLElement): TransitionStyle {
    const saved = {} as TransitionStyle;
    for (const part of TRANSITION_PARTS) saved[part] = element.style[part];

    const computed = getComputedStyle(element);
    const properties = splitList(computed.transitionProperty);

    if (properties.includes("all")) {
        // `all` can't be told to leave one property out.
        element.style.transitionProperty = "none";
    } else if (properties.includes("translate")) {
        // The other lists repeat to the length of the property list: do that, then drop the same entries.
        const keep = properties.map((name) => name !== "translate");

        for (const part of TRANSITION_PARTS) {
            const list = splitList(computed[part]);
            const values = properties.map((_, i) => list[i % list.length] ?? "");
            element.style[part] = values.filter((_, i) => keep[i]).join(", ") || (part === "transitionProperty" ? "none" : "");
        }
    }

    return saved;
}

function restoreTransition(element: HTMLElement, saved: TransitionStyle) {
    for (const part of TRANSITION_PARTS) {
        if (saved[part]) element.style[part] = saved[part];
        else element.style.removeProperty(part.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`));
    }
}

/* -------------------------------------------------------------------------- */
/*  The store                                                                 */
/* -------------------------------------------------------------------------- */

export function createSortableStore(): SortableStore {
    let root: HTMLElement | null = null;
    let live: HTMLElement | null = null;
    let options = DEFAULTS;

    /** The order that is on screen. */
    let order: readonly string[] = [];

    const entries = new Map<string, Entry>();

    // Kept apart from the entries: a handle is attached before the item around it is.
    const handles = new Map<string, HTMLElement>();
    const byElement = new Map<Element, string>();
    const listeners = new Set<() => void>();

    let active: Active | null = null;
    let session: DragSession | null = null;

    /** The order asked for and not yet on screen. */
    let inflight: string[] | null = null;
    let inflightWatch = 0;

    /** The active item was asked to move: say where it went, once the list has taken it. */
    let moved = false;

    /** An order that was asked for and never came: not asked for again, pointer move after pointer move. */
    let declined: readonly string[] | null = null;

    let before: Before | null = null;
    const animations = new Map<Element, Animation>();

    const notify = () => listeners.forEach((listener) => listener());

    const indexOf = (id: string) => (inflight ?? order).indexOf(id);

    function labelOf(id: string): string {
        const entry = entries.get(id);
        if (!entry) return id;

        const text = (entry.element.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
        return entry.label ?? entry.element.getAttribute("aria-label") ?? (text || id);
    }

    function announce(kind: "pickedUp" | "moved" | "dropped" | "cancelled", id: string, position: number) {
        if (!live) return;
        live.textContent = options.messages[kind](labelOf(id), position + 1, (inflight ?? order).length);
    }

    function focusTarget(id: string): HTMLElement | null {
        return handles.get(id) ?? entries.get(id)?.element ?? null;
    }

    /** Moving an element in the document drops its focus: take it back if it is lost. */
    function restoreFocus(id: string, force: boolean) {
        const target = focusTarget(id);
        if (!target?.isConnected) return;

        const current = target.ownerDocument.activeElement;
        if (force || !current || current === target.ownerDocument.body) target.focus({ preventScroll: true });
    }

    /* ----------------------------------------------------------- requests */

    /** Nobody answered the request: forget it, and don't ask for the same thing again until something changes. */
    function releaseInflight() {
        declined = inflight;
        inflight = null;
        if (inflightWatch) unframe(inflightWatch);
        inflightWatch = 0;

        if (active?.ending) finalize();
    }

    /** Asks for an order. If the owner declines (a controlled list that doesn't update), nothing comes of it. */
    function request(next: string[], change: SortChange) {
        inflight = next;

        // Two frames is long enough for a render that is going to happen to have happened.
        if (inflightWatch) unframe(inflightWatch);
        inflightWatch = frame(() => {
            inflightWatch = frame(() => {
                inflightWatch = 0;
                if (inflight === next) releaseInflight();
            });
        });

        callSafely(options.onReorder, next, change);
    }

    /* ---------------------------------------------------------- positions */

    /**
     * Holds a move inside the scrollable area the item is in. It is placed with `translate`, which changes nothing
     * in the layout and still makes its container's scrollable area bigger: drag it past the end of a scrolling row and
     * the row grows a scrollbar, and the autoscroll that follows the pointer there makes it longer. The area is
     * measured without the item's move (see `measure`), and the move is the one that keeps the item's edges in it.
     */
    function keepInArea(a: Active, x: number, y: number): Point {
        if (!a.area) return { x, y };

        // Where its place is: where it is, less the move the last frame gave it.
        const rect = a.element.getBoundingClientRect();
        const box = a.area.box();

        // The same range as a `bounds` has: an item bigger than the area travels between the two positions where its
        // edges touch it, and 0 is in it, so one that sits outside can still move towards the area.
        const span = (toStart: number, toEnd: number): [number, number] => [Math.min(toStart, toEnd, 0), Math.max(toStart, toEnd, 0)];
        const [minX, maxX] = span(box.left - (rect.left - a.tx), box.right - (rect.right - a.tx));
        const [minY, maxY] = span(box.top - (rect.top - a.ty), box.bottom - (rect.bottom - a.ty));

        return { x: Math.min(Math.max(x, minX), maxX), y: Math.min(Math.max(y, minY), maxY) };
    }

    /** Puts the dragged item under the pointer, whatever the layout under it has done since. */
    function place() {
        const a = active;
        if (!a || a.source !== "pointer") return;

        const style = a.element.style;

        const scrolled = scrolledBy(a.scrollers);
        const { x, y } = keepInArea(a, a.dx + (scrolled.x - a.scrolled.x) - a.shift.x, a.dy + (scrolled.y - a.scrolled.y) - a.shift.y);
        a.tx = x;
        a.ty = y;
        style.translate = `${a.tx}px ${a.ty}px`;

        // How far it has been taken from its place, for styling.
        style.setProperty("--sortable-x", `${a.tx}px`);
        style.setProperty("--sortable-y", `${a.ty}px`);
    }

    /**
     * Where an item is in the layout: its rectangle without the slide it is in the middle of. The pointer is
     * tested against this, not against what is on screen, or an item that has just been swapped (and sits right
     * under the pointer for its first frame) would be swapped back.
     */
    function layoutRect(element: HTMLElement): DragRect {
        const rect = element.getBoundingClientRect();
        if (!animations.has(element)) return rect;

        const [x = "0", y = "0"] = getComputedStyle(element).translate.split(" ");
        const dx = parseFloat(x) || 0;
        const dy = parseFloat(y) || 0;
        return { left: rect.left - dx, right: rect.right - dx, top: rect.top - dy, bottom: rect.bottom - dy };
    }

    /** The items under a point, nearest first. */
    function elementsAt(x: number, y: number): Element[] {
        const scope = (root?.getRootNode() ?? document) as Document | ShadowRoot;
        if (typeof scope.elementsFromPoint === "function") return scope.elementsFromPoint(x, y);

        // No hit testing (jsdom): the items whose rectangles hold the point, the later in the document the nearer.
        const hits: Element[] = [];
        for (const { element } of entries.values()) {
            const rect = element.getBoundingClientRect();
            if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) hits.push(element);
        }
        return hits.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1));
    }

    /**
     * The middle of the dragged item's place in the list (not of the item, which is under the pointer), measured
     * now: a layout that moves things with its own transitions is where it is on screen, not where it is going.
     */
    function slotCenter(a: Active): Point {
        const rect = a.element.getBoundingClientRect();
        return {
            x: (rect.left + rect.right) / 2 - a.tx,
            y: (rect.top + rect.bottom) / 2 - a.ty,
        };
    }

    /** The item the dragged one should change places with, if any. */
    function pickTarget(a: Active): string | null {
        if (options.getTarget) {
            try {
                const id = options.getTarget({ activeId: a.id, x: a.x, y: a.y, order, getElement: (item) => entries.get(item)?.element ?? null });
                return id && id !== a.id && order.includes(id) ? id : null;
            } catch (error) {
                callSafely(() => {
                    throw error;
                });
                return null;
            }
        }

        for (const hit of elementsAt(a.x, a.y)) {
            const item = hit.closest("[data-sortable-item]");
            const id = item ? byElement.get(item) : undefined;
            if (!id || id === a.id) continue;

            // Only the nearest item counts: one behind it is not what the pointer is on.
            const element = entries.get(id)?.element;
            if (!element) return null;

            const rect = layoutRect(element);

            return crossedCenter({ x: a.x, y: a.y }, rect, slotCenter(a), order.indexOf(id) > order.indexOf(a.id)) ? id : null;
        }

        return null;
    }

    function sort() {
        const a = active;
        // After a drop the swaps that were behind the pointer still catch up. After a cancel there is only the way back.
        if (!a || a.source !== "pointer" || (a.ending && a.cancelled) || inflight) return;

        const target = pickTarget(a);
        if (!target) return;

        const from = order.indexOf(a.id);
        const next = moveValue(order, a.id, order.indexOf(target));
        if (!next || (declined && sameOrder(declined, next))) return;

        request(next, { id: a.id, from, to: next.indexOf(a.id), source: "pointer" });
        moved = true;
    }

    /* ---------------------------------------------------------- scrolling */

    function stopScrolling(a: Active) {
        if (a.autoScroll.frame) unframe(a.autoScroll.frame);
        a.autoScroll = { x: null, y: null, vx: 0, vy: 0, frame: 0 };

        a.unlisten?.();
        a.unlisten = null;
    }

    function scrollTick(a: Active) {
        a.autoScroll.frame = 0;
        if (active !== a || a.ending) return;

        const { x, y, vx, vy } = a.autoScroll;
        if (x && vx) x.element.scrollLeft += vx;
        if (y && vy) y.element.scrollTop += vy;

        place();
        sort();
        updateScrolling(a);
    }

    /** Works out whether the pointer is at the edge of something that can scroll, and keeps it scrolling while it is. */
    function updateScrolling(a: Active) {
        if (!options.autoScroll) return;

        let sx: Scroller | null = null;
        let sy: Scroller | null = null;
        let vx = 0;
        let vy = 0;

        for (const scroller of a.scrollers) {
            const box = visibleBox(scroller);

            if (!sx) {
                const speed = scrollSpeed(a.rx, box.left, box.right, SCROLL_ZONE, SCROLL_SPEED);
                if (speed !== 0 && canScroll(scroller.element, "x", speed)) [sx, vx] = [scroller, speed];
            }
            if (!sy) {
                const speed = scrollSpeed(a.ry, box.top, box.bottom, SCROLL_ZONE, SCROLL_SPEED);
                if (speed !== 0 && canScroll(scroller.element, "y", speed)) [sy, vy] = [scroller, speed];
            }
            if (sx && sy) break;
        }

        Object.assign(a.autoScroll, { x: sx, y: sy, vx, vy });
        if ((vx || vy) && !a.autoScroll.frame) a.autoScroll.frame = frame(() => scrollTick(a));
    }

    /* -------------------------------------------------------- animations */

    function runAnimations(b: Before) {
        // Out of the way first, so that what is measured below is the layout and nothing else.
        for (const animation of animations.values()) animation.cancel();
        animations.clear();

        const a = active;
        const animate = options.animate && !reducedMotion();

        // The layout has changed: so may the area. The dragged item is not in it, for what it is held inside is the
        // area without it, and the other items are in their places, not where they slide from.
        if (a?.source === "pointer") a.area?.measure(a.element);

        for (const [id, entry] of entries) {
            const was = b.rects.get(id);
            if (!was) continue;

            const rect = entry.element.getBoundingClientRect();

            // The dragged item is under the pointer, not in its place: all that matters is how its place moved.
            if (a?.source === "pointer" && a.id === id) {
                const moveX = rect.left - was.left - (a.tx - b.tx);
                const moveY = rect.top - was.top - (a.ty - b.ty);
                a.shift.x += moveX;
                a.shift.y += moveY;
                continue;
            }

            const dx = was.left - rect.left;
            const dy = was.top - rect.top;
            if (!animate || (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) || typeof entry.element.animate !== "function") continue;

            play(entry.element, dx, dy);
        }
    }

    function play(element: HTMLElement, dx: number, dy: number, onDone?: () => void) {
        // `add` lays the motion on top of any `translate` the item has of its own, instead of replacing it.
        const animation = element.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }], {
            duration: options.duration,
            easing: EASING,
            composite: "add",
        });

        animations.set(element, animation);

        const done = () => {
            if (animations.get(element) === animation) animations.delete(element);
            onDone?.();
        };
        animation.onfinish = () => {
            done();

            // Items that were in the way have got out of it: the pointer may be past one now.
            if (animations.size === 0 && active?.source === "pointer" && !active.ending && !inflight) sort();
        };
        animation.oncancel = done;
    }

    /* --------------------------------------------------------------- ends */

    function clean(a: Active) {
        const style = a.element.style;

        if (a.source === "pointer") {
            style.removeProperty("translate");
            style.removeProperty("--sortable-x");
            style.removeProperty("--sortable-y");
            if (a.transition) restoreTransition(a.element, a.transition);
        }

        a.element.removeAttribute("data-dragging");
        root?.removeAttribute("data-sorting");
    }

    /** Lets go of a drag without telling anyone: the item went away, or the whole list did. */
    function abort() {
        const a = active;
        if (!a) return;

        moved = false;

        active = null;
        stopScrolling(a);
        a.element.removeAttribute("data-settling");
        clean(a);

        inflight = null;
        if (inflightWatch) unframe(inflightWatch);
        inflightWatch = 0;
        notify();
    }

    /** The drag is over and the order has settled: put the item in its place, and say so. */
    function finalize() {
        const a = active;
        if (!a) return;

        moved = false;

        active = null;
        stopScrolling(a);

        const final = inflight ?? order;
        const to = final.indexOf(a.id);
        const element = a.element;
        const { tx, ty } = a;

        clean(a);

        if (a.source === "pointer") {
            const settle =
                options.animate && !reducedMotion() && typeof element.animate === "function" && (Math.abs(tx) > 0.5 || Math.abs(ty) > 0.5);

            if (settle) play(element, tx, ty, () => element.removeAttribute("data-settling"));
            else element.removeAttribute("data-settling");

            restoreFocus(a.id, false);
        }

        announce(a.cancelled ? "cancelled" : "dropped", a.id, to);
        notify();

        callSafely(options.onDragEnd, { id: a.id, from: a.from, to, cancelled: a.cancelled, source: a.source, value: [...final] });
    }

    /** A pointer drag has ended, by any means. */
    function end(cancelled: boolean, point?: DragPoint) {
        const a = active;
        if (!a || a.source !== "pointer" || a.ending) return;

        stopScrolling(a);
        a.ending = true;
        a.cancelled = cancelled;

        // The tool has taken `data-dragging` off; the item is still on its way home.
        a.element.setAttribute("data-settling", "");

        if (cancelled) {
            const base = inflight ?? order;
            if (!sameOrder(base, a.startOrder)) {
                request([...a.startOrder], { id: a.id, from: base.indexOf(a.id), to: a.from, source: "pointer" });
            }
        } else if (point) {
            // It is dropped where the pointer is, not where the list had got to: a fast flick can let go while
            // the swaps (each one waits for the list to render) are still catching up.
            a.x = point.startX + point.dx;
            a.y = point.startY + point.dy;
            a.dx = point.dx;
            a.dy = point.dy;
            sort();
            place();
        }

        if (!inflight) finalize();
    }

    /* -------------------------------------------------------------- begin */

    function begin(id: string, point: DragPoint): boolean {
        if (active?.source === "keyboard") drop();
        if (active) return false;

        const entry = entries.get(id);
        if (!entry || entry.disabled || !order.includes(id)) return false;

        const element = entry.element;

        // Picked up again before it had settled: from here it is where it is.
        animations.get(element)?.cancel();
        element.removeAttribute("data-settling");

        const rect = element.getBoundingClientRect();
        const scrollers = scrollersOf(element);

        // Measured before the item is lifted (a `data-dragging` style may scale it), and held to for the drag.
        const area = options.bounds === false ? null : scrollAreaOf(element);
        area?.measure(element);

        const a: Active = {
            id,
            source: "pointer",
            element,
            from: order.indexOf(id),
            startOrder: order,
            cancelled: false,
            ending: false,
            scrollers,
            scrolled: scrolledBy(scrollers),
            shift: { x: 0, y: 0 },
            unlisten: null,
            x: point.startX + point.dx,
            y: point.startY + point.dy,
            rx: point.x,
            ry: point.y,
            area,
            dx: point.dx,
            dy: point.dy,
            tx: 0,
            ty: 0,
            transition: null,
            autoScroll: { x: null, y: null, vx: 0, vy: 0, frame: 0 },
        };

        active = a;
        declined = null;

        element.setAttribute("data-dragging", "");
        root?.setAttribute("data-sorting", "pointer");
        a.transition = withoutTranslateTransition(element);

        // Scrolling with the wheel, a scrollbar or the keys moves the list under a pointer that is not moving.
        const doc = element.ownerDocument;
        const onScroll = () => {
            if (active !== a || a.ending) return;
            sort();
            place();
        };
        doc.addEventListener("scroll", onScroll, { capture: true, passive: true });
        a.unlisten = () => doc.removeEventListener("scroll", onScroll, true);

        announce("pickedUp", id, a.from);
        notify();
        callSafely(options.onDragStart, { id, index: a.from, source: "pointer" });

        // Not placed under the pointer yet: the tool measures `bounds` from the item where it is, once this
        // returns, and `onMove` follows at once.
        return true;
    }

    function move(point: DragPoint) {
        const a = active;
        if (!a || a.source !== "pointer" || a.ending) return;

        a.x = point.startX + point.dx;
        a.y = point.startY + point.dy;
        a.rx = point.x;
        a.ry = point.y;
        a.dx = point.dx;
        a.dy = point.dy;

        // Decide with the item where the last frame put it (nothing has been written since), then move it.
        sort();
        place();
        updateScrolling(a);
    }

    /* --------------------------------------------------------------- keys */

    function pick(id: string): boolean {
        if (active) return false;

        const entry = entries.get(id);
        if (!entry || entry.disabled || !order.includes(id)) return false;

        active = {
            id,
            source: "keyboard",
            element: entry.element,
            from: order.indexOf(id),
            startOrder: order,
            cancelled: false,
            ending: false,
            scrollers: [],
            scrolled: { x: 0, y: 0 },
            shift: { x: 0, y: 0 },
            unlisten: null,
            x: 0,
            y: 0,
            rx: 0,
            ry: 0,
            area: null,
            dx: 0,
            dy: 0,
            tx: 0,
            ty: 0,
            transition: null,
            autoScroll: { x: null, y: null, vx: 0, vy: 0, frame: 0 },
        };

        entry.element.setAttribute("data-dragging", "");
        root?.setAttribute("data-sorting", "keyboard");

        announce("pickedUp", id, active.from);
        notify();
        callSafely(options.onDragStart, { id, index: active.from, source: "keyboard" });
        return true;
    }

    function step(by: number | "start" | "end"): boolean {
        const a = active;
        if (!a || a.source !== "keyboard") return false;

        // Presses that come before the last one is on screen build on each other.
        const base = inflight ?? order;
        const from = base.indexOf(a.id);
        const to = by === "start" ? 0 : by === "end" ? base.length - 1 : from + by;

        const next = moveValue(base, a.id, to);
        if (!next) return false;

        request(next, { id: a.id, from, to: next.indexOf(a.id), source: "keyboard" });
        moved = true;
        return true;
    }

    function drop() {
        const a = active;
        if (!a || a.source !== "keyboard") return;

        a.cancelled = false;
        finalize();
    }

    function cancel() {
        const a = active;
        if (!a || a.source !== "keyboard") return;

        const base = inflight ?? order;
        if (!sameOrder(base, a.startOrder)) request([...a.startOrder], { id: a.id, from: base.indexOf(a.id), to: a.from, source: "keyboard" });

        a.cancelled = true;
        finalize();
    }

    /* -------------------------------------------------------------- store */

    const store: SortableStore = {
        attachRoot(element) {
            root = element;
        },

        attachLive(element) {
            live = element;
        },

        setOptions(next) {
            options = next;
        },

        register(id, element) {
            const entry = entries.get(id);
            entries.set(id, { element, disabled: entry?.disabled ?? false, label: entry?.label });
            byElement.set(element, id);

            return () => {
                // A re-registration with another element (a changed `ref`) is not this one going away.
                if (entries.get(id)?.element !== element) return;

                entries.delete(id);
                byElement.delete(element);

                const held = active;
                if (held?.id !== id) return;

                // Detached is not gone. React in development (StrictMode) detaches the ref of an item that has moved
                // in the list, and attaches it again straight away: dragging an item to a later place moves the
                // item itself, so that is what the drag would have been cancelled by. If it is back by the end of
                // this task nothing happened; if not, its item went away, and `committed` has most likely said so
                // already.
                queueMicrotask(() => {
                    if (active !== held || entries.get(id)?.element === held.element) return;

                    const running = session;
                    abort();
                    running?.cancel();
                });
            };
        },

        setEntry(id, { disabled, label }) {
            const entry = entries.get(id);
            if (entry) Object.assign(entry, { disabled, label });
        },

        setHandle(id, handle) {
            if (handle) handles.set(id, handle);
            else handles.delete(id);
        },

        handleOf: (id) => handles.get(id) ?? null,

        willChange(next) {
            if (entries.size === 0 || sameOrder(next, order)) return;
            if (!options.animate && !active) return;
            if (before && sameOrder(before.order, next)) return;

            const rects = new Map<string, { left: number; top: number }>();
            for (const [id, entry] of entries) {
                const rect = entry.element.getBoundingClientRect();
                rects.set(id, { left: rect.left, top: rect.top });
            }

            before = { order: next, rects, tx: active?.tx ?? 0, ty: active?.ty ?? 0 };
        },

        committed(next) {
            const changed = !sameOrder(order, next);
            if (changed) declined = null;
            order = next;

            if (inflight && sameOrder(inflight, next)) {
                inflight = null;
                if (inflightWatch) unframe(inflightWatch);
                inflightWatch = 0;
            }

            if (before && sameOrder(before.order, next)) runAnimations(before);
            before = null;

            const a = active;
            if (a) {
                if (!entries.has(a.id) || !next.includes(a.id)) {
                    // Its item was taken out of the list.
                    const running = session;
                    abort();
                    running?.cancel();
                    return;
                }

                if (moved && changed) {
                    moved = false;
                    announce("moved", a.id, next.indexOf(a.id));
                }

                if (a.source === "keyboard") {
                    restoreFocus(a.id, false);
                    a.element.scrollIntoView?.({ block: "nearest", inline: "nearest" });
                } else {
                    // Its place may have moved: keep the item under the pointer (or where it was let go).
                    place();
                    sort();
                }

                if (a.ending && !inflight) finalize();
            }
        },

        press(event, id, pressed) {
            if (active?.source === "keyboard") drop();
            if (session?.active || active) return;

            const entry = entries.get(id);
            if (!entry || entry.disabled) return;

            // The press is a focus too, which the tool's cancelled press default would have taken away.
            focusTarget(id)?.focus?.({ preventScroll: true });

            const started = startDrag(event, {
                element: pressed,
                target: entry.element,
                capture: root ?? undefined,
                threshold: options.threshold,
                axis: options.axis,
                // The tool measures `bounds` once, when the drag starts. The scrollable area has to be kept as the list
                // scrolls and reorders (`keepInArea`), so what the tool is asked for is only what was asked for.
                bounds: options.bounds === "scroll" ? false : (options.bounds ?? false),
                primaryOnly: true,
                cursor: "grabbing",
                focus: false,
                onStart: (point) => begin(id, point),
                onMove: (point) => move(point),
                onEnd: (point) => {
                    session = null;
                    end(point.cancelled, point);
                },
            });

            session = started?.active ? started : null;
        },

        pick,
        step,
        drop,
        cancel,

        stop(id) {
            const a = active;
            if (!a || (id !== undefined && a.id !== id)) return;

            if (a.source === "keyboard") cancel();
            else session?.cancel();
        },

        blurred(id) {
            const a = active;
            if (!a || a.source !== "keyboard" || a.id !== id) return;

            // Re-rendering a list moves its elements and drops their focus. That is not leaving: wait to see.
            frame(() => {
                if (active !== a) return;

                const target = focusTarget(id);
                const current = target?.ownerDocument.activeElement;

                if (target?.isConnected && (!current || current === target.ownerDocument.body)) target.focus({ preventScroll: true });
                else if (current !== target) drop();
            });
        },

        move(id, to) {
            const base = inflight ?? order;
            const from = base.indexOf(id);
            const next = moveValue(base, id, to);
            if (!next) return false;

            request(next, { id, from, to: next.indexOf(id), source: "api" as SortSource });
            return true;
        },

        indexOf,

        getActiveId: () => active?.id ?? null,
        isPicked: (id) => active?.source === "keyboard" && active.id === id,
        isSorting: () => active !== null,

        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },

        destroy() {
            const running = session;
            session = null;
            abort();
            running?.cancel();

            for (const animation of animations.values()) animation.cancel();
            animations.clear();
            before = null;
        },
    };

    return store;
}
