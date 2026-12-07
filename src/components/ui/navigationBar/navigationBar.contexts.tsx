"use client";

import {
    createContext,
    use,
    useCallback,
    useId,
    useInsertionEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { useMediaQuery } from "@/hooks/useMediaQuery.hooks";

/**
 * Viewport query that separates "desktop sidebar" from "mobile drawer".
 *
 * The *layout* is pure CSS (Tailwind's `md:` variant), so no JavaScript decides
 * what is on screen and there is no hydration flash. This query only tells the
 * JS side (ARIA, what `toggle()` does) which presentation is active, and it
 * MUST stay in sync with `md`. Tailwind's default is 48rem. If you override
 * `--breakpoint-md` in your theme, change this too.
 */
export const NAV_DESKTOP_QUERY = "(min-width: 48rem)";

/** Default for `expandAt`: Tailwind's `lg`. */
export const NAV_DEFAULT_EXPAND_AT = "64rem";

/* -------------------------------------------------------------------------- */
/*  Route matching                                                            */
/* -------------------------------------------------------------------------- */

export interface NavLocation {
    pathname: string;
    search: string;
}

function normalizePathname(pathname: string): string {
    if (!pathname) return "/";
    const withSlash = pathname.startsWith("/") ? pathname : `/${pathname}`;
    return withSlash.length > 1 ? withSlash.replace(/\/+$/, "") || "/" : "/";
}

/** Splits "/a/b/?x=1#hash" into a normalized pathname and search. Hash is ignored. */
export function parseLocation(path: string): NavLocation {
    const hashAt = path.indexOf("#");
    const withoutHash = hashAt === -1 ? path : path.slice(0, hashAt);

    const queryAt = withoutHash.indexOf("?");
    if (queryAt === -1) {
        return { pathname: normalizePathname(withoutHash), search: "" };
    }

    return {
        pathname: normalizePathname(withoutHash.slice(0, queryAt)),
        search: withoutHash.slice(queryAt),
    };
}

/**
 * Is `href` the current page (or, unless `exact`, an ancestor of it)?
 *
 * - `"/"` only ever matches exactly `"/"`.
 * - If `href` has a query string it must match the current one exactly.
 * - External, protocol-relative, and hash-only hrefs are never active.
 */
export function isHrefActive(
    location: NavLocation,
    href: string,
    exact = false,
): boolean {
    if (!href.startsWith("/") || href.startsWith("//")) return false;

    const target = parseLocation(href);

    if (target.search && target.search !== location.search) return false;

    if (exact || target.pathname === "/") {
        return location.pathname === target.pathname;
    }

    return (
        location.pathname === target.pathname ||
        location.pathname.startsWith(`${target.pathname}/`)
    );
}

/* -------------------------------------------------------------------------- */
/*  Context                                                                   */
/* -------------------------------------------------------------------------- */

export interface NavBarContextValue {
    /** `id` of the <nav>, used for `aria-controls`. */
    navId: string;

    /** True at `md` and above (sidebar), false below (drawer). */
    isDesktop: boolean;

    /**
     * "Is the navigation showing?" in whichever presentation is active:
     * desktop → sidebar expanded, mobile → drawer open.
     */
    isOpen: boolean;

    /** Desktop sidebar state. Kept separate so closing the drawer never touches it. */
    desktopExpanded: boolean;

    /** Mobile drawer state. Always false on desktop. */
    mobileOpen: boolean;

    /** Parsed current route. */
    location: NavLocation;

    /** Expand the sidebar (desktop) or open the drawer (mobile). */
    open: () => void;

    /** Collapse the sidebar (desktop) or close the drawer (mobile). */
    close: () => void;

    toggle: () => void;
}

const NavBarContext = createContext<NavBarContextValue | null>(null);

export interface NavBarProviderProps {
    children: ReactNode;

    /**
     * Whether the desktop sidebar starts expanded. The mobile drawer always
     * starts closed.
     *
     * Leave it out to start from the window size: expanded at `expandAt` and
     * wider, collapsed to the icon rail below it.
     *
     * @default follows the window size (see `expandAt`)
     */
    defaultExpanded?: boolean;

    /**
     * The window width where the sidebar expands: at this width and wider it
     * opens, between `md` and this width it collapses to the icon rail. It
     * reacts as the window is resized, and the toggle button can still change
     * it by hand until the window next crosses this width.
     *
     * Any CSS length. Match your `lg` breakpoint if you changed it. Pass
     * `false` to turn this off, so only the toggle button changes the sidebar.
     *
     * @default "64rem"
     */
    expandAt?: string | false;

    /**
     * Remember whether the sidebar was open or on the icon rail the last time
     * the window was wide, and go back to that when it is wide again.
     *
     * Without it, every time the window grows past `expandAt` the sidebar
     * opens, so someone who chose the rail has to close it again after each
     * resize. With it, a rail stays a rail and an open sidebar stays open.
     * Only changes made while the window is at `expandAt` or wider count:
     * opening or closing it on a narrower window does not change what is
     * remembered. Until the window has been wide, what is remembered is
     * `defaultExpanded`, or open when that is left out.
     *
     * Does nothing when `expandAt` is `false`, since nothing resizes it then.
     * Pass `false` to open the sidebar at `expandAt` every time instead.
     *
     * @default true
     */
    rememberWide?: boolean;

    /**
     * Called when the user expands or collapses the sidebar with the toggle.
     * Persist it here. Not called for the automatic change at `expandAt`.
     */
    onExpandedChange?: (expanded: boolean) => void;

    /**
     * The current location, from whatever router you use. Required, so the
     * navigation never guesses and works in any framework.
     *
     * Pass the pathname. If any `<NavItem href>` includes a query string, pass
     * `pathname + search` instead so it can be matched exactly.
     *
     * @example
     * // React Router
     * <NavBarProvider path={useLocation().pathname}>
     * // Next.js (App Router)
     * <NavBarProvider path={usePathname()}>
     * // No router, plain <a> links (full page loads)
     * <NavBarProvider path={window.location.pathname}>
     */
    path: string;
}

/**
 * Owns navigation state. Mount it once, above both your header toggle and
 * your <NavBar>.
 *
 * @example
 * <NavBarProvider path={location.pathname}>
 *   <Header />
 *   <NavLayout>
 *     <NavBar>...</NavBar>
 *     <NavMain>{children}</NavMain>
 *   </NavLayout>
 * </NavBarProvider>
 */
export function NavBarProvider({
    children,
    defaultExpanded,
    expandAt = NAV_DEFAULT_EXPAND_AT,
    rememberWide = true,
    onExpandedChange,
    path: currentPath,
}: NavBarProviderProps) {

    const navId = useId();

    // Server and hydration assume desktop; React corrects it right after.
    // Nothing visual depends on this value (that's CSS), only ARIA and toggle().
    const isDesktop = useMediaQuery(NAV_DESKTOP_QUERY, true);

    // `(min-width: 0px)` is always true: the hook still runs when this is off.
    const autoExpand = expandAt !== false;
    const isWide = useMediaQuery(
        `(min-width: ${autoExpand ? expandAt : "0px"})`,
        true,
    );

    const [desktopExpanded, setDesktopExpanded] = useState(
        defaultExpanded ?? (autoExpand ? isWide : true),
    );
    const [mobileOpen, setMobileOpen] = useState(false);

    /*
     * Derived-state resets done during render (the pattern React recommends
     * over an effect: no extra paint with stale state):
     *  - navigating closes the drawer, including back/forward and redirects
     *  - a drawer can never stay open once the viewport grows to desktop
     */
    const [seenPath, setSeenPath] = useState(currentPath);
    if (seenPath !== currentPath) {
        setSeenPath(currentPath);
        setMobileOpen(false);
    }
    if (isDesktop && mobileOpen) {
        setMobileOpen(false);
    }

    // What the sidebar was the last time the window was wide: the toggle
    // writes it while `isWide`, and crossing back up reads it.
    const [wideExpanded, setWideExpanded] = useState(defaultExpanded ?? true);

    // Crossing `expandAt` re-applies the window's own choice, replacing a
    // manual toggle: the rail below it, and above it either what was chosen
    // the last time it was wide (`rememberWide`) or open. This is an automatic
    // change, not a preference, so it does not call `onExpandedChange`.
    const [seenWide, setSeenWide] = useState(isWide);
    if (seenWide !== isWide) {
        setSeenWide(isWide);
        if (autoExpand) {
            setDesktopExpanded(isWide ? (rememberWide ? wideExpanded : true) : false);
        }
    }

    const location = useMemo(() => parseLocation(currentPath), [currentPath]);

    // Read through a ref (synced before any layout effect runs) so an inline
    // `onExpandedChange` doesn't change `open`, `close` and `toggle` on every
    // render of the parent, which would re-render every NavItem with them.
    const onExpandedChangeRef = useRef(onExpandedChange);
    useInsertionEffect(() => {
        onExpandedChangeRef.current = onExpandedChange;
    });

    const setExpanded = useCallback(
        (next: boolean) => {
            setDesktopExpanded(next);
            if (isWide) setWideExpanded(next);
            onExpandedChangeRef.current?.(next);
        },
        [isWide],
    );

    const open = useCallback(() => {
        if (isDesktop) setExpanded(true);
        else setMobileOpen(true);
    }, [isDesktop, setExpanded]);

    const close = useCallback(() => {
        if (isDesktop) setExpanded(false);
        else setMobileOpen(false);
    }, [isDesktop, setExpanded]);

    const toggle = useCallback(() => {
        if (isDesktop) setExpanded(!desktopExpanded);
        else setMobileOpen((current) => !current);
    }, [isDesktop, desktopExpanded, setExpanded]);

    const value = useMemo<NavBarContextValue>(
        () => ({
            navId,
            isDesktop,
            isOpen: isDesktop ? desktopExpanded : mobileOpen,
            desktopExpanded,
            mobileOpen,
            location,
            open,
            close,
            toggle,
        }),
        [
            navId,
            isDesktop,
            desktopExpanded,
            mobileOpen,
            location,
            open,
            close,
            toggle,
        ],
    );

    return <NavBarContext value={value}>{children}</NavBarContext>;
}

NavBarProvider.displayName = "NavBarProvider";

/** Read and control navigation state from anywhere under <NavBarProvider>. */
export function useNavBar(): NavBarContextValue {
    const context = use(NavBarContext);

    if (!context) {
        throw new Error("useNavBar must be used within a <NavBarProvider>.");
    }

    return context;
}

export interface UseNavItemOptions {
    /** Match only this exact pathname, not its children. @default false */
    exact?: boolean;
}

/**
 * Active-state logic for a single nav link. <NavItem> uses this; reach for it
 * directly only if you need a custom link component.
 *
 * Call `select()` from the link's onClick so the mobile drawer closes.
 *
 * @example
 * const { isActive, select } = useNavItem("/billing");
 */
export function useNavItem(href: string, { exact = false }: UseNavItemOptions = {}) {
    const { location, isDesktop, desktopExpanded, close } = useNavBar();

    return {
        isActive: isHrefActive(location, href, exact),
        /** Desktop sidebar is collapsed to its icon rail. */
        isCollapsed: isDesktop && !desktopExpanded,
        select: () => {
            if (!isDesktop) close();
        },
    };
}

/* -------------------------------------------------------------------------- */
/*  Groups                                                                    */
/* -------------------------------------------------------------------------- */

export interface NavGroupContextValue {
    /** Is the group this link sits in showing its links? */
    open: boolean;

    /**
     * The links are in the popover of the icon rail, not under the group's
     * button. They show their labels there, and the sidebar does not scroll to
     * the one that is current.
     */
    popover: boolean;

    /** Close the popover. Only there is a popover to close; selecting a link calls it. */
    dismiss?: () => void;
}

/** Set by <NavGroup>. A link outside any group reads `null`. */
export const NavGroupContext = createContext<NavGroupContextValue | null>(null);

/**
 * The nearest <NavGroup>, or `null` outside one. <NavItem> reads it to wait
 * until its group is open before scrolling itself into view.
 */
export function useNavGroup(): NavGroupContextValue | null {
    return use(NavGroupContext);
}
