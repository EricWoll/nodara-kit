// @docs-page
"use client";

import { useEffect, useRef, useState, type MouseEvent, type SyntheticEvent } from "react";

import { matchMediaSafe } from "@/lib/tools/matchMedia.tools";
import { lockBodyScroll } from "@/lib/tools/scrollLock.tools";

export interface UseModalDialogOptions {
    /** Controlled open state. */
    open: boolean;

    /** Called when the user asks to close (Escape, outside click). */
    onOpenChange: (open: boolean) => void;

    /** Let Escape close it. @default true */
    closeOnEscape?: boolean;

    /** Let a click outside the panel close it. @default true */
    closeOnOutsideClick?: boolean;

    /** Exit animation length in ms. Must match your CSS. @default 300 */
    duration?: number;
}

/**
 * Drives a native modal `<dialog>` from a controlled `open` prop, with an exit
 * animation, scroll locking, and Escape / outside-click dismissal.
 *
 * The browser provides the top layer, the focus trap, an inert background, and
 * focus restoration to whatever opened it. This hook only adds what the
 * platform lacks.
 *
 * Spread `props` onto the `<dialog>`, attach `ref`, and style from the
 * `data-state="open|closed"` attribute (it flips *after* the dialog is in the
 * top layer, so CSS transitions run). Make the `<dialog>` a viewport-sized
 * transparent shell with the panel as a child: clicks that land on the shell
 * itself are outside clicks.
 *
 * `present` stays true until the exit animation has finished. Render
 * `present && children` to unmount content when closed without cutting off the
 * fade-out.
 */
export function useModalDialog({
    open,
    onOpenChange,
    closeOnEscape = true,
    closeOnOutsideClick = true,
    duration = 300,
}: UseModalDialogOptions) {
    const ref = useRef<HTMLDialogElement>(null);

    const [present, setPresent] = useState(open);
    if (open && !present) setPresent(true);

    /*
     * `data-state` is driven imperatively on purpose. The dialog must be in the
     * top layer *before* the transition starts and stay there until it ends,
     * which React state can't express without extra render passes.
     */
    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;

        if (open) {
            if (!dialog.open) dialog.showModal();
            // Commit the closed styles so the transition has a start point.
            void dialog.offsetWidth;
            dialog.dataset.state = "open";
            return;
        }

        if (!dialog.open) return;

        dialog.dataset.state = "closed";

        const reduceMotion = matchMediaSafe("(prefers-reduced-motion: reduce)")?.matches ?? false;
        const timer = window.setTimeout(
            () => dialog.close(),
            reduceMotion ? 0 : duration,
        );

        return () => window.clearTimeout(timer);
    }, [open, duration]);

    useEffect(() => (open ? lockBodyScroll() : undefined), [open]);

    const props = {
        "data-state": "closed",

        // Escape. Cancel the native close so `open` stays the source of truth.
        //
        // React lets `cancel` and `close` bubble up the component tree, which the browser does not. A dialog opened
        // from inside another one is a child of it in the tree, so without the target check, closing the inner one
        // would close the one it was opened from too.
        onCancel: (event: SyntheticEvent<HTMLDialogElement>) => {
            if (event.target !== event.currentTarget) return;
            event.preventDefault();
            if (closeOnEscape) onOpenChange(false);
        },

        // Fires after our own close(), and when something else closes it
        // (e.g. a <form method="dialog">). Sync the parent in the latter case.
        onClose: (event: SyntheticEvent<HTMLDialogElement>) => {
            if (event.target !== event.currentTarget) return;
            if (open) onOpenChange(false);
            setPresent(false);
        },

        // The shell only receives clicks the panel doesn't: i.e. outside it.
        onClick: (event: MouseEvent<HTMLDialogElement>) => {
            if (closeOnOutsideClick && event.target === event.currentTarget) {
                onOpenChange(false);
            }
        },
    } as const;

    return { ref, present, props };
}
