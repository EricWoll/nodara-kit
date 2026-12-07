// @docs-page
"use client";

import {
    createContext,
    use,
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useMemo,
    useRef,
    type ComponentProps,
    type FocusEvent,
    type KeyboardEvent,
    type MouseEvent,
    type PointerEvent,
    type ReactNode,
    type Ref,
    type RefObject,
} from "react";

import { cn } from "@/lib/tools/cn.tools";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";
import { Slot } from "@/components/ui/slot/slot.components";
import { useControllableState } from "@/hooks/useControllableState.hooks";
import {
    useAnchoredPosition,
    type Align,
    type Side,
} from "@/hooks/useAnchoredPosition.hooks";
import { useOutsidePress } from "@/hooks/useOutsidePress.hooks";
import { usePopoverVisibility } from "@/hooks/usePopoverVisibility.hooks";

export type { Align, Side };

/* -------------------------------------------------------------------------- */
/*  Context                                                                   */
/* -------------------------------------------------------------------------- */

interface PopoverContextValue {
    isOpen: boolean;
    triggerId: string;
    contentId: string;
    triggerRef: RefObject<HTMLElement | null>;
    anchorRef: RefObject<HTMLElement | null>;

    /** What the content is positioned against: the Anchor if any, else the Trigger. */
    positionRef: RefObject<HTMLElement | null>;
    contentRef: RefObject<HTMLDivElement | null>;

    /** Return focus to the trigger after hiding. Read once, then reset. */
    restoreFocusRef: RefObject<boolean>;

    /** True while focus is being handed back to the trigger: that must not re-open it. */
    restoringFocusRef: RefObject<boolean>;

    /**
     * True from a pointer press until its click. A press moves focus too, to whatever is under the pointer or, when
     * that can't take focus, to its nearest ancestor that can (a scrollable region, a tab panel). That is not focus
     * leaving by keyboard, so the blur handlers leave it alone: a press outside is dismissed by `useOutsidePress`, and
     * a press on the trigger, the anchor or the content is not a reason to close.
     */
    pressingRef: RefObject<boolean>;

    /** Opens on hover (the default) rather than on click. */
    hover: boolean;

    /** Hover mode: open after `openDelay`, unless something cancels it first. */
    hoverOpen: () => void;

    /** Hover mode: close after `closeDelay`, unless something cancels it first. */
    hoverClose: () => void;

    /** Cancel a pending hover open or close. */
    hoverCancel: () => void;

    open: () => void;
    toggle: () => void;

    /** Close, and put focus back on the trigger if it was inside the content. */
    close: () => void;

    /** Close without touching focus (outside clicks, focus left, anchor scrolled away). */
    dismiss: () => void;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

/** Read and control the nearest <Popover> from anywhere inside it. */
export function usePopover(): PopoverContextValue {
    const value = use(PopoverContext);

    if (!value) {
        throw new Error("Popover parts must be rendered inside <Popover>.");
    }

    return value;
}

/* -------------------------------------------------------------------------- */
/*  Popover (root)                                                            */
/* -------------------------------------------------------------------------- */

export interface PopoverProps {
    children: ReactNode;

    /**
     * Controlled open state. A button that toggles it must be a
     * <PopoverTrigger> (anywhere inside the <Popover>): a press on any other
     * element is a press outside, which closes the popover before the click
     * of that button opens it again.
     */
    open?: boolean;

    /** Initial open state when uncontrolled. @default false */
    defaultOpen?: boolean;

    /** Called whenever it opens or closes, controlled or not. */
    onOpenChange?: (open: boolean) => void;

    /**
     * Open on click instead of on hover. By default it opens when the pointer
     * rests on the trigger, stays open while the pointer is on the trigger or
     * the content, and closes shortly after it leaves both. On touch screens
     * a tap toggles it either way.
     *
     * @default false
     */
    clickToOpen?: boolean;

    /** Hover only: ms the pointer must rest on the trigger before it opens. @default 100 */
    openDelay?: number;

    /** Hover only: ms after the pointer leaves before it closes. Long enough to cross the gap to the content. @default 150 */
    closeDelay?: number;
}

/**
 * Floating, non-modal content anchored to an element. For lists of actions,
 * use <Dropdown>. For a blocking modal, use <Dialog>.
 *
 * It renders in the browser's top layer via the Popover API, in place: no
 * portal, no layer name, no z-index. Anything shown after it (a <Dropdown>, a
 * nested <Popover>) stacks above it automatically, and it works inside a modal
 * <Dialog>.
 *
 * It anchors to <Popover.Trigger>, or to <Popover.Anchor> if you render one
 * (use that when the thing it points at isn't what opens it).
 *
 * It opens on hover by default, and keyboard focus on the trigger opens it
 * too. Content you can interact with stays open while the pointer is on it,
 * or while focus is inside it. Add `clickToOpen` for the click-to-toggle
 * behavior.
 *
 * @example
 * // Hover (default)
 * <Popover>
 *     <Popover.Trigger>Profile</Popover.Trigger>
 *     <Popover.Content aria-label="Profile" className="w-72 p-4">
 *         <ProfileCard />
 *     </Popover.Content>
 * </Popover>
 *
 * @example
 * // Click
 * <Popover clickToOpen>
 *     <Popover.Trigger>Share</Popover.Trigger>
 *     <Popover.Content aria-label="Share" className="w-72 p-4">
 *         <ShareForm />
 *     </Popover.Content>
 * </Popover>
 */
function Popover({
    children,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    clickToOpen = false,
    openDelay = 100,
    closeDelay = 150,
}: PopoverProps) {
    const hover = !clickToOpen;
    const triggerId = useId();
    const contentId = useId();

    const triggerRef = useRef<HTMLElement | null>(null);
    const anchorRef = useRef<HTMLElement | null>(null);
    const contentRef = useRef<HTMLDivElement | null>(null);
    const restoreFocusRef = useRef(false);
    const restoringFocusRef = useRef(false);
    const pressingRef = useRef(false);

    // A live view: resolved when positioning runs, so Anchor can mount later.
    const positionRef = useMemo<RefObject<HTMLElement | null>>(
        () =>
            ({
                get current() {
                    return anchorRef.current ?? triggerRef.current;
                },
            }) as RefObject<HTMLElement | null>,
        [],
    );

    const [isOpen, setOpen] = useControllableState({
        value: controlledOpen,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });

    const open = useCallback(() => {
        restoreFocusRef.current = false;
        setOpen(true);
    }, [setOpen]);

    const close = useCallback(() => {
        restoreFocusRef.current =
            contentRef.current?.contains(document.activeElement) ?? false;
        setOpen(false);
    }, [setOpen]);

    const dismiss = useCallback(() => {
        restoreFocusRef.current = false;
        setOpen(false);
    }, [setOpen]);

    const toggle = useCallback(() => {
        if (isOpen) close();
        else open();
    }, [isOpen, open, close]);

    /*
     * Hover. One timer: a pending open and a pending close cancel each other,
     * so crossing from the trigger to the content (leave, then enter) never
     * flickers.
     */
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const hoverCancel = useCallback(() => {
        clearTimeout(timer.current);
        timer.current = undefined;
    }, []);

    useEffect(() => hoverCancel, [hoverCancel]);

    const hoverOpen = useCallback(() => {
        hoverCancel();

        if (openDelay <= 0) open();
        else timer.current = setTimeout(open, openDelay);
    }, [hoverCancel, open, openDelay]);

    const hoverClose = useCallback(() => {
        hoverCancel();

        const leave = () => {
            // Someone is working inside it (typing, picking): let them finish.
            // Escape, a press outside, or focus moving away still close it.
            if (contentRef.current?.contains(document.activeElement)) return;
            dismiss();
        };

        if (closeDelay <= 0) leave();
        else timer.current = setTimeout(leave, closeDelay);
    }, [hoverCancel, dismiss, closeDelay]);

    // Switching modes, or closing by any other route, drops a pending timer.
    useEffect(() => {
        if (!hover || !isOpen) hoverCancel();
    }, [hover, isOpen, hoverCancel]);

    // Light dismiss. The trigger is excluded so its own click can toggle
    // without immediately re-opening.
    useOutsidePress(
        isOpen,
        () => [triggerRef.current, anchorRef.current, contentRef.current],
        dismiss,
    );

    // Keeps `pressingRef` (see the context). A click ends a press on every device, after the focus change that comes
    // with it; a press that never clicks (cancelled, or let go outside the window) ends after a second instead.
    useEffect(() => {
        if (!isOpen) return;

        let timer: ReturnType<typeof setTimeout> | undefined;

        const end = () => {
            clearTimeout(timer);
            pressingRef.current = false;
        };
        const start = () => {
            clearTimeout(timer);
            pressingRef.current = true;
            timer = setTimeout(end, 1000);
        };

        document.addEventListener("pointerdown", start, true);
        document.addEventListener("pointercancel", end, true);
        document.addEventListener("click", end, true);

        return () => {
            document.removeEventListener("pointerdown", start, true);
            document.removeEventListener("pointercancel", end, true);
            document.removeEventListener("click", end, true);
            end();
        };
    }, [isOpen]);

    /*
     * Escape when focus is elsewhere (e.g. a popover opened from outside). Keys
     * from inside the content or the trigger are handled by their own React
     * handlers, which stop them here, so a nested popover closes before its
     * parent.
     */
    useEffect(() => {
        if (!isOpen) return;

        const onKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;

            const target = event.target as Node | null;
            if (target && contentRef.current?.contains(target)) return;
            if (target && triggerRef.current?.contains(target)) return;

            event.preventDefault();
            dismiss();
        };

        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [isOpen, dismiss]);

    const value = useMemo<PopoverContextValue>(
        () => ({
            isOpen,
            triggerId,
            contentId,
            triggerRef,
            anchorRef,
            positionRef,
            contentRef,
            restoreFocusRef,
            restoringFocusRef,
            pressingRef,
            hover,
            hoverOpen,
            hoverClose,
            hoverCancel,
            open,
            toggle,
            close,
            dismiss,
        }),
        [
            isOpen,
            triggerId,
            contentId,
            positionRef,
            hover,
            hoverOpen,
            hoverClose,
            hoverCancel,
            open,
            toggle,
            close,
            dismiss,
        ],
    );

    return <PopoverContext value={value}>{children}</PopoverContext>;
}

Popover.displayName = "Popover";

/* -------------------------------------------------------------------------- */
/*  Trigger                                                                   */
/* -------------------------------------------------------------------------- */

/** Did focus arrive by keyboard? Browsers that can't tell are treated as yes. */
function isFocusVisible(element: Element): boolean {
    try {
        return element.matches(":focus-visible");
    } catch {
        return true;
    }
}

export interface PopoverTriggerProps
    extends Omit<ComponentProps<"button">, "id"> {
    /** Render your own element (e.g. your <Button>) instead of a <button>. */
    asChild?: boolean;
}

/**
 * The element that opens the popover: on hover or keyboard focus by default,
 * on click with `<Popover clickToOpen>`. Escape closes it.
 */
function PopoverTrigger({
    asChild = false,
    onClick,
    onKeyDown,
    onPointerDown,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ref,
    children,
    ...props
}: PopoverTriggerProps) {
    const ctx = usePopover();
    const pointerType = useRef("");

    const setRef = useMemo(
        () => mergeRefs<HTMLElement>(ctx.triggerRef, ref as Ref<HTMLElement>),
        [ctx.triggerRef, ref],
    );

    const triggerProps = {
        id: ctx.triggerId,
        "aria-haspopup": "dialog" as const,
        "aria-expanded": ctx.isOpen,
        "aria-controls": ctx.isOpen ? ctx.contentId : undefined,
        "data-state": ctx.isOpen ? "open" : "closed",
        onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
            onPointerDown?.(event);
            pointerType.current = event.pointerType;
        },
        onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => {
            onPointerEnter?.(event);
            // Touch has no hover: its tap is handled in onClick.
            if (ctx.hover && event.pointerType !== "touch") ctx.hoverOpen();
        },
        onPointerLeave: (event: PointerEvent<HTMLButtonElement>) => {
            onPointerLeave?.(event);
            if (ctx.hover && event.pointerType !== "touch") ctx.hoverClose();
        },
        onFocus: (event: FocusEvent<HTMLButtonElement>) => {
            onFocus?.(event);
            if (!ctx.hover || event.defaultPrevented) return;
            if (ctx.restoringFocusRef.current) return;

            // Keyboard focus opens it; a mouse press focusing the trigger doesn't.
            if (isFocusVisible(event.currentTarget)) ctx.open();
        },
        onBlur: (event: FocusEvent<HTMLButtonElement>) => {
            onBlur?.(event);
            if (!ctx.hover || ctx.pressingRef.current) return;

            // Tabbing from the trigger into the content keeps it open. `null`
            // means the window lost focus, which shouldn't close anything.
            const next = event.relatedTarget as Node | null;
            if (!next || ctx.contentRef.current?.contains(next)) return;

            ctx.dismiss();
        },
        onClick: (event: MouseEvent<HTMLButtonElement>) => {
            onClick?.(event);
            if (event.defaultPrevented) return;

            if (!ctx.hover || pointerType.current === "touch") {
                ctx.hoverCancel();
                ctx.toggle();
            } else {
                // Hover mode: a click or Enter makes sure it's open, never shuts it.
                ctx.hoverCancel();
                ctx.open();
            }

            pointerType.current = "";
        },
        onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;

            if (event.key === "Escape" && ctx.isOpen) {
                event.preventDefault();
                event.stopPropagation();
                ctx.close();
            }
        },
    };

    if (asChild) {
        return (
            <Slot data-slot="popover-trigger" {...props} {...triggerProps} ref={setRef}>
                {children}
            </Slot>
        );
    }

    return (
        <button data-slot="popover-trigger" {...props} {...triggerProps} ref={setRef} type="button">
            {children}
        </button>
    );
}

PopoverTrigger.displayName = "Popover.Trigger";

/* -------------------------------------------------------------------------- */
/*  Anchor                                                                    */
/* -------------------------------------------------------------------------- */

export interface PopoverAnchorProps extends ComponentProps<"div"> {
    /** Use your own element instead of a <div>. */
    asChild?: boolean;
}

/**
 * Optional. Positions the content against this element instead of the
 * trigger. Needed when the popover points at something that isn't what opens
 * it.
 *
 * @example
 * <Popover clickToOpen>
 *     <Popover.Trigger>Explain</Popover.Trigger>
 *     <Popover.Anchor asChild><p>Highlighted text</p></Popover.Anchor>
 *     <Popover.Content>Definition</Popover.Content>
 * </Popover>
 */
function PopoverAnchor({
    asChild = false,
    ref,
    children,
    ...props
}: PopoverAnchorProps) {
    const { anchorRef } = usePopover();

    const setRef = useMemo(
        () => mergeRefs<HTMLElement>(anchorRef, ref as Ref<HTMLElement>),
        [anchorRef, ref],
    );

    if (asChild) {
        return (
            <Slot data-slot="popover-anchor" {...props} ref={setRef}>
                {children}
            </Slot>
        );
    }

    return (
        <div data-slot="popover-anchor" {...props} ref={setRef as Ref<HTMLDivElement>}>
            {children}
        </div>
    );
}

PopoverAnchor.displayName = "Popover.Anchor";

/* -------------------------------------------------------------------------- */
/*  Content                                                                   */
/* -------------------------------------------------------------------------- */

const FOCUSABLE =
    '[autofocus], a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface PopoverContentProps
    extends Omit<ComponentProps<"div">, "popover" | "id"> {
    /** Side of the anchor to open on. Flips to the opposite side if it doesn't fit. @default "bottom" */
    side?: Side;

    /** Alignment along the anchor's edge. @default "center" */
    align?: Align;

    /** Gap between anchor and content, in px. @default 8 */
    sideOffset?: number;

    /** Minimum distance kept from the viewport edges, in px. @default 8 */
    collisionPadding?: number;

    /**
     * Move focus into the content when it opens (to `autofocus`, else the first
     * focusable element, else the content itself). Turn it off for popovers
     * that only display information next to the thing you're using.
     *
     * @default true with `clickToOpen`, false for hover (opening it by hovering must not steal focus)
     */
    focusOnOpen?: boolean;
}

/**
 * The floating panel. Children are only mounted while it is open.
 *
 * Give it an accessible name with `aria-label` or `aria-labelledby`.
 *
 * Closes on: Escape (focus returns to the trigger), a press outside, focus
 * moving outside by keyboard, or the anchor scrolling out of view. Pressing
 * the anchor or the content does not close it. When opened by hover,
 * also when the pointer has left the trigger and the content (unless focus
 * is inside the content).
 *
 * Unstyled, apart from what placing it needs. Style hooks: `data-slot` (`popover-trigger`, `popover-anchor`,
 * `popover-content`, `popover-close`), `data-state="open|closed"`, `data-side="top|bottom|left|right"`, and the
 * CSS variables `--anchor-width`, `--available-height`, `--available-width`. It is a native popover, so a skin can
 * animate its entrance with `:popover-open` and `@starting-style`.
 */
function PopoverContent({
    side = "bottom",
    align = "center",
    sideOffset = 8,
    collisionPadding = 8,
    focusOnOpen: focusOnOpenProp,
    className,
    children,
    onKeyDown,
    onBlur,
    onPointerEnter,
    onPointerLeave,
    ref,
    ...props
}: PopoverContentProps) {
    const {
        hover,
        hoverCancel,
        hoverClose,
        isOpen,
        contentId,
        triggerRef,
        anchorRef,
        positionRef,
        contentRef,
        restoreFocusRef,
        restoringFocusRef,
        pressingRef,
        close,
        dismiss,
    } = usePopover();

    const focusOnOpen = focusOnOpenProp ?? !hover;

    const setRef = useMemo(
        () => mergeRefs<HTMLDivElement>(contentRef, ref),
        [contentRef, ref],
    );

    // Layout effects run in order and before paint: show → position → focus.
    usePopoverVisibility(contentRef, isOpen, () => {
        if (restoreFocusRef.current) {
            // Handing focus back after Escape. In hover mode, focusing the
            // trigger would open the popover again.
            restoringFocusRef.current = true;
            triggerRef.current?.focus({ preventScroll: true });
            restoringFocusRef.current = false;
        }
        restoreFocusRef.current = false;
    });

    useAnchoredPosition(positionRef, contentRef, {
        enabled: isOpen,
        side,
        align,
        sideOffset,
        collisionPadding,
        onAnchorHidden: dismiss,
    });

    useLayoutEffect(() => {
        if (!isOpen || !focusOnOpen) return;

        const content = contentRef.current;
        if (!content) return;

        const target = content.querySelector<HTMLElement>(FOCUSABLE) ?? content;
        target.focus({ preventScroll: true });
    }, [isOpen, focusOnOpen, contentRef]);

    return (
        <div
            data-slot="popover-content"
            {...props}
            ref={setRef}
            id={contentId}
            role={props.role ?? "dialog"}
            popover="manual"
            tabIndex={-1}
            data-state={isOpen ? "open" : "closed"}
            onPointerEnter={(event: PointerEvent<HTMLDivElement>) => {
                onPointerEnter?.(event);
                if (hover && event.pointerType !== "touch") hoverCancel();
            }}
            onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
                onPointerLeave?.(event);
                if (hover && event.pointerType !== "touch") hoverClose();
            }}
            onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
                onKeyDown?.(event);
                if (event.defaultPrevented) return;

                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    close();
                }
            }}
            onBlur={(event: FocusEvent<HTMLDivElement>) => {
                onBlur?.(event);

                // Focus left for another element on the page. `null` means the
                // window itself lost focus, which shouldn't close anything. Nor
                // does a press: it moves focus to the nearest element that can
                // take it, which can be an ancestor of the anchor.
                const next = event.relatedTarget as Node | null;
                if (!next || pressingRef.current) return;
                if (event.currentTarget.contains(next)) return;
                if (triggerRef.current?.contains(next)) return;
                if (anchorRef.current?.contains(next)) return;

                dismiss();
            }}
            className={cn(
                // Reset the UA popover box (it centres itself). Position is set by useAnchoredPosition.
                "m-0 inset-auto",
                "max-h-[var(--available-height,100dvh)] max-w-[var(--available-width,100vw)]",
                "overflow-auto overscroll-contain",
                className,
            )}
        >
            {isOpen && children}
        </div>
    );
}

PopoverContent.displayName = "Popover.Content";

/* -------------------------------------------------------------------------- */
/*  Close                                                                     */
/* -------------------------------------------------------------------------- */

export interface PopoverCloseProps extends ComponentProps<"button"> {
    asChild?: boolean;
}

/** Closes the popover when clicked. */
function PopoverClose({
    asChild = false,
    onClick,
    children,
    ...props
}: PopoverCloseProps) {
    const { close } = usePopover();

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) close();
    };

    if (asChild) {
        return (
            <Slot data-slot="popover-close" {...props} onClick={handleClick}>
                {children}
            </Slot>
        );
    }

    return (
        <button data-slot="popover-close" {...props} type="button" onClick={handleClick}>
            {children}
        </button>
    );
}

PopoverClose.displayName = "Popover.Close";

/* -------------------------------------------------------------------------- */
/*  Compound export                                                           */
/* -------------------------------------------------------------------------- */

Popover.Trigger = PopoverTrigger;
Popover.Anchor = PopoverAnchor;
Popover.Content = PopoverContent;
Popover.Close = PopoverClose;

export {
    Popover,
    PopoverTrigger,
    PopoverAnchor,
    PopoverContent,
    PopoverClose,
};
