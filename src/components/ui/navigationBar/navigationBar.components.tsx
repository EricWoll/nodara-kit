"use client";

import {
    forwardRef,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    type ButtonHTMLAttributes,
    type CSSProperties,
    type HTMLAttributes,
    type MouseEvent,
    type ReactNode,
} from "react";

import { cn } from "@/lib/tools/cn.tools";
import {
    Drawer,
    type DrawerOptions,
} from "@/components/ui/drawer/drawer.components";
import {
    useNavBar,
    type NavItemRegistration,
    type NavBarMode,
} from "@/components/ui/navigationBar/navigationBar.contexts";

interface Path {
    pathname: string;
    search: string;
    hash: string;
}

export type To = string | Partial<Path>;

export interface NavBarWidth {
    expanded: string;
    collapsed: string;
}

const DEFAULT_NAV_BAR_WIDTHS: NavBarWidth = {
    expanded: "12em",
    collapsed: "3.75em",
};

function resolveTo(to: To): string {
    if (typeof to === "string") {
        return to;
    }

    return `${to.pathname ?? ""}${to.search ?? ""}${to.hash ?? ""}`;
}

export interface PageContainerProps extends HTMLAttributes<HTMLDivElement> {}

export function PageContainer({
    className,
    children,
    ...props
}: PageContainerProps) {
    return (
        <div
            {...props}
            className={cn("flex min-h-0 w-full flex-row", className)}
        >
            {children}
        </div>
    );
}

PageContainer.displayName = "PageContainer";

export interface PageContentProps extends HTMLAttributes<HTMLDivElement> {}

export function PageContent({
    className,
    children,
    ...props
}: PageContentProps) {
    return (
        <main {...props} className={cn("min-w-0 flex-1", className)}>
            {children}
        </main>
    );
}

PageContent.displayName = "PageContent";

interface NavSurfaceProps {
    children: ReactNode;
    className?: string;
}

/**
 * The one shared navigation surface.
 *
 * Both desktop and mobile hosts render this component. Navigation content
 * remains presentation-agnostic and is authored exactly once by the caller.
 */
function NavSurface({ children, className }: NavSurfaceProps) {
    const { mode, isOpen } = useNavBar();

    return (
        <div
            className={cn("flex min-h-full flex-col gap-2 p-3", className)}
            data-navigation-surface=""
            data-view-mode={mode}
            data-open={isOpen}
        >
            {children}
        </div>
    );
}

NavSurface.displayName = "NavSurface";

export interface NavBarProps
    extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    children: ReactNode;

    navBarWidths?: NavBarWidth;

    drawerClassName?: string;
    drawerStyle?: CSSProperties;
    drawerOptions?: DrawerOptions;

    /**
     * Applied to the desktop navigation host.
     */
    barClassName?: string;

    /**
     * Applied to the shared content surface in every presentation.
     */
    innerClassName?: string;

    /**
     * Uses fixed positioning instead of participating in the page layout.
     */
    floating?: boolean;

    /**
     * Accessible label used by both the desktop navigation landmark and
     * the mobile drawer.
     *
     * @default "Navigation"
     */
    label?: string;
}

/**
 * Hosts one navigation content tree in the active presentation.
 *
 * Consumers do not author separate mobile and desktop navigation trees.
 * Mobile uses the existing Drawer. Desktop uses the sidebar host.
 */
export function NavBar({
    children,
    navBarWidths = DEFAULT_NAV_BAR_WIDTHS,
    drawerClassName,
    drawerStyle,
    drawerOptions,
    barClassName,
    innerClassName,
    floating = false,
    label = "Navigation",
    style,
    ...props
}: NavBarProps) {
    const { mode, isOpen, toggle, headerHeightPx } = useNavBar();

    const content = (
        <NavSurface className={innerClassName}>{children}</NavSurface>
    );

    if (mode === "mobile") {
        return (
            <Drawer
                isOpen={isOpen}
                toggleOpen={toggle}
                label={label}
                options={drawerOptions}
                drawerProps={{
                    className: drawerClassName,
                    style: drawerStyle,
                }}
            >
                {content}
            </Drawer>
        );
    }

    const topOffset = floating ? 0 : headerHeightPx;

    return (
        <nav
            {...props}
            aria-label={label}
            className={cn(
                floating ? "fixed" : "sticky",
                "flex-none",
                "overflow-x-hidden overflow-y-auto",
                "bg-gray-100",
                "transition-[width] duration-300 ease-in-out",
                barClassName,
            )}
            style={{
                top: topOffset,
                height: floating
                    ? undefined
                    : `calc(100dvh - ${headerHeightPx}px)`,
                width: isOpen ? navBarWidths.expanded : navBarWidths.collapsed,
                ...style,
            }}
            data-navigation-host=""
            data-view-mode={mode}
            data-open={isOpen}
        >
            {content}
        </nav>
    );
}

NavBar.displayName = "NavBar";

export interface NavBarHeaderProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    modeRendered?: NavBarMode | "both";
}

/**
 * Optional conditional section inside the shared navigation tree.
 *
 * Use this only when content genuinely differs by presentation. Ordinary
 * navigation content should not specify modeRendered.
 */
export function NavBarHeader({
    modeRendered = "both",
    children,
    ...props
}: NavBarHeaderProps) {
    const { mode, isOpen } = useNavBar();

    if (modeRendered !== "both" && modeRendered !== mode) {
        return null;
    }

    return (
        <div
            {...props}
            data-navigation-header=""
            data-view-mode={mode}
            data-open={isOpen}
        >
            {children}
        </div>
    );
}

NavBarHeader.displayName = "NavBarHeader";

export type NavButtonTrigger = "open" | "close" | "toggle";

export interface NavButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    trigger?: NavButtonTrigger;
}

export const NavButton = forwardRef<HTMLButtonElement, NavButtonProps>(
    function NavButton(
        {
            trigger = "toggle",
            className,
            onClick,
            children,
            type = "button",
            disabled,
            ...props
        },
        forwardedRef,
    ) {
        const { open, close, toggle, mode, isOpen } = useNavBar();

        const localRef = useRef<HTMLButtonElement | null>(null);

        const setRefs = useCallback(
            (element: HTMLButtonElement | null) => {
                localRef.current = element;

                if (typeof forwardedRef === "function") {
                    forwardedRef(element);
                    return;
                }

                if (forwardedRef) {
                    forwardedRef.current = element;
                }
            },
            [forwardedRef],
        );

        const handleClick = useCallback(
            (event: MouseEvent<HTMLButtonElement>) => {
                onClick?.(event);

                if (event.defaultPrevented || disabled) {
                    return;
                }

                switch (trigger) {
                    case "open":
                        open();
                        break;

                    case "close":
                        close();
                        break;

                    case "toggle":
                        localRef.current?.blur();
                        toggle();
                        break;
                }
            },
            [onClick, disabled, trigger, open, close, toggle],
        );

        return (
            <button
                {...props}
                ref={setRefs}
                type={type}
                disabled={disabled}
                onClick={handleClick}
                className={cn(
                    "cursor-pointer select-none disabled:cursor-not-allowed",
                    className,
                )}
                aria-expanded={
                    trigger === "toggle" || trigger === "open"
                        ? isOpen
                        : undefined
                }
                data-navigation-button=""
                data-trigger={trigger}
                data-view-mode={mode}
                data-open={isOpen}
            >
                {children}
            </button>
        );
    },
);

NavButton.displayName = "NavButton";

export interface NavItemProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;

    /**
     * Unique throughout the mounted navigation tree.
     */
    navId: string;

    /**
     * Route used for active-item matching.
     */
    to: To;

    /**
     * Require an exact query-string match in addition to the pathname.
     *
     * @default false
     */
    requireQuery?: boolean;

    /**
     * Require an exact hash match in addition to the pathname.
     *
     * @default false
     */
    requireHash?: boolean;

    /**
     * Controls whether selecting the item closes mobile navigation.
     *
     * @default true
     */
    closeOnMobileSelect?: boolean;
}

/**
 * Registers an item for active-route detection.
 *
 * This component does not perform routing. Put the router's Link or anchor
 * inside NavItem. Navigation infrastructure should not secretly impersonate
 * the application's router.
 */
export const NavItem = forwardRef<HTMLDivElement, NavItemProps>(
    function NavItem(
        {
            children,
            navId,
            to,
            requireQuery = false,
            requireHash = false,
            closeOnMobileSelect = true,
            onClick,
            ...props
        },
        ref,
    ) {
        const { close, mode, isOpen, activeNavItemId, registerNavItem } =
            useNavBar();

        const href = useMemo(
            () => resolveTo(to),
            [
                typeof to === "string" ? to : to.pathname,
                typeof to === "string" ? undefined : to.search,
                typeof to === "string" ? undefined : to.hash,
            ],
        );

        const registration = useMemo<NavItemRegistration>(
            () => ({
                id: navId,
                href,
                requireQuery,
                requireHash,
            }),
            [navId, href, requireQuery, requireHash],
        );

        useEffect(() => {
            return registerNavItem(registration);
        }, [registerNavItem, registration]);

        const handleClick = useCallback(
            (event: MouseEvent<HTMLDivElement>) => {
                onClick?.(event);

                if (mode === "mobile" && closeOnMobileSelect) {
                    close();
                }
            },
            [onClick, mode, closeOnMobileSelect, close],
        );

        const isActive = activeNavItemId === navId;

        return (
            <div
                {...props}
                ref={ref}
                onClick={handleClick}
                data-navigation-item=""
                data-nav-id={navId}
                data-active={isActive}
                data-open={isOpen}
                data-view-mode={mode}
            >
                {children}
            </div>
        );
    },
);

NavItem.displayName = "NavItem";
