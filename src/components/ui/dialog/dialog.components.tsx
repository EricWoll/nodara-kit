// @docs-page
"use client";

import {
    createContext,
    use,
    useCallback,
    useId,
    useLayoutEffect,
    useMemo,
    type ComponentProps,
    type CSSProperties,
    type MouseEvent,
    type ReactNode,
} from "react";

import { cn } from "@/lib/tools/cn.tools";
import { Slot } from "@/components/ui/slot/slot.components";
import { useControllableState } from "@/hooks/useControllableState.hooks";
import { useModalDialog } from "@/hooks/useModalDialog.hooks";

/* -------------------------------------------------------------------------- */
/*  Context                                                                   */
/* -------------------------------------------------------------------------- */

interface DialogContextValue {
    isOpen: boolean;
    disabled: boolean;
    contentId: string;
    titleId: string;
    descriptionId: string;
    open: () => void;
    close: () => void;
    setOpen: (open: boolean) => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

/** Read and control the nearest <Dialog> from anywhere inside it. */
export function useDialog(): DialogContextValue {
    const value = use(DialogContext);

    if (!value) {
        throw new Error("Dialog parts must be rendered inside <Dialog>.");
    }

    return value;
}

/* -------------------------------------------------------------------------- */
/*  Dialog (root)                                                             */
/* -------------------------------------------------------------------------- */

export interface DialogProps {
    children: ReactNode;

    /** Controlled open state. */
    open?: boolean;

    /** Initial open state when uncontrolled. @default false */
    defaultOpen?: boolean;

    /** Called whenever it opens or closes, controlled or not. */
    onOpenChange?: (open: boolean) => void;

    /** Prevent it from being opened. It can still be closed. @default false */
    disabled?: boolean;
}

/**
 * A modal dialog built on the native `<dialog>` element.
 *
 * The browser provides the top layer (no portal, no z-index), the focus trap,
 * an inert page behind it, and focus restoration to whatever opened it. So
 * anything shown *after* the dialog (a <Dropdown>, a nested <Dialog>) stacks
 * above it with no configuration, and it needs no provider or layer setup.
 *
 * @example
 * <Dialog>
 *     <Dialog.Trigger>Delete project</Dialog.Trigger>
 *     <Dialog.Content className="max-w-sm">
 *         <Dialog.Header>
 *             <Dialog.Title>Delete project?</Dialog.Title>
 *         </Dialog.Header>
 *         <Dialog.Description>This cannot be undone.</Dialog.Description>
 *         <Dialog.Close>Cancel</Dialog.Close>
 *     </Dialog.Content>
 * </Dialog>
 */
function Dialog({
    children,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    disabled = false,
}: DialogProps) {
    const contentId = useId();
    const titleId = useId();
    const descriptionId = useId();

    const [isOpen, setIsOpen] = useControllableState({
        value: controlledOpen,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });

    const setOpen = useCallback(
        (next: boolean) => {
            if (next && disabled) return;
            setIsOpen(next);
        },
        [disabled, setIsOpen],
    );

    const open = useCallback(() => setOpen(true), [setOpen]);
    const close = useCallback(() => setOpen(false), [setOpen]);

    const value = useMemo<DialogContextValue>(
        () => ({
            isOpen,
            disabled,
            contentId,
            titleId,
            descriptionId,
            open,
            close,
            setOpen,
        }),
        [isOpen, disabled, contentId, titleId, descriptionId, open, close, setOpen],
    );

    return <DialogContext value={value}>{children}</DialogContext>;
}

Dialog.displayName = "Dialog";

/* -------------------------------------------------------------------------- */
/*  Trigger                                                                   */
/* -------------------------------------------------------------------------- */

export interface DialogTriggerProps extends ComponentProps<"button"> {
    /** Render your own element (e.g. your <Button>) instead of a <button>. */
    asChild?: boolean;
}

/** Opens the dialog. */
function DialogTrigger({
    asChild = false,
    disabled,
    onClick,
    children,
    ...props
}: DialogTriggerProps) {
    const ctx = useDialog();
    const blocked = disabled ?? ctx.disabled;

    const triggerProps = {
        "aria-haspopup": "dialog" as const,
        "aria-expanded": ctx.isOpen,
        "aria-controls": ctx.isOpen ? ctx.contentId : undefined,
        "data-state": ctx.isOpen ? "open" : "closed",
        "data-disabled": blocked || undefined,
        onClick: (event: MouseEvent<HTMLButtonElement>) => {
            onClick?.(event);
            if (!event.defaultPrevented && !blocked) ctx.open();
        },
    };

    if (asChild) {
        return (
            <Slot data-slot="dialog-trigger" {...props} {...triggerProps}>
                {children}
            </Slot>
        );
    }

    return (
        <button data-slot="dialog-trigger" {...props} {...triggerProps} type="button" disabled={blocked}>
            {children}
        </button>
    );
}

DialogTrigger.displayName = "Dialog.Trigger";

/* -------------------------------------------------------------------------- */
/*  Content                                                                   */
/* -------------------------------------------------------------------------- */

export interface DialogContentProps extends ComponentProps<"div"> {
    /**
     * Accessible name. Only needed if you don't render a <Dialog.Title>; with a
     * title, the dialog is named by it automatically.
     */
    label?: string;

    /** Let Escape close it. @default true */
    closeOnEscape?: boolean;

    /** Let a click on the dimmed area close it. @default true */
    closeOnOutsideClick?: boolean;

    /**
     * How long the dialog stays mounted after closing, in ms: the time your exit transition needs. It is also
     * set on the dialog as the CSS variable `--duration`. @default 200
     */
    duration?: number;

    /** Classes for the full-screen area behind the panel. */
    overlayClassName?: string;
}

/**
 * The dialog panel, over a full-screen area that catches outside clicks.
 *
 * Children are mounted only while it is open (and while it animates out), so
 * heavy content costs nothing when closed and forms reset on every open.
 *
 * Unstyled: the `<dialog>` only covers the viewport, transparent, and the panel scrolls when it is taller than the
 * viewport. `className` and every other prop apply to the panel. Style hooks: `data-slot` (`dialog-overlay` on the
 * `<dialog>`, `dialog-content` on the panel, `dialog-trigger`, `dialog-close`, `dialog-header`, `dialog-header-body`,
 * `dialog-header-close`, `dialog-title`, `dialog-description`), `data-state="open|closed"` on the `<dialog>` (it
 * flips after the dialog is on screen, so transitions run: style the panel with
 * `[data-slot="dialog-overlay"][data-state="open"] [data-slot="dialog-content"]`), and `--duration` on the `<dialog>`.
 */
function DialogContent({
    label,
    closeOnEscape = true,
    closeOnOutsideClick = true,
    duration = 200,
    overlayClassName,
    className,
    style,
    children,
    ...props
}: DialogContentProps) {
    const { isOpen, setOpen, contentId, titleId } = useDialog();

    const {
        ref,
        present,
        props: dialogProps,
    } = useModalDialog({
        open: isOpen,
        onOpenChange: setOpen,
        closeOnEscape,
        closeOnOutsideClick,
        duration,
    });

    return (
        <dialog
            data-slot="dialog-overlay"
            {...dialogProps}
            ref={ref}
            id={contentId}
            aria-label={label}
            aria-labelledby={label ? undefined : titleId}
            style={{ "--duration": `${duration}ms` } as CSSProperties}
            // A viewport-sized, transparent box (the UA gives a dialog a white background): clicks on it are
            // "outside". The panel inside scrolls when it is taller than the viewport.
            className={cn(
                "fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden bg-transparent",
                overlayClassName,
            )}
        >
            <div
                data-slot="dialog-content"
                {...props}
                data-dialog-content=""
                style={style}
                className={cn("max-h-full overflow-y-auto overscroll-contain", className)}
            >
                {present && children}
            </div>
        </dialog>
    );
}

DialogContent.displayName = "Dialog.Content";

/* -------------------------------------------------------------------------- */
/*  Close                                                                     */
/* -------------------------------------------------------------------------- */

export interface DialogCloseProps extends ComponentProps<"button"> {
    asChild?: boolean;
}

/** Closes the dialog when clicked. */
function DialogClose({
    asChild = false,
    onClick,
    children,
    ...props
}: DialogCloseProps) {
    const { close } = useDialog();

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) close();
    };

    if (asChild) {
        return (
            <Slot data-slot="dialog-close" {...props} onClick={handleClick}>
                {children}
            </Slot>
        );
    }

    return (
        <button data-slot="dialog-close" {...props} type="button" onClick={handleClick}>
            {children}
        </button>
    );
}

DialogClose.displayName = "Dialog.Close";

/* -------------------------------------------------------------------------- */
/*  Header / Title / Description                                              */
/* -------------------------------------------------------------------------- */

export interface DialogHeaderProps extends ComponentProps<"div"> {
    /** Show a close (×) button at the end of the row. @default true */
    showClose?: boolean;

    /** Accessible name of the close button. @default "Close" */
    closeLabel?: string;

    /** Replace the default × icon. */
    closeIcon?: ReactNode;

    closeButtonClassName?: string;
}

/** Title row with an optional close button. */
function DialogHeader({
    showClose = true,
    closeLabel = "Close",
    closeIcon,
    closeButtonClassName,
    children,
    ...props
}: DialogHeaderProps) {
    return (
        <div data-slot="dialog-header" {...props}>
            <div data-slot="dialog-header-body">{children}</div>
            {showClose && (
                <DialogClose
                    data-slot="dialog-close dialog-header-close"
                    aria-label={closeLabel}
                    className={closeButtonClassName}
                >
                    {closeIcon ?? (
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            width="20"
                            height="20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <path d="M5 5l10 10M15 5L5 15" />
                        </svg>
                    )}
                </DialogClose>
            )}
        </div>
    );
}

DialogHeader.displayName = "Dialog.Header";

export interface DialogTitleProps extends ComponentProps<"h2"> {}

/** The dialog's name for screen readers. Wired to `aria-labelledby`. */
function DialogTitle(props: DialogTitleProps) {
    const { titleId } = useDialog();

    return <h2 data-slot="dialog-title" {...props} id={titleId} />;
}

DialogTitle.displayName = "Dialog.Title";

export interface DialogDescriptionProps extends ComponentProps<"p"> {}

/** Supporting text. The dialog's `aria-describedby` points at it while it is rendered. */
function DialogDescription(props: DialogDescriptionProps) {
    const { descriptionId, contentId } = useDialog();

    // Point the dialog at this text only while it is rendered, so there is
    // never an `aria-describedby` that names nothing. It is set on the DOM
    // node directly: React does not render that attribute, and going through
    // state would cost two extra renders of the dialog on every open.
    useLayoutEffect(() => {
        const dialog = document.getElementById(contentId);
        dialog?.setAttribute("aria-describedby", descriptionId);

        return () => {
            if (dialog?.getAttribute("aria-describedby") === descriptionId) {
                dialog.removeAttribute("aria-describedby");
            }
        };
    }, [contentId, descriptionId]);

    return (
        <p data-slot="dialog-description" {...props} id={descriptionId} />
    );
}

DialogDescription.displayName = "Dialog.Description";

/* -------------------------------------------------------------------------- */
/*  Compound export                                                           */
/* -------------------------------------------------------------------------- */

Dialog.Trigger = DialogTrigger;
Dialog.Content = DialogContent;
Dialog.Close = DialogClose;
Dialog.Header = DialogHeader;
Dialog.Title = DialogTitle;
Dialog.Description = DialogDescription;

export {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogClose,
    DialogHeader,
    DialogTitle,
    DialogDescription,
};
