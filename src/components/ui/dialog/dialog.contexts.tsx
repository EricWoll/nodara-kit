"use client";

import {
    useState,
    createContext,
    useContext,
    useMemo,
    useCallback,
    useRef,
    useEffect,
} from "react";
import createId from "@/lib/tools/createId.tools";

interface DialogProps {
    isOpen?: boolean;
    setOpen: (isOpen: boolean) => void;
    isControlled?: boolean | undefined;
    dialogId?: string;
    isDisabled?: boolean;
    disableEscapeKey?: boolean;
    ignoreElementRefs: React.RefObject<
        React.RefObject<HTMLElement | null>[] | undefined
    >;
    zIndex?: number;
}

const DialogContext = createContext<DialogProps | undefined>(undefined);

interface DialogContextProps extends DialogProps {
    children: React.ReactNode;
    defaultOpen?: boolean;
    onOpen?: () => void;
    onClose?: () => void;
}

/**
 * Provider component for collapsible state management.
 * Supports both controlled and uncontrolled modes.
 *
 * @param {React.ReactNode} children - Child components
 * @param {boolean} [defaultOpen=false] - Initial open state (uncontrolled mode)
 * @param {boolean} [isControlled=false] - Whether the component is controlled
 * @param {boolean} [controlledIsOpen] - Open state in controlled mode
 * @param {() => void} [onOpen] - Callback when component opens (closed -> open transition only)
 * @param {() => void} [onClose] - Callback when component closes (open -> closed transition only)
 * @param {(isOpen: boolean) => void} [onToggle] - Callback when toggle function is attempted (useful for controlled mode)
 * @param {string} [dialogId] - Unique identifier for the collapsible
 */
function DialogProvider({
    children,
    defaultOpen = false,
    isOpen,
    setOpen,
    onOpen,
    onClose,
    dialogId,
    isDisabled,
    disableEscapeKey,
    ignoreElementRefs = useRef([]),
    zIndex,
}: DialogContextProps) {
    const [uncontrolled, setUncontrolled] = useState<boolean>(defaultOpen);

    const isControlled = isOpen !== undefined;
    const open = isControlled ? isOpen : uncontrolled;

    const prevOpenRef = useRef(open);
    const dialogIdRef = useRef<string>(createId(dialogId, "dialog"));

    useEffect(() => {
        if (isDisabled) return;

        if (open !== prevOpenRef.current) {
            open ? onOpen?.() : onClose?.();
            prevOpenRef.current = open;
        }
    }, [open, onOpen, onClose, isDisabled]);

    const setIsOpen = useCallback(
        (isOpen: boolean) => {
            if (isDisabled) return;

            if (isControlled) {
                setOpen?.(isOpen);
            } else {
                setUncontrolled(isOpen);
            }
        },
        [isControlled, isDisabled, setOpen],
    );

    const value = useMemo(
        () => ({
            isOpen: open,
            setOpen: setIsOpen,
            isControlled,
            dialogId: dialogIdRef.current,
            isDisabled,
            disableEscapeKey,
            ignoreElementRefs,
            zIndex,
        }),
        [open, isControlled, isDisabled, disableEscapeKey, zIndex],
    );

    return (
        <DialogContext.Provider value={value}>
            {children}
        </DialogContext.Provider>
    );
}
DialogProvider.displayName = "DialogProvider";

/**
 * Hook to access collapsible context.
 * Must be used within a CollapseAbleProvider.
 *
 * @throws {Error} If used outside of CollapseAbleProvider
 * @returns {CollapseAbleContext} The collapsible context value
 */
function useDialog() {
    const context = useContext(DialogContext);
    if (!context) {
        throw new Error("useDialog must be used within a DialogProvider");
    }
    return context;
}
useDialog.displayName = "useDialog";

export { DialogProvider, useDialog, type DialogProps, type DialogContextProps };
