"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
    type RefCallback,
} from "react";

import useWindowSize from "@/hooks/useWindowSize.hooks";

export type NavBarMode = "mobile" | "desktop";

export interface NavItemRegistration {
    id: string;
    href: string;
    requireQuery?: boolean;
    requireHash?: boolean;
}

interface ParsedPath {
    pathname: string;
    search: string;
    hash: string;
}

interface NavBarContextValue {
    isOpen: boolean;
    mode: NavBarMode;

    activeNavItemId: string;

    headerHeightPx: number;
    headerRef: RefCallback<HTMLElement>;

    open: () => void;
    close: () => void;
    toggle: () => void;
    setIsOpen: (isOpen: boolean) => void;

    registerNavItem: (item: NavItemRegistration) => () => void;
}

export interface NavBarProviderProps {
    children: ReactNode;
    currentPath: string;

    /**
     * Width below which navigation uses the mobile drawer.
     *
     * @default 768
     */
    mobileBreakpointPx?: number;

    /**
     * Desktop navigation starts expanded at or above this width.
     *
     * Between mobileBreakpointPx and expandedBreakpointPx, desktop navigation
     * starts collapsed.
     *
     * @default 1024
     */
    expandedBreakpointPx?: number;
}

const NavBarContext = createContext<NavBarContextValue | null>(null);

function normalizePathname(pathname: string): string {
    if (!pathname) return "/";

    const withLeadingSlash = pathname.startsWith("/")
        ? pathname
        : `/${pathname}`;

    if (withLeadingSlash.length === 1) return withLeadingSlash;

    return withLeadingSlash.replace(/\/+$/, "");
}

function parsePath(path: string): ParsedPath {
    const hashIndex = path.indexOf("#");
    const hash = hashIndex >= 0 ? path.slice(hashIndex) : "";
    const withoutHash = hashIndex >= 0 ? path.slice(0, hashIndex) : path;

    const searchIndex = withoutHash.indexOf("?");
    const search = searchIndex >= 0 ? withoutHash.slice(searchIndex) : "";
    const pathname =
        searchIndex >= 0 ? withoutHash.slice(0, searchIndex) : withoutHash;

    return {
        pathname: normalizePathname(pathname),
        search,
        hash,
    };
}

function pathnameMatches(
    currentPathname: string,
    itemPathname: string,
): boolean {
    if (itemPathname === "/") {
        return currentPathname === "/";
    }

    return (
        currentPathname === itemPathname ||
        currentPathname.startsWith(`${itemPathname}/`)
    );
}

function getActiveNavItemId(
    currentPath: string,
    registrations: Iterable<NavItemRegistration>,
): string {
    const current = parsePath(currentPath);

    let bestMatch:
        | {
              id: string;
              score: number;
          }
        | undefined;

    for (const item of registrations) {
        const target = parsePath(item.href);

        if (!pathnameMatches(current.pathname, target.pathname)) {
            continue;
        }

        if (item.requireQuery && current.search !== target.search) {
            continue;
        }

        if (item.requireHash && current.hash !== target.hash) {
            continue;
        }

        /*
         * Path length provides the primary specificity score.
         * Query and hash requirements make otherwise-equal routes more specific.
         */
        const score =
            target.pathname.length +
            (item.requireQuery ? 1_000 : 0) +
            (item.requireHash ? 2_000 : 0);

        if (!bestMatch || score > bestMatch.score) {
            bestMatch = {
                id: item.id,
                score,
            };
        }
    }

    return bestMatch?.id ?? "";
}

export function NavBarProvider({
    children,
    currentPath,
    mobileBreakpointPx = 768,
    expandedBreakpointPx = 1024,
}: NavBarProviderProps) {
    const { wSize: width } = useWindowSize({
        selector: (size) => size.width,
    });

    /*
     * Keep mobile and desktop expansion state independent.
     *
     * Closing the mobile drawer must not destroy the user's desktop sidebar
     * preference. Those are separate presentation states.
     */
    const [mobileOpen, setMobileOpen] = useState(false);
    const [desktopOpen, setDesktopOpen] = useState(false);

    /*
     * Start in mobile mode for deterministic server and hydration output.
     * The measured viewport updates this after mounting.
     */
    const [mode, setMode] = useState<NavBarMode>("mobile");
    const previousModeRef = useRef<NavBarMode>("mobile");

    const [headerElement, setHeaderElement] = useState<HTMLElement | null>(
        null,
    );
    const [headerHeightPx, setHeaderHeightPx] = useState(0);

    const registrationsRef = useRef(new Map<string, NavItemRegistration>());

    const [activeNavItemId, setActiveNavItemId] = useState("");

    const isOpen = mode === "mobile" ? mobileOpen : desktopOpen;

    const updateActiveItem = useCallback((path: string) => {
        setActiveNavItemId(
            getActiveNavItemId(path, registrationsRef.current.values()),
        );
    }, []);

    const setIsOpen = useCallback(
        (nextOpen: boolean) => {
            if (mode === "mobile") {
                setMobileOpen(nextOpen);
                return;
            }

            setDesktopOpen(nextOpen);
        },
        [mode],
    );

    const open = useCallback(() => {
        setIsOpen(true);
    }, [setIsOpen]);

    const close = useCallback(() => {
        setIsOpen(false);
    }, [setIsOpen]);

    const toggle = useCallback(() => {
        if (mode === "mobile") {
            setMobileOpen((current) => !current);
            return;
        }

        setDesktopOpen((current) => !current);
    }, [mode]);

    const headerRef = useCallback<RefCallback<HTMLElement>>((element) => {
        setHeaderElement(element);
    }, []);

    const registerNavItem = useCallback(
        (item: NavItemRegistration) => {
            const existing = registrationsRef.current.get(item.id);

            if (
                process.env.NODE_ENV !== "production" &&
                existing &&
                existing !== item
            ) {
                throw new Error(
                    `Duplicate navigation item id "${item.id}". ` +
                        "Every NavItem must have a unique navId.",
                );
            }

            registrationsRef.current.set(item.id, item);
            updateActiveItem(currentPath);

            return () => {
                const registered = registrationsRef.current.get(item.id);

                /*
                 * Avoid deleting a newer registration if an older component
                 * with the same ID happens to clean up afterward.
                 */
                if (registered !== item) return;

                registrationsRef.current.delete(item.id);
                updateActiveItem(currentPath);
            };
        },
        [currentPath, updateActiveItem],
    );

    useEffect(() => {
        updateActiveItem(currentPath);
    }, [currentPath, updateActiveItem]);

    useEffect(() => {
        if (!headerElement) {
            setHeaderHeightPx(0);
            return;
        }

        const measure = () => {
            const nextHeight = headerElement.getBoundingClientRect().height;

            setHeaderHeightPx((currentHeight) =>
                currentHeight === nextHeight ? currentHeight : nextHeight,
            );
        };

        measure();

        const observer = new ResizeObserver(measure);
        observer.observe(headerElement);

        return () => {
            observer.disconnect();
        };
    }, [headerElement]);

    useEffect(() => {
        if (width <= 0) return;

        const nextMode: NavBarMode =
            width < mobileBreakpointPx ? "mobile" : "desktop";

        const previousMode = previousModeRef.current;

        if (nextMode !== previousMode) {
            previousModeRef.current = nextMode;
            setMode(nextMode);

            /*
             * A drawer must never remain open after switching to desktop.
             * Its state is presentation-specific.
             */
            if (previousMode === "mobile") {
                setMobileOpen(false);
            }
        }

        /*
         * Initialize the desktop sidebar from the large breakpoint when
         * crossing into desktop mode. Do not repeatedly override user input
         * during ordinary desktop resize events.
         */
        if (nextMode === "desktop" && previousMode !== "desktop") {
            setDesktopOpen(width >= expandedBreakpointPx);
        }
    }, [width, mobileBreakpointPx, expandedBreakpointPx]);

    const value = useMemo<NavBarContextValue>(
        () => ({
            isOpen,
            mode,
            activeNavItemId,
            headerHeightPx,
            headerRef,
            open,
            close,
            toggle,
            setIsOpen,
            registerNavItem,
        }),
        [
            isOpen,
            mode,
            activeNavItemId,
            headerHeightPx,
            headerRef,
            open,
            close,
            toggle,
            setIsOpen,
            registerNavItem,
        ],
    );

    return (
        <NavBarContext.Provider value={value}>
            {children}
        </NavBarContext.Provider>
    );
}

NavBarProvider.displayName = "NavBarProvider";

export function useNavBar(): NavBarContextValue {
    const context = useContext(NavBarContext);

    if (!context) {
        throw new Error("useNavBar must be used within a NavBarProvider.");
    }

    return context;
}
