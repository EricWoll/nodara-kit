"use client";

import {
    DialogContextProps,
    DialogProvider,
    useDialog,
} from "./dialog.contexts";
import { useCallback, useRef, useEffect } from "react";
import { Portal } from "@/components/ui/portal/portal.components";
import { useBodyScrollLock } from "@/hooks/bodyScrollLock/useBodyScrollLock.hooks";
import { useKeyboard } from "@/hooks/useKeyboard.hooks";
import { cn } from "@/lib/tools/cn.tools";
import { useDismissableLayer } from "@/lib/contexts/reactContexts/dismissal.contexts";

interface DialogProps
    extends Omit<
        DialogContextProps,
        "isControlled" | "setOpen" | "ignoreElementRefs"
    > {
    setOpen?: (isOpen: boolean) => void;
    ignoreElementRefs?: React.RefObject<HTMLElement | null>[];
}

function Dialog({
    children,
    defaultOpen,
    isOpen,
    setOpen,
    onOpen,
    onClose,
    dialogId,
    isDisabled,
    disableEscapeKey = false,
    ignoreElementRefs,
    zIndex = 100,
}: DialogProps) {
    const ignoreElementRefsRef = useRef(ignoreElementRefs);
    useEffect(() => {
        ignoreElementRefsRef.current = ignoreElementRefs;
    }, [ignoreElementRefs]);

    return (
        <DialogProvider
            defaultOpen={defaultOpen}
            isOpen={isOpen}
            setOpen={setOpen ?? (() => {})}
            onOpen={onOpen}
            onClose={onClose}
            dialogId={dialogId}
            isDisabled={isDisabled}
            disableEscapeKey={disableEscapeKey}
            ignoreElementRefs={ignoreElementRefsRef}
            zIndex={zIndex}
        >
            {children}
        </DialogProvider>
    );
}
Dialog.displayName = "Dialog";

interface iDialogContent extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    windowContainerClasssName?: string;
}

/**
 * Internal container component that wraps dialog content.
 * Applies default styling and data attributes for state tracking.
 *
 * @internal
 * @param {React.ReactNode} children - Content to render inside the container
 * @param {string} [windowContainerClasssName] - Classname for the background of the Dialog
 * @param {React.HTMLAttributes<HTMLDivElement>} props - Additional HTML div attributes
 */
function DialogContent({
    children,
    windowContainerClasssName,
    className,
    onClick,
    ...props
}: iDialogContent) {
    const {
        isOpen,
        isControlled,
        dialogId,
        setOpen,
        disableEscapeKey,
        ignoreElementRefs,
        zIndex,
    } = useDialog();
    useBodyScrollLock(isOpen ?? false);

    const dialogRef = useRef<HTMLDivElement>(null);

    const getRoots = useCallback(
        () => [
            dialogRef.current,
            ...(ignoreElementRefs.current?.map((r) => r.current) ?? []),
        ],
        [],
    );

    useDismissableLayer({
        enabled: isOpen ?? false,
        getRoots,
        onDismiss: () => setOpen(false),
    });

    const handleInnerClick = useCallback(
        (event: React.MouseEvent<HTMLDivElement>) => {
            event.stopPropagation();
            onClick?.(event);
        },
        [onClick],
    );

    useKeyboard(
        [
            {
                chord: [{ key: "Escape" }],
                handler: () => setOpen(false),
            },
        ],
        {
            target: document.body ?? undefined,
            when: isOpen && !disableEscapeKey,
        },
    );

    if (!isOpen) return null;

    return (
        <Portal layer="Dialog" zIndex={zIndex}>
            <div
                className={cn(
                    "fixed inset-0 bg-black/50 w-screen h-screen flex justify-center items-center",
                    windowContainerClasssName,
                )}
                aria-hidden={!isOpen}
                onClick={() => setOpen(false)}
                style={{ pointerEvents: "auto" }}
                ref={dialogRef}
            >
                <div
                    className={cn(
                        "w-150 h-120 bg-white overflow-y-auto",
                        className,
                    )}
                    {...props}
                    data-open={isOpen}
                    data-controlled={isControlled}
                    data-dialog-id={dialogId}
                    aria-hidden={!isOpen}
                    onClick={handleInnerClick}
                >
                    {children}
                </div>
            </div>
        </Portal>
    );
}
DialogContent.displayName = "DialogContent";

/**
 * Button for the Dialog Component
 * Can be used in both controlled and uncontrolled modes.
 *
 * @param {React.ReactNode} children - Content to render inside the button
 * @param {string} [trigger] - Trigger for the button (open, close, toggle)
 * @param {boolean} [ignoreDialogDisable] - Ignore the dialog disable state
 * @param {React.HTMLAttributes<HTMLButtonElement>} props - Additional HTML div attributes
 */
interface DialogButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    trigger?: "open" | "close" | "toggle";
    ignoreDialogDisable?: boolean;
}

function DialogButton({
    children,
    onClick,
    trigger = "toggle",
    className,
    ignoreDialogDisable = false,
    disabled,
    ...props
}: DialogButtonProps) {
    const { setOpen, isOpen, isDisabled: dialogIsDisabled } = useDialog();

    const handleClick = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            onClick?.(e);
            switch (trigger) {
                case "toggle":
                    setOpen(!isOpen);
                    break;
                case "close":
                    setOpen(false);
                    break;
                case "open":
                    setOpen(true);
                    break;
            }
        },
        [trigger, onClick],
    );

    return (
        <button
            {...props}
            disabled={!ignoreDialogDisable && (disabled || dialogIsDisabled)}
            onClick={handleClick}
            className={cn("select-none cursor-pointer", className)}
            data-variant={trigger}
            data-open={isOpen}
        >
            {children}
        </button>
    );
}
DialogButton.displayName = "DialogButton";

interface DialogHeaderProps {
    children: React.ReactNode;
    closeButton?: React.ReactNode;
    containerProps?: React.HTMLAttributes<HTMLDivElement>;
    headerProps?: React.HTMLAttributes<HTMLDivElement>;
    buttonProps?: DialogButtonProps;
}

function DialogHeader({
    children,
    containerProps,
    headerProps,
    closeButton = "X",
    buttonProps,
}: DialogHeaderProps) {
    return (
        <div
            {...containerProps}
            className={cn(
                "flex flex-nowrap justify-between items-center select-none",
                containerProps?.className,
            )}
        >
            <section {...headerProps}>{children}</section>
            <DialogButton
                {...buttonProps}
                trigger="close"
                className={cn(
                    "hover:bg-gray-200 p-1 rounded",
                    buttonProps?.className,
                )}
            >
                {closeButton}
            </DialogButton>
        </div>
    );
}
DialogHeader.displayName = "DialogHeader";

export { type DialogProps, Dialog, DialogContent, DialogButton, DialogHeader };
