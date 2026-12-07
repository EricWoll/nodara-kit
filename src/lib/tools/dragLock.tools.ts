// @docs-page
const locks = new Set<{ cursor?: string }>(); // Every lock that is held, oldest first.
let sheet: CSSStyleSheet | null = null;
let style: HTMLStyleElement | null = null;

/**
 * `:root:root` makes the rule more specific than a class (`cursor-pointer`), a
 * state (`button:hover`) or the browser's own (`a:any-link`), and `!important`
 * puts it over every one that isn't `!important` itself. So the page can't
 * answer with a cursor of its own, or let the drag select text, anywhere.
 */
const EVERYTHING = ":root:root, :root:root *, :root:root *::before, :root:root *::after";

function css(): string {
    // The newest lock that has a cursor decides it.
    let cursor: string | undefined;
    for (const lock of locks) if (lock.cursor) cursor = lock.cursor;

    const rules = ["user-select: none !important", "-webkit-user-select: none !important"];
    if (cursor) rules.unshift(`cursor: ${cursor} !important`);

    return `${EVERYTHING} { ${rules.join("; ")} }`;
}

/** Puts the rule on the page, or takes it off when nothing holds it. */
function render(): void {
    if (locks.size === 0) {
        if (sheet) document.adoptedStyleSheets = document.adoptedStyleSheets.filter((each) => each !== sheet);
        style?.remove();
        return;
    }

    // A constructed stylesheet first: a page whose Content-Security-Policy forbids inline styles blocks a <style>
    // element that is written from script, and not this.
    if (typeof CSSStyleSheet !== "undefined" && "adoptedStyleSheets" in document && "replaceSync" in CSSStyleSheet.prototype) {
        sheet ??= new CSSStyleSheet();
        sheet.replaceSync(css());
        if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
        return;
    }

    style ??= document.createElement("style");
    style.textContent = css();
    if (!style.isConnected) document.head.append(style);
}

/**
 * Locks the page's cursor and text selection while a pointer drag is under
 * way, so the drag cursor doesn't flicker as the pointer crosses other
 * elements and the drag doesn't select text. Without a `cursor`, only the
 * text selection is locked.
 *
 * It is one rule for the whole page, not a style on `<html>`: links, buttons,
 * inputs and the element being dragged all have a cursor of their own, which
 * a style on `<html>` can't change, and a browser that is holding the pointer
 * for an element shows that element's cursor. The rule puts the cursor on all
 * of them, `!important`, and takes it off again when the last lock is
 * released. Only an `!important` cursor on a more specific selector gets past
 * it. A frame inside the page keeps its own cursor: the page can't reach into
 * it.
 *
 * Locks are counted. Two drags can overlap (two fingers on two resizable
 * groups), and the page goes back to how it was only when the last of them is
 * released. While they overlap, the newest cursor is the one shown.
 *
 * @param cursor Any value the `cursor` property takes, such as `"grabbing"`,
 * `"col-resize"` or `"url(pen.png) 2 2, auto"`. One the browser doesn't
 * understand is left out, and only the selection is locked.
 * @returns A function that releases this lock. Calling it again does nothing.
 *
 * @example
 * const release = lockDragCursor("col-resize");
 * // ...on pointer up:
 * release();
 */
export function lockDragCursor(cursor?: string): () => void {
    // `CSS.supports` also keeps a value that isn't one (`grab; } body { display: none`) out of the rule.
    const usable = cursor && (typeof CSS === "undefined" || CSS.supports("cursor", cursor));

    const lock = usable ? { cursor } : {};
    locks.add(lock);
    render();

    return () => {
        if (!locks.delete(lock)) return;

        render();
    };
}
