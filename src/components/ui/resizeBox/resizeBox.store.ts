import { callSafely } from "@/lib/tools/reportError.tools";
import {
    HANDLE_VECTORS,
    computeBoxSize,
    formatBoxSize,
    keyDirection,
    limitRoom,
    normalizeSnap,
    resolveLimits,
    sameBoxSize,
    type BoxHandlePosition,
    type BoxLimitSpec,
    type BoxLimits,
    type BoxSize,
    type LengthContext,
    type MeasuredBoxSize,
} from "@/components/ui/resizeBox/resizeBox.tools";

/**
 * The imperative half of `<ResizeBox>`. A drag changes the element's inline
 * size directly, so no React render happens between pointer events; React is
 * told once, when the gesture is committed. No React in here: it can be tested
 * and used on its own.
 */

export type ResizeSource = "pointer" | "keyboard" | "api";

export interface ResizeInfo {
    handle: BoxHandlePosition | null;
    source: ResizeSource;
}

export type BoxContainment = false | "parent" | "viewport";

/** What the store needs to know. Handed over after every render. */
export interface BoxStoreOptions {
    minSize?: BoxLimitSpec;
    maxSize?: BoxLimitSpec;
    containment?: BoxContainment;
    snap?: number | { width?: number; height?: number };
    aspectRatio?: number;
    lockAspectWithShift?: boolean;
    /** Arrow key step, px. */
    step?: number;
    defaultSize?: BoxSize;
    disabled?: boolean;

    /** Live, at most once per frame. */
    onSizeChange?: (size: BoxSize, info: ResizeInfo) => void;
    /** The gesture is over (or an imperative call ran): hand the size to state. */
    commit: (size: BoxSize) => void;
    onResizeStart?: (info: ResizeInfo) => void;
    onResizeEnd?: (size: BoxSize, info: ResizeInfo) => void;
}

export interface BoxStore {
    attach(element: HTMLElement | null): void;
    attachReadout(element: HTMLElement | null): void;
    registerHandle(position: BoxHandlePosition, element: HTMLElement): () => void;
    setOptions(options: BoxStoreOptions): void;

    /** The committed size, as React last rendered it. */
    setValue(value: BoxSize | undefined): void;
    getValue(): BoxSize | undefined;

    /** Measured size. */
    getSize(): MeasuredBoxSize;
    isResizing(): boolean;
    subscribe(listener: () => void): () => void;

    begin(handle: BoxHandlePosition, x: number, y: number): boolean;
    move(x: number, y: number, shiftKey: boolean): void;
    end(cancel?: boolean): void;
    activeHandle(): BoxHandlePosition | null;

    nudge(handle: BoxHandlePosition, key: string, big: boolean): boolean;
    toLimit(handle: BoxHandlePosition, edge: "min" | "max"): boolean;
    reset(handle?: BoxHandlePosition): void;
    setSize(size: BoxSize, source?: ResizeSource): void;

    /** Stops timers and lets go of a drag in progress. The store stays usable (StrictMode remounts it). */
    destroy(): void;
}

interface Drag {
    handle: BoxHandlePosition;
    x: number;
    y: number;
    start: MeasuredBoxSize;
    /** What was fixed before the drag, for Escape. */
    before: BoxSize | undefined;
    limits: BoxLimits;
    live: BoxSize;
    liveMeasured: MeasuredBoxSize;
    source: ResizeSource;
}

const raf =
    typeof requestAnimationFrame === "function"
        ? requestAnimationFrame
        : (callback: FrameRequestCallback) => setTimeout(() => callback(Date.now()), 16) as unknown as number;
const caf =
    typeof cancelAnimationFrame === "function"
        ? cancelAnimationFrame
        : (id: number) => clearTimeout(id as unknown as ReturnType<typeof setTimeout>);

export function createBoxStore(): BoxStore {
    let element: HTMLElement | null = null;
    let readout: HTMLElement | null = null;
    let options: BoxStoreOptions = { commit: () => {} };
    let value: BoxSize | undefined;
    let drag: Drag | null = null;
    let frame = 0;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    let readoutTimer: ReturnType<typeof setTimeout> | undefined;

    const handles = new Map<BoxHandlePosition, Set<HTMLElement>>();
    const listeners = new Set<() => void>();
    const notify = () => listeners.forEach((listener) => listener());

    /* ---------------------------------------------------------------- DOM */

    function measure(): MeasuredBoxSize {
        if (!element) return { width: 0, height: 0 };
        const rect = element.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
    }

    function writeAxis(axis: "width" | "height", px: number | undefined) {
        if (!element) return;
        if (px === undefined) {
            element.style.removeProperty(axis);
            element.style.removeProperty(`--resize-${axis}`);
        } else {
            element.style.setProperty(axis, `${px}px`);
            element.style.setProperty(`--resize-${axis}`, `${px}px`);
        }
    }

    function writeDom(size: BoxSize | undefined) {
        writeAxis("width", size?.width);
        writeAxis("height", size?.height);
        if (element) {
            if (size?.width !== undefined || size?.height !== undefined) element.style.setProperty("flex-shrink", "0");
            else element.style.removeProperty("flex-shrink");
        }
    }

    function lengthContext(axis: "width" | "height"): LengthContext {
        const parent = element?.parentElement;
        let parentPx = 0;

        if (parent) {
            const style = getComputedStyle(parent);
            parentPx =
                axis === "width"
                    ? parent.clientWidth - (Number.parseFloat(style.paddingLeft) || 0) - (Number.parseFloat(style.paddingRight) || 0)
                    : parent.clientHeight - (Number.parseFloat(style.paddingTop) || 0) - (Number.parseFloat(style.paddingBottom) || 0);
        }

        const emPx = element ? Number.parseFloat(getComputedStyle(element).fontSize) || 16 : 16;
        const remPx = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

        return {
            parentPx: Math.max(0, parentPx),
            remPx,
            emPx,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
        };
    }

    function limitsFor(handle: BoxHandlePosition | null): BoxLimits {
        const limits = resolveLimits(options.minSize, options.maxSize, {
            width: lengthContext("width"),
            height: lengthContext("height"),
        });

        if (!options.containment || !element || !handle) return limits;

        // Room to grow towards the handle, up to the bounds.
        const rect = element.getBoundingClientRect();
        const bounds =
            options.containment === "viewport"
                ? { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
                : (element.parentElement?.getBoundingClientRect() ?? null);
        if (!bounds) return limits;

        const vector = HANDLE_VECTORS[handle];
        const roomWidth =
            vector.x > 0 ? bounds.right - rect.left : vector.x < 0 ? rect.right - bounds.left : Number.POSITIVE_INFINITY;
        const roomHeight =
            vector.y > 0 ? bounds.bottom - rect.top : vector.y < 0 ? rect.bottom - bounds.top : Number.POSITIVE_INFINITY;

        return limitRoom(limits, roomWidth, roomHeight);
    }

    function ratioFor(startSize: MeasuredBoxSize, shiftKey: boolean): number | undefined {
        if (options.aspectRatio && options.aspectRatio > 0) return options.aspectRatio;
        if (shiftKey && options.lockAspectWithShift !== false && startSize.height > 0) {
            return startSize.width / startSize.height;
        }
        return undefined;
    }

    /** The slow, once-per-frame things: handle values, readout, the live callback. */
    function flushLive() {
        frame = 0;
        if (!drag) return;

        const { live, liveMeasured, limits, handle, source } = drag;
        updateAria(liveMeasured, limits);
        showReadout(liveMeasured);
        callSafely(options.onSizeChange, { ...live }, { handle, source });
    }

    function schedule() {
        if (!frame) frame = raf(flushLive);
    }

    function updateAria(size: MeasuredBoxSize, limits: BoxLimits) {
        const parent = element?.parentElement;
        for (const [position, set] of handles) {
            const vector = HANDLE_VECTORS[position];
            const byHeight = vector.x === 0;

            const now = byHeight ? size.height : size.width;
            const min = byHeight ? limits.minHeight : limits.minWidth;
            const maxLimit = byHeight ? limits.maxHeight : limits.maxWidth;
            const room = parent ? (byHeight ? parent.clientHeight : parent.clientWidth) : now;
            const max = Number.isFinite(maxLimit) ? maxLimit : Math.max(now, room);

            for (const handle of set) {
                handle.setAttribute("aria-valuenow", String(Math.round(now)));
                handle.setAttribute("aria-valuemin", String(Math.round(min)));
                handle.setAttribute("aria-valuemax", String(Math.round(Math.max(max, now))));
                handle.setAttribute("aria-valuetext", `${Math.round(size.width)} by ${Math.round(size.height)} pixels`);
            }
        }
    }

    function showReadout(size: MeasuredBoxSize) {
        if (!readout) return;
        readout.textContent = formatBoxSize(size);
        readout.setAttribute("data-show", "");
        clearTimeout(readoutTimer);
    }

    function hideReadout(delay: number) {
        if (!readout) return;
        clearTimeout(readoutTimer);
        readoutTimer = setTimeout(() => readout?.removeAttribute("data-show"), delay);
    }

    /** What a gesture fixes, given what was fixed before and what it computed. */
    function merge(before: BoxSize | undefined, computed: ReturnType<typeof computeBoxSize>): BoxSize {
        const next: BoxSize = { ...before };
        if (computed.axes.width) next.width = computed.width;
        if (computed.axes.height) next.height = computed.height;
        return next;
    }

    /** React may have declined the commit (a controlled box): put its answer back. */
    function settle() {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
            if (!drag) {
                writeDom(value);
                updateAria(measure(), limitsFor(null));
            }
        }, 0);
    }

    function setBusy(handle: BoxHandlePosition | null) {
        if (!element) return;
        if (handle) element.setAttribute("data-resizing", handle);
        else element.removeAttribute("data-resizing");
        for (const [position, set] of handles) {
            for (const el of set) {
                if (position === handle) el.setAttribute("data-dragging", "");
                else el.removeAttribute("data-dragging");
            }
        }
        notify();
    }

    /* ------------------------------------------------------------- gesture */

    function start(handle: BoxHandlePosition, x: number, y: number, source: ResizeSource): Drag | null {
        if (!element || options.disabled) return null;

        const measured = measure();
        return {
            handle,
            x,
            y,
            start: measured,
            before: value ? { ...value } : undefined,
            limits: limitsFor(handle),
            live: value ? { ...value } : {},
            liveMeasured: measured,
            source,
        };
    }

    function apply(current: Drag, dx: number, dy: number, shiftKey: boolean) {
        const computed = computeBoxSize({
            start: current.start,
            handle: current.handle,
            dx,
            dy,
            limits: current.limits,
            snap: normalizeSnap(options.snap),
            ratio: ratioFor(current.start, shiftKey),
        });

        current.live = merge(current.before, computed);
        current.liveMeasured = { width: computed.width, height: computed.height };
        writeDom(current.live);
    }

    function finish(current: Drag, cancel: boolean) {
        drag = null;
        if (frame) {
            caf(frame);
            frame = 0;
        }
        setBusy(null);
        hideReadout(cancel ? 0 : 700);

        const info: ResizeInfo = { handle: current.handle, source: current.source };

        if (cancel) {
            writeDom(current.before);
            updateAria(measure(), limitsFor(null));
            callSafely(options.onResizeEnd, { ...(current.before ?? {}) }, info);
            return;
        }

        const changed = !sameBoxSize(current.live, current.before);

        if (changed) {
            updateAria(current.liveMeasured, current.limits);
            callSafely(options.onSizeChange, { ...current.live }, info);
            callSafely(options.commit, { ...current.live });
            settle();
        }
        callSafely(options.onResizeEnd, { ...current.live }, info);
    }

    /* ---------------------------------------------------------------- API */

    const store: BoxStore = {
        attach(next) {
            // A changing `ref` prop detaches and re-attaches the element within one commit,
            // and a drag must survive that. One that outlives the element ends in destroy().
            element = next;
        },

        attachReadout(next) {
            readout = next;
        },

        registerHandle(position, el) {
            let set = handles.get(position);
            if (!set) handles.set(position, (set = new Set()));
            set.add(el);

            // A new handle gets its values straight away.
            if (element) updateAria(measure(), limitsFor(null));

            return () => {
                set.delete(el);
                if (set.size === 0) handles.delete(position);
            };
        },

        setOptions(next) {
            options = next;
        },

        setValue(next) {
            if (sameBoxSize(next, value)) return;
            value = next;
            if (!drag) updateAria(measure(), limitsFor(null));
            notify();
        },

        getValue: () => value,
        getSize: measure,
        isResizing: () => drag !== null,
        activeHandle: () => drag?.handle ?? null,

        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },

        begin(handle, x, y) {
            // A second pointer must not take over a drag the first one still owns:
            // the first session would keep moving a gesture it no longer controls.
            if (drag) return false;

            const next = start(handle, x, y, "pointer");
            if (!next) return false;

            drag = next;
            setBusy(handle);
            callSafely(options.onResizeStart, { handle, source: "pointer" });
            updateAria(next.liveMeasured, next.limits);
            return true;
        },

        move(x, y, shiftKey) {
            if (!drag) return;
            apply(drag, x - drag.x, y - drag.y, shiftKey);
            schedule();
        },

        end(cancel = false) {
            if (drag) finish(drag, cancel);
        },

        nudge(handle, key, big) {
            // A key pressed mid-drag would replace the drag the pointer still owns.
            if (drag) return false;

            const direction = keyDirection(handle, key);
            if (direction.x === 0 && direction.y === 0) return false;

            const current = start(handle, 0, 0, "keyboard");
            if (!current) return false;

            const step = (options.step ?? 10) * (big ? 5 : 1);
            drag = current;
            callSafely(options.onResizeStart, { handle, source: "keyboard" });
            apply(current, direction.x * step, direction.y * step, false);
            updateAria(current.liveMeasured, current.limits);
            showReadout(current.liveMeasured);
            finish(current, false);
            return true;
        },

        toLimit(handle, edge) {
            if (drag) return false;

            const current = start(handle, 0, 0, "keyboard");
            if (!current) return false;

            const vector = HANDLE_VECTORS[handle];
            const { limits } = current;
            const toWidth = edge === "max" ? limits.maxWidth : limits.minWidth;
            const toHeight = edge === "max" ? limits.maxHeight : limits.minHeight;
            const dx = vector.x === 0 ? 0 : (Number.isFinite(toWidth) ? toWidth - current.start.width : 0) * vector.x;
            const dy = vector.y === 0 ? 0 : (Number.isFinite(toHeight) ? toHeight - current.start.height : 0) * vector.y;
            if (dx === 0 && dy === 0) return false;

            drag = current;
            callSafely(options.onResizeStart, { handle, source: "keyboard" });
            apply(current, dx, dy, false);
            updateAria(current.liveMeasured, current.limits);
            showReadout(current.liveMeasured);
            finish(current, false);
            return true;
        },

        reset(handle) {
            const defaults = options.defaultSize;
            const vector = handle ? HANDLE_VECTORS[handle] : { x: 1, y: 1 };
            const next: BoxSize = { ...value };

            if (vector.x !== 0) {
                if (defaults?.width === undefined) delete next.width;
                else next.width = defaults.width;
            }
            if (vector.y !== 0) {
                if (defaults?.height === undefined) delete next.height;
                else next.height = defaults.height;
            }

            store.setSize(next, "keyboard");
        },

        setSize(size, source = "api") {
            if (!element) return;

            // A size set from code wins over a gesture still under way.
            if (drag) finish(drag, true);

            const info: ResizeInfo = { handle: null, source };
            writeDom(size);
            callSafely(options.onSizeChange, { ...size }, info);
            if (!sameBoxSize(size, value)) callSafely(options.commit, { ...size });
            callSafely(options.onResizeEnd, { ...size }, info);
            updateAria(measure(), limitsFor(null));
            settle();
        },

        destroy() {
            if (frame) caf(frame);
            clearTimeout(settleTimer);
            clearTimeout(readoutTimer);
            if (drag) finish(drag, true);
        },
    };

    return store;
}
