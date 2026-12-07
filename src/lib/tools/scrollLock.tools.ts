// @docs-page
interface Hold {
    /** How many locks are holding this scroller. */
    count: number;
    /** Puts back what the first lock changed. */
    restore: () => void;
}

/** Each scroller that is locked right now, whoever locked it. */
const holds = new Map<Element, Hold>();

/**
 * Stops the page scrolling behind an overlay, and counts the locks.
 *
 * The lock goes on whatever really scrolls the page, and nothing shifts when it
 * does. Two layouts are covered without being told which one you have:
 * - The page scrolls itself (the common case). `<html>` gets `overflow: hidden`
 *   and the width the scrollbar took becomes right padding, so the content
 *   stays where it was. No `scrollbar-gutter` is added or kept on `<html>`: a
 *   reserved gutter is a strip the overlay's backdrop can't paint over, so it
 *   would show as a pale line down the right edge. The padding is also
 *   published as `--scroll-lock-gap`, for a `position: fixed` bar that has to
 *   hold its right-hand content still: `padding-right: var(--scroll-lock-gap, 0px)`.
 * - An element scrolls the page and the document doesn't (`body { overflow:
 *   hidden }` with a `#root` that has `overflow-y: auto`). That element gets
 *   `overflow: hidden`, and keeps its scrollbar's space with `scrollbar-gutter:
 *   stable` if it had a scrollbar and didn't already reserve it. It is found by
 *   looking for the first element that fills the window and scrolls. Put
 *   `data-scroll-root` on the one (or more) that should be locked to name it
 *   yourself, or pass it as `target`.
 *
 * Several overlays can lock at once; the page unlocks only after the last one
 * releases. The scroll position is kept. A scroller inside the overlay still
 * scrolls: give it `overscroll-behavior: contain`.
 *
 * Browser-only: call it from effects or event handlers, never during render.
 *
 * @param target The element that scrolls the page, or a selector for it. When
 * it isn't given, or a selector finds nothing, the tool looks for it as above.
 * @returns The function that releases this lock. Calling it twice does nothing.
 *
 * @example
 * useEffect(() => (isOpen ? lockBodyScroll() : undefined), [isOpen]);
 */
export function lockBodyScroll(target?: HTMLElement | string): () => void {
    const taken = resolve(target);
    for (const element of taken) acquire(element);

    let released = false;

    return () => {
        if (released) return;
        released = true;

        for (const element of taken) release(element);
    };
}

function acquire(element: Element): void {
    const held = holds.get(element);
    if (held) {
        held.count++;
        return;
    }

    const root = document.documentElement;
    holds.set(element, {
        count: 1,
        restore: element === root ? lockViewport(root) : lockElement(element as HTMLElement),
    });
}

function release(element: Element): void {
    const held = holds.get(element);
    if (!held || --held.count > 0) return;

    holds.delete(element);
    held.restore();
}

/** What to lock: what was asked for, else the lock already in force, else what scrolls the page. */
function resolve(target: HTMLElement | string | undefined): Element[] {
    const root = document.documentElement;

    const asked = typeof target === "string" ? document.querySelector(target) : target;
    if (asked) return [asked === document.body ? root : asked];

    // A second overlay joins the first one's lock. Looking again would find the
    // page already locked, and nothing left to look for.
    if (holds.size > 0) return [...holds.keys()];

    return detect(root);
}

function detect(root: HTMLElement): Element[] {
    const marked = document.querySelectorAll("[data-scroll-root]");
    if (marked.length > 0) return [...marked];

    if (viewportScrolls(root)) return [root];

    return [findScroller() ?? root];
}

/** Whether the page itself has somewhere to scroll to. */
function viewportScrolls(root: HTMLElement): boolean {
    // The overflow that applies to the window is <html>'s, or <body>'s when <html> has none.
    const own = window.getComputedStyle(root).overflowY;
    const applied = own !== "visible" || !document.body ? own : window.getComputedStyle(document.body).overflowY;
    if (applied === "hidden" || applied === "clip") return false;

    const scrolling = document.scrollingElement ?? root;
    return scrolling.scrollHeight > scrolling.clientHeight;
}

/**
 * The element that is the page's scroller when the document isn't: the first
 * one, outermost and earliest, that fills the window and scrolls. Only the
 * windows-sized wrappers are walked into, so it stays cheap.
 */
function findScroller(): HTMLElement | null {
    const width = window.innerWidth * 0.9;
    const height = window.innerHeight * 0.9;

    let level: Element[] = [...document.body.children];
    for (let depth = 0; depth < 4 && level.length > 0; depth++) {
        const inner: Element[] = [];

        for (const element of level) {
            if (isOverlay(element)) continue;

            const style = window.getComputedStyle(element);
            if (style.display === "none" || style.position === "fixed") continue;

            const box = element.getBoundingClientRect();
            if (box.width < width || box.height < height) continue;

            if (/^(auto|scroll|overlay)$/.test(style.overflowY)) return element as HTMLElement;
            inner.push(...element.children);
        }

        level = inner;
    }

    return null;
}

/** A dialog or the like: it scrolls its own content, and locking that would trap it. */
function isOverlay(element: Element): boolean {
    return (
        element.localName === "dialog" ||
        element.hasAttribute("popover") ||
        element.getAttribute("aria-modal") === "true" ||
        element.getAttribute("role") === "dialog"
    );
}

function lockViewport(root: HTMLElement): () => void {
    const { style } = root;
    const saved = { overflow: style.overflow, gutter: style.scrollbarGutter, padding: style.paddingRight };
    // How wide the page is laid out: the window less a scrollbar, or a gutter reserved with no scrollbar in it
    // (which `innerWidth - clientWidth` doesn't count).
    const width = () => root.getBoundingClientRect().width;

    const before = width();
    style.overflow = "hidden";
    // Authored or not, a reserved gutter would stay behind as a strip the backdrop can't cover.
    style.scrollbarGutter = "auto";

    const gap = width() - before;
    if (gap > 0.5) {
        style.paddingRight = `${(parseFloat(window.getComputedStyle(root).paddingRight) || 0) + gap}px`;
        style.setProperty("--scroll-lock-gap", `${gap}px`);
    }

    return () => {
        style.overflow = saved.overflow;
        style.scrollbarGutter = saved.gutter;
        style.paddingRight = saved.padding;
        style.removeProperty("--scroll-lock-gap");
    };
}

function lockElement(element: HTMLElement): () => void {
    const { style } = element;
    const saved = { overflow: style.overflow, gutter: style.scrollbarGutter };

    const computed = window.getComputedStyle(element);
    const edges = (parseFloat(computed.borderLeftWidth) || 0) + (parseFloat(computed.borderRightWidth) || 0);
    const bar = element.offsetWidth - element.clientWidth - edges;
    const reserved = /stable/.test(computed.scrollbarGutter);

    style.overflow = "hidden";
    // The scrollbar goes; its space stays, or the content would widen under the user's eyes.
    if (bar > 0 && !reserved) style.scrollbarGutter = "stable";

    return () => {
        style.overflow = saved.overflow;
        style.scrollbarGutter = saved.gutter;
    };
}
