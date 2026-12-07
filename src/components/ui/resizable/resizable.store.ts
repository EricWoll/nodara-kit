import { callSafely } from "@/lib/tools/reportError.tools";
import {
    EPSILON,
    isCollapsedSize,
    initialLayout,
    layoutToRecord,
    normalizeLayout,
    reflowLayout,
    resizeByDelta,
    resolveConstraints,
    resolveSize,
    sameLayout,
    separatorValues,
    setPanelSize,
    type PanelConstraints,
    type PanelSpec,
    type ResizableLayout,
    type ResizableSize,
    type SizeContext,
} from "@/components/ui/resizable/resizable.tools";

/*
 * The state of one <Resizable> group, kept outside React.
 *
 * A drag changes a handful of styles on a handful of elements, many times a
 * second. Going through React state for that would re-render every panel's
 * children on every pointer move, so the store writes `flex-grow`, `data-*` and
 * `aria-*` straight to the DOM and tells React only about what React needs:
 * a panel that collapsed, a committed layout. The layout lives here and the
 * components read it at render, so a re-render never undoes a drag.
 */

export type Direction = "horizontal" | "vertical";

export interface PanelCallbacks {
    /** The panel's size changed, in percent. */
    onResize?: (size: number, previousSize: number) => void;
    onCollapse?: () => void;
    onExpand?: () => void;
}

export interface PanelEntry {
    id: string;
    element: HTMLElement;
    spec: PanelSpec;
    keepPixelSize: boolean;
    defaultSize: ResizableSize | undefined;
    defaultCollapsed: boolean;
    callbacks: { current: PanelCallbacks };
}

export interface GroupStoreOptions {
    /** Sizes to start from, by panel id (from a cookie, say). Wins over each panel's `defaultSize`. */
    seed?: () => Readonly<Record<string, number>> | undefined;

    /** A saved layout for exactly these panels, or `undefined`. Wins over `seed`. */
    restore?: (ids: readonly string[]) => Readonly<Record<string, number>> | undefined;
}

export interface GroupStore {
    /* wiring */
    attach(element: HTMLElement | null, direction: Direction): void;
    setOptions(options: GroupStoreOptions): void;
    registerPanel(entry: PanelEntry): () => void;
    registerHandle(element: HTMLElement): () => void;
    /** Re-reads panels' limits after their props changed. */
    refresh(): void;
    /** Measures the group again (it was resized) and re-lays-out. */
    remeasure(): void;

    /* reading */
    getFlex(id: string, fallback?: number): string;
    getLayout(): ResizableLayout;
    getCommittedLayout(): ResizableLayout;
    getSize(id: string, unit?: "%" | "px"): number | undefined;
    isCollapsed(id: string): boolean;
    getPanelIds(): string[];
    isDragging(): boolean;
    /** Every change, including the first layout and the ones during a drag. For hooks that read state. */
    subscribe(listener: () => void): () => void;
    /** Changes made by the user or by a call, not the initial layout. For callbacks. */
    subscribeChange(listener: () => void): () => void;
    subscribeCommit(listener: () => void): () => void;

    /* actions */
    setLayout(layout: Readonly<Record<string, number>>, options?: { animate?: boolean; commit?: boolean }): void;
    reset(options?: { animate?: boolean }): void;
    collapse(id: string): void;
    expand(id: string): void;
    toggle(id: string): void;
    resize(id: string, size: ResizableSize): void;

    /* handles */
    nudge(handle: HTMLElement, percent: number): void;
    toggleAround(handle: HTMLElement): void;
    /**
     * The three calls of a pointer drag, driven by `useDrag` in `Resizable.Handle`. `beginDrag` returns
     * `false` if it can't start (a drag is already under way). They resize panels and mark the
     * elements `data-dragging`; locking the page's cursor and text selection is the caller's job.
     */
    beginDrag(handle: HTMLElement): boolean;
    dragBy(pixels: number): void;
    endDrag(cancel?: boolean): void;

    destroy(): void;
}

const ANIMATION_MS = 260;

function sortByDocumentOrder(entries: PanelEntry[]) {
    entries.sort((a, b) => {
        if (a.element === b.element) return 0;
        return a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
}

function setFlag(element: Element, name: string, on: boolean) {
    if (on) {
        if (!element.hasAttribute(name)) element.setAttribute(name, "");
    } else if (element.hasAttribute(name)) {
        element.removeAttribute(name);
    }
}

function siblingPanel(handle: HTMLElement, direction: "previous" | "next"): HTMLElement | null {
    let node = direction === "previous" ? handle.previousElementSibling : handle.nextElementSibling;

    while (node) {
        if (node instanceof HTMLElement && node.hasAttribute("data-panel")) return node;
        node = direction === "previous" ? node.previousElementSibling : node.nextElementSibling;
    }

    return null;
}

export function createGroupStore(initialOptions: GroupStoreOptions = {}): GroupStore {
    let options = initialOptions;
    let groupElement: HTMLElement | null = null;
    let direction: Direction = "horizontal";

    let panels: PanelEntry[] = [];
    let handles = new Set<HTMLElement>();
    let layout: number[] = [];
    let constraints: PanelConstraints[] = [];
    let defaults: number[] = [];
    const lastExpanded = new Map<string, number>();

    let context: SizeContext = { totalPx: 0, remPx: 16 };
    let dirty = false;
    let flushPending = false;
    let ready = false;

    let committed: ResizableLayout = {};
    const liveListeners = new Set<() => void>();
    const changeListeners = new Set<() => void>();
    const commitListeners = new Set<() => void>();

    interface Drag {
        handleIndex: number;
        startLayout: number[];
        totalPx: number;
        sign: 1 | -1;
        handle: HTMLElement;
    }
    let drag: Drag | null = null;
    let animationTimer: ReturnType<typeof setTimeout> | undefined;

    /* ------------------------------ measuring ------------------------------ */

    const axisSize = (element: HTMLElement) => {
        const rect = element.getBoundingClientRect();
        return direction === "horizontal" ? rect.width : rect.height;
    };

    function measure(): boolean {
        const remPx =
            typeof getComputedStyle === "function" && typeof document !== "undefined"
                ? Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
                : 16;
        const totalPx = panels.reduce((total, panel) => total + axisSize(panel.element), 0);
        const changed = Math.abs(totalPx - context.totalPx) > 0.01 || remPx !== context.remPx;

        context = { totalPx, remPx };
        return changed;
    }

    function resolveAll() {
        constraints = panels.map((panel) => resolveConstraints(panel.spec, context));
    }

    /* ------------------------------- applying ------------------------------ */

    function writePanel(panel: PanelEntry, size: number, collapsed: boolean, constraint: PanelConstraints | undefined) {
        panel.element.style.flex = `${size} 1 0px`;
        setFlag(panel.element, "data-collapsed", collapsed);
        // A fully collapsed panel is not on screen, so it must not be reachable by keyboard or screen reader.
        setFlag(panel.element, "inert", collapsed && (constraint?.collapsedSize ?? 0) <= EPSILON);
    }

    function updateHandles() {
        for (const handle of handles) {
            const previous = siblingPanel(handle, "previous");
            const index = panels.findIndex((panel) => panel.element === previous);

            if (index < 0 || index >= layout.length - 1) continue;

            const values = separatorValues(layout, constraints, index);
            handle.setAttribute("aria-valuenow", String(values.now));
            handle.setAttribute("aria-valuemin", String(values.min));
            handle.setAttribute("aria-valuemax", String(values.max));
            if (previous?.id) handle.setAttribute("aria-controls", previous.id);
        }
    }

    function animate() {
        if (!groupElement) return;

        groupElement.setAttribute("data-animating", "");
        clearTimeout(animationTimer);
        animationTimer = setTimeout(() => groupElement?.removeAttribute("data-animating"), ANIMATION_MS);
    }

    function apply(next: number[], { silent = false, animated = false } = {}) {
        const previous = layout;
        const sameShape = previous.length === next.length;
        const changed = !sameShape || !sameLayout(previous, next);

        layout = next;

        const events: (() => void)[] = [];

        panels.forEach((panel, index) => {
            const size = next[index] ?? 0;
            const before = sameShape ? previous[index] : undefined;
            const constraint = constraints[index];
            const collapsedNow = constraint ? isCollapsedSize(size, constraint) : false;
            const collapsedBefore = before !== undefined && constraint ? isCollapsedSize(before, constraint) : false;

            writePanel(panel, size, collapsedNow, constraint);

            if (silent || before === undefined || Math.abs(size - before) < EPSILON) return;

            if (collapsedNow && !collapsedBefore) {
                lastExpanded.set(panel.id, drag ? (drag.startLayout[index] ?? before) : before);
            }

            const { callbacks } = panel;
            // One callback that throws must not stop the others, or the store's own bookkeeping.
            events.push(() => callSafely(callbacks.current.onResize, size, before));
            if (collapsedNow && !collapsedBefore) events.push(() => callSafely(callbacks.current.onCollapse));
            if (!collapsedNow && collapsedBefore) events.push(() => callSafely(callbacks.current.onExpand));
        });

        updateHandles();
        if (animated && changed) animate();

        if (changed) for (const listener of [...liveListeners]) listener();
        if (changed && !silent) for (const listener of [...changeListeners]) listener();
        for (const event of events) event();
    }

    function commit() {
        const record = layoutToRecord(
            panels.map((panel) => panel.id),
            layout,
        );
        const same =
            Object.keys(record).length === Object.keys(committed).length &&
            Object.keys(record).every((key) => Math.abs((committed[key] ?? NaN) - (record[key] ?? NaN)) < EPSILON);

        if (same) return;

        committed = record;
        for (const listener of [...commitListeners]) listener();
    }

    /* -------------------------------- flushing ----------------------------- */

    function rebuild() {
        sortByDocumentOrder(panels);
        measure();
        resolveAll();

        const ids = panels.map((panel) => panel.id);

        // The sizes the panels had before this change, by id.
        const current = new Map<string, number>();
        appliedIds.forEach((id, index) => {
            const size = layout[index];
            if (size !== undefined) current.set(id, size);
        });

        let next: number[];

        if (!ready) {
            const saved = options.restore?.(ids);
            const seeded = options.seed?.();

            const wanted = panels.map((panel) => {
                const fromSaved = saved?.[panel.id];
                if (typeof fromSaved === "number") return fromSaved;

                const fromSeed = seeded?.[panel.id];
                if (typeof fromSeed === "number") return fromSeed;

                if (panel.defaultCollapsed) return constraintsFor(panel).collapsedSize;
                return defaultPercent(panel);
            });

            next = initialLayout(wanted);
            ready = true;
        } else {
            // Panels came or went: the ones that stayed keep their size, scaled to make room.
            const fresh = panels.filter((panel) => !current.has(panel.id));
            const freshSizes = fresh.map((panel) => defaultPercent(panel) ?? 100 / panels.length);
            const room = Math.max(0, 100 - freshSizes.reduce((total, size) => total + size, 0));
            const keptTotal = panels.reduce((total, panel) => total + (current.get(panel.id) ?? 0), 0);

            next = panels.map((panel) => {
                const kept = current.get(panel.id);
                if (kept !== undefined) return keptTotal > 0 ? (kept / keptTotal) * room : room / panels.length;
                return freshSizes[fresh.indexOf(panel)] ?? 0;
            });
        }

        defaults = initialLayout(panels.map(defaultPercent));
        apply(normalizeLayout(next, constraints), { silent: true });
        appliedIds = ids;
        committed = layoutToRecord(ids, layout);
    }

    let appliedIds: string[] = [];

    /** A panel's starting size as a percentage. Pixel sizes need the group measured first. */
    function defaultPercent(panel: PanelEntry): number | undefined {
        const percent = resolveSize(panel.defaultSize, context, Number.NaN);
        return Number.isNaN(percent) ? undefined : percent;
    }

    function constraintsFor(panel: PanelEntry): PanelConstraints {
        return resolveConstraints(panel.spec, context);
    }

    function flush() {
        flushPending = false;
        if (!groupElement || panels.length === 0) return;

        if (dirty || !ready) {
            dirty = false;
            rebuild();
            return;
        }

        // Limits changed (a `minSize` prop, say), nothing else did.
        measure();
        resolveAll();
        apply(normalizeLayout(layout, constraints), { silent: false });
        commit();
    }

    function schedule() {
        if (flushPending) return;

        flushPending = true;
        // After every layout effect of this commit, before the browser paints.
        queueMicrotask(flush);
    }

    /* -------------------------------- queries ------------------------------ */

    const indexOf = (id: string) => panels.findIndex((panel) => panel.id === id);

    function handleIndexOf(handle: HTMLElement): number {
        const previous = siblingPanel(handle, "previous");
        const next = siblingPanel(handle, "next");
        const index = panels.findIndex((panel) => panel.element === previous);

        return index >= 0 && next && panels[index + 1]?.element === next ? index : -1;
    }

    function expandedSizeOf(index: number): number {
        const panel = panels[index];
        const c = constraints[index];
        if (!panel || !c) return 0;

        const remembered = lastExpanded.get(panel.id);
        const fallback = defaults[index] !== undefined && defaults[index]! >= c.min ? defaults[index]! : c.min;

        return Math.min(Math.max(remembered ?? fallback, c.min), c.max);
    }

    /* -------------------------------- the store ---------------------------- */

    const store: GroupStore = {
        attach(element, nextDirection) {
            const changed = element !== groupElement || nextDirection !== direction;
            groupElement = element;
            direction = nextDirection;
            if (changed && element) schedule();
        },

        setOptions(next) {
            options = next;
        },

        registerPanel(entry) {
            panels = [...panels, entry];
            dirty = true;
            schedule();

            return () => {
                panels = panels.filter((panel) => panel !== entry);
                dirty = true;
                if (panels.length === 0) ready = false;
                schedule();
            };
        },

        registerHandle(element) {
            handles = new Set(handles).add(element);
            schedule();

            return () => {
                const next = new Set(handles);
                next.delete(element);
                handles = next;
            };
        },

        refresh() {
            if (panels.length > 0) schedule();
        },

        remeasure() {
            if (!groupElement || panels.length === 0 || !ready || drag) return;

            const previousTotal = context.totalPx;
            const moved = measure();
            if (!moved) return;

            resolveAll();
            apply(
                reflowLayout({
                    layout,
                    constraints,
                    prevTotalPx: previousTotal,
                    nextTotalPx: context.totalPx,
                    keepPixelSize: panels.map((panel) => panel.keepPixelSize),
                }),
            );
        },

        getFlex(id, fallback) {
            const index = indexOf(id);
            const size = index >= 0 ? layout[index] : undefined;
            return `${size ?? fallback ?? 1} 1 0px`;
        },

        getLayout() {
            return layoutToRecord(
                panels.map((panel) => panel.id),
                layout,
            );
        },

        getCommittedLayout() {
            return committed;
        },

        getSize(id, unit = "%") {
            const index = indexOf(id);
            const size = index >= 0 ? layout[index] : undefined;
            if (size === undefined) return undefined;

            return unit === "%" ? size : (size / 100) * context.totalPx;
        },

        isCollapsed(id) {
            const index = indexOf(id);
            const c = constraints[index];
            const size = layout[index];

            return c !== undefined && size !== undefined && isCollapsedSize(size, c);
        },

        getPanelIds() {
            return panels.map((panel) => panel.id);
        },

        isDragging() {
            return drag !== null;
        },

        subscribe(listener) {
            liveListeners.add(listener);
            return () => void liveListeners.delete(listener);
        },

        subscribeChange(listener) {
            changeListeners.add(listener);
            return () => void changeListeners.delete(listener);
        },

        subscribeCommit(listener) {
            commitListeners.add(listener);
            return () => void commitListeners.delete(listener);
        },

        setLayout(record, { animate: animated = false, commit: shouldCommit = true } = {}) {
            if (!ready) return;

            const wanted = panels.map((panel, index) => record[panel.id] ?? layout[index] ?? 0);
            apply(normalizeLayout(wanted, constraints), { animated });
            if (shouldCommit) commit();
        },

        reset({ animate: animated = true } = {}) {
            if (!ready) return;

            apply(normalizeLayout(defaults, constraints), { animated });
            commit();
        },

        collapse(id) {
            const index = indexOf(id);
            const c = constraints[index];
            if (!c || !c.collapsible || index < 0) return;

            apply(setPanelSize(layout, constraints, index, c.collapsedSize), { animated: true });
            commit();
        },

        expand(id) {
            const index = indexOf(id);
            const c = constraints[index];
            const size = layout[index];
            if (!c || size === undefined || !isCollapsedSize(size, c)) return;

            apply(setPanelSize(layout, constraints, index, expandedSizeOf(index)), { animated: true });
            commit();
        },

        toggle(id) {
            if (store.isCollapsed(id)) store.expand(id);
            else store.collapse(id);
        },

        resize(id, size) {
            const index = indexOf(id);
            if (index < 0) return;

            const percent = resolveSize(size, context, Number.NaN);
            if (Number.isNaN(percent)) return;

            apply(setPanelSize(layout, constraints, index, percent), { animated: true });
            commit();
        },

        nudge(handle, percent) {
            const index = handleIndexOf(handle);
            if (index < 0) return;

            const next = resizeByDelta({ layout, constraints, handleIndex: index, delta: percent });
            if (sameLayout(next, layout)) return;

            apply(next, { animated: true });
            commit();
        },

        toggleAround(handle) {
            const index = handleIndexOf(handle);
            if (index < 0) return;

            // The panel before the handle if it can collapse, otherwise the one after.
            const target = constraints[index]?.collapsible ? index : constraints[index + 1]?.collapsible ? index + 1 : -1;
            const panel = panels[target];
            if (panel) store.toggle(panel.id);
        },

        beginDrag(handle) {
            if (drag || !groupElement) return false;

            const handleIndex = handleIndexOf(handle);
            if (handleIndex < 0) return false;

            measure();
            resolveAll();

            drag = {
                handleIndex,
                startLayout: [...layout],
                totalPx: context.totalPx,
                sign: direction === "horizontal" && getComputedStyle(groupElement).direction === "rtl" ? -1 : 1,
                handle,
            };

            groupElement.setAttribute("data-dragging", "");
            handle.setAttribute("data-dragging", "");

            return true;
        },

        dragBy(pixels) {
            if (!drag || drag.totalPx <= 0) return;

            const percent = ((pixels * drag.sign) / drag.totalPx) * 100;
            apply(
                resizeByDelta({
                    layout: drag.startLayout,
                    constraints,
                    handleIndex: drag.handleIndex,
                    delta: percent,
                }),
            );
        },

        endDrag(cancel = false) {
            if (!drag) return;

            const finished = drag;
            drag = null;

            groupElement?.removeAttribute("data-dragging");
            finished.handle.removeAttribute("data-dragging");

            if (cancel) apply(finished.startLayout);
            commit();
        },

        destroy() {
            clearTimeout(animationTimer);
            if (drag) store.endDrag(true);
            liveListeners.clear();
            changeListeners.clear();
            commitListeners.clear();
        },
    };

    return store;
}
