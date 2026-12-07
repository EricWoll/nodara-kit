// @docs-page
"use client";

import { type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/tools/cn.tools";
import { useModalDialog } from "@/hooks/useModalDialog.hooks";

export type DrawerSide = "left" | "right" | "top" | "bottom";

/*
 * The <dialog> is a transparent, viewport-sized shell. The backdrop and the panel are its children and the panel
 * sits against its edge. What it looks like, and how it slides in, is yours: style the `data-slot`s from the
 * `data-state` attribute on the shell.
 */
const PANEL_EDGE: Record<DrawerSide, string> = {
    left: "inset-y-0 left-0 h-full",
    right: "inset-y-0 right-0 h-full",
    top: "inset-x-0 top-0 w-full",
    bottom: "inset-x-0 bottom-0 w-full",
};

export interface DrawerProps {
    /** Controlled open state. */
    open: boolean;

    /** Called when the user asks to close (Escape, backdrop click). */
    onOpenChange: (open: boolean) => void;

    /** Accessible name announced by screen readers. Required. */
    label: string;

    /** Edge the drawer slides in from. @default "left" */
    side?: DrawerSide;

    /** Allow Escape and backdrop clicks to close it. @default true */
    dismissible?: boolean;

    /** Render the backdrop element behind the panel (it is what you dim). @default true */
    backdrop?: boolean;

    /**
     * How long the drawer stays mounted after closing, in ms: the time your slide needs. It is also set on the
     * shell as the CSS variable `--duration`. @default 300
     */
    duration?: number;

    /**
     * Keep the children mounted while the drawer is closed. Off, they mount
     * when it opens and unmount after it has slid out, so heavy content costs
     * nothing while closed and forms start fresh on every open (as in
     * <Dialog>). Turn it on to keep their state, or to have them in the DOM
     * for the first open to be instant.
     *
     * @default false
     */
    keepMounted?: boolean;

    /** Classes for the panel (size, background, padding, ...). */
    className?: string;

    children: ReactNode;
}

/**
 * Modal drawer built on the native `<dialog>` element, via the same
 * `useModalDialog` hook as <Dialog>.
 *
 * The browser provides the top layer (no portal, no z-index), the focus trap,
 * an inert background, and focus restoration. The hook adds the controlled
 * `open` prop, scroll locking, and Escape / outside-click dismissal.
 *
 * Children are mounted only while it is open (and while it slides out); see
 * `keepMounted`.
 *
 * Unstyled: the panel sits against its edge and scrolls its content, and that is all. Give it a width (left, right)
 * or a height (top, bottom), a background, and a slide. Style hooks: `data-slot` (`drawer` on the `<dialog>`,
 * `drawer-backdrop`, `drawer-panel`, `drawer-body`), `data-side` on the shell and the panel,
 * `data-state="open|closed"` on the shell (it flips after the drawer is on screen, so transitions run), and
 * `--duration` on the shell.
 *
 * @example
 * <Drawer open={open} onOpenChange={setOpen} label="Filters" side="right">
 *   <FilterForm />
 * </Drawer>
 */
export function Drawer({
    open,
    onOpenChange,
    label,
    side = "left",
    dismissible = true,
    backdrop = true,
    duration = 300,
    keepMounted = false,
    className,
    children,
}: DrawerProps) {
    const { ref, present, props } = useModalDialog({
        open,
        onOpenChange,
        closeOnEscape: dismissible,
        closeOnOutsideClick: dismissible,
        duration,
    });

    return (
        <dialog
            data-slot="drawer"
            data-side={side}
            {...props}
            ref={ref}
            aria-label={label}
            style={{ "--duration": `${duration}ms` } as CSSProperties}
            // `overflow-clip`, not `overflow-hidden`. A closed right or bottom panel sits off-screen, outside the
            // shell, and `showModal()` focuses a control inside it. A hidden-overflow box is still scrollable by
            // the browser, so it scrolls the shell to reveal that control: the panel is already in place when
            // the slide starts, and the scroll unwinds with the slide, so it never moves. Clip can't be scrolled.
            className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none overflow-clip bg-transparent p-0 backdrop:bg-transparent"
        >
            {backdrop && (
                <div
                    data-slot="drawer-backdrop"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                />
            )}

            <div data-slot="drawer-panel" data-side={side} className={cn("absolute", PANEL_EDGE[side], className)}>
                <div data-slot="drawer-body" className="size-full overflow-x-hidden overflow-y-auto overscroll-contain">
                    {(keepMounted || present) && children}
                </div>
            </div>
        </dialog>
    );
}

Drawer.displayName = "Drawer";
