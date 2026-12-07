// @docs-page
"use client";

import { ChevronDown } from "lucide-react";
import {
    Children,
    cloneElement,
    isValidElement,
    useEffect,
    useEffectEvent,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type ComponentProps,
    type CSSProperties,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
    type RefObject,
} from "react";

import { cn } from "@/lib/tools/cn.tools";
import { matchMediaSafe } from "@/lib/tools/matchMedia.tools";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";
import { Slot } from "@/components/ui/slot/slot.components";
import {
    Accordion,
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionTrigger,
    type AccordionHeaderProps,
} from "@/components/ui/accordion/accordion.components";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
    usePopover,
} from "@/components/ui/popover/popover.components";
import { lockBodyScroll } from "@/lib/tools/scrollLock.tools";
import { useControllableState } from "@/hooks/useControllableState.hooks";
import {
    NAV_DESKTOP_QUERY,
    NavGroupContext,
    isHrefActive,
    useNavBar,
    useNavGroup,
    useNavItem,
} from "@/components/ui/navigationBar/navigationBar.contexts";

/* -------------------------------------------------------------------------- */
/*  Layout                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Flex row that holds the <NavBar> beside your <NavMain>.
 *
 * Style hook: `data-slot="navigation-bar-layout"`.
 */
export function NavLayout({ className, ...props }: ComponentProps<"div">) {
    return (
        <div
            data-slot="navigation-bar-layout"
            {...props}
            className={cn("flex flex-row", className)}
        />
    );
}

NavLayout.displayName = "NavLayout";

/**
 * The page's <main> landmark. It takes the width the <NavBar> leaves.
 *
 * Style hook: `data-slot="navigation-bar-main"`.
 */
export function NavMain({ className, ...props }: ComponentProps<"main">) {
    return <main data-slot="navigation-bar-main" {...props} className={cn("min-w-0 flex-1", className)} />;
}

NavMain.displayName = "NavMain";

/* -------------------------------------------------------------------------- */
/*  NavBar                                                                    */
/* -------------------------------------------------------------------------- */

const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Crossing the `md` breakpoint swaps the whole layout (off-canvas fixed drawer
 * <-> in-flow sticky sidebar). Without this, the CSS transition on `translate`
 * and `width` would animate that swap: the sidebar visibly slides away and
 * stretches as the window shrinks. Transitions are for the user opening and
 * closing the navigation, not for resizing the window.
 *
 * It listens to the same media query as the layout, so it runs in the same
 * frame, before the browser computes the new styles. `data-snap` turns the
 * transition off until two frames after the change.
 */
function useSnapOnBreakpoint(ref: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const nav = ref.current;
        if (!nav) return;

        const query = matchMediaSafe(NAV_DESKTOP_QUERY);
        if (!query) return;

        let frame = 0;

        const snap = () => {
            cancelAnimationFrame(frame);
            nav.setAttribute("data-snap", "");

            frame = requestAnimationFrame(() => {
                frame = requestAnimationFrame(() => nav.removeAttribute("data-snap"));
            });
        };

        query.addEventListener("change", snap);

        return () => {
            query.removeEventListener("change", snap);
            cancelAnimationFrame(frame);
            nav.removeAttribute("data-snap");
        };
    }, [ref]);
}

export interface NavBarProps extends ComponentProps<"nav"> {
    /** Accessible name of the navigation landmark. @default "Main" */
    label?: string;

    /** Desktop width when expanded. Any CSS length. @default "12rem" */
    width?: string;

    /** Desktop width when collapsed to icons. Any CSS length. @default "3.75rem" */
    collapsedWidth?: string;

    /**
     * Padding between the nav's edge and its items. Any CSS length. Use this
     * rather than a padding class in `contentClassName`: the icons are placed
     * from it, so they sit centred in the collapsed rail. (The icon column is
     * the collapsed width minus twice this: if your styling gives the nav a
     * border, take its width off by setting `--nav-icon-cell` in `style`.)
     *
     * @default "0.5rem"
     */
    padding?: string;

    /**
     * Space reserved above the nav, normally your sticky header's height.
     * Any CSS length, including `var(--header-height)`. Plain CSS, so it works
     * on the server and never shifts after hydration.
     *
     * @default "0px"
     */
    top?: string;

    /**
     * A floating panel instead of an edge-to-edge bar: set in from the window
     * edges and from the header by `inset`, in the mobile drawer too. Its look
     * (rounded corners, border, shadow) is yours: `data-floating` is on the nav.
     *
     * @default false
     */
    floating?: boolean;

    /** Floating only: the gap to the window edges and to `top`. Any CSS length. @default "0.5rem" */
    inset?: string;

    /**
     * Mobile drawer only: where its top edge sits.
     * - `"header"`: below the header (at `top`), so the header stays visible.
     * - `"page"`: at the very top of the page, covering the header. Put a
     *   `<NavBarToggle action="close">` inside the drawer, since the header's
     *   toggle is then covered.
     *
     * The desktop sidebar always sits below `top`.
     *
     * @default "header"
     */
    mobileTop?: "header" | "page";

    /** Classes for the inner wrapper around your children (gap, ...). Its padding is `padding`. */
    contentClassName?: string;
}

/**
 * One navigation tree, two presentations, chosen by CSS alone.
 *
 * - below `md`: an off-canvas drawer with a backdrop (a scrim)
 * - `md` and up: a sticky sidebar that collapses to an icon rail
 *
 * Because it is the same DOM in both, your children are authored once, never
 * remount when the window is resized, and render identically on the server.
 *
 * Mobile uses the disclosure pattern (button + `aria-expanded`), not a modal:
 * Escape closes it, focus moves in and returns to the trigger, background
 * scroll is locked, and it is `inert` while closed. If you need a true
 * focus-trapping modal, use <Drawer> instead.
 *
 * Unstyled: it only places itself (the off-canvas drawer, the sticky sidebar, the icon rail, scrolling) and
 * leaves colours, spacing, the width of the mobile drawer and transitions to you. Style hooks: `data-slot`
 * (`navigation-bar` on the `<nav>`, `navigation-bar-content` inside it, `navigation-bar-scrim` behind the mobile
 * drawer, and the parts below), `data-expanded` (the desktop sidebar is wide, not collapsed), `data-mobile-open`
 * (also on the scrim), `data-floating`, and `data-snap` while the window crosses the `md` breakpoint (it turns
 * transitions off, so the layout swap doesn't animate). The `<nav>` carries the CSS variables `--nav-width` (its
 * current desktop width), `--nav-top`, `--nav-inset`, `--nav-pad` and `--nav-icon-cell`.
 *
 * @example
 * <NavBar top="3.5rem" label="Main">
 *   <NavItem href="/" exact icon={<Home />}>Home</NavItem>
 *   <NavItem href="/billing" icon={<CreditCard />}>Billing</NavItem>
 * </NavBar>
 *
 * @example
 * // A floating panel whose mobile drawer covers the header
 * <NavBar top="3.5rem" floating mobileTop="page">
 *   <NavBarSection only="mobile">
 *     <NavBarToggle action="close" aria-label="Close navigation"><X /></NavBarToggle>
 *   </NavBarSection>
 *   ...
 * </NavBar>
 */
export function NavBar({
    label = "Main",
    width = "12rem",
    collapsedWidth = "3.75rem",
    padding = "0.5rem",
    top = "0px",
    floating = false,
    inset = "0.5rem",
    mobileTop = "header",
    contentClassName,
    className,
    style,
    children,
    ref,
    ...props
}: NavBarProps) {
    const { navId, isDesktop, desktopExpanded, mobileOpen, close } =
        useNavBar();

    const navRef = useRef<HTMLElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    useSnapOnBreakpoint(navRef);

    const setRef = useMemo(() => mergeRefs<HTMLElement>(navRef, ref), [ref]);

    // Effect Event: always calls the latest `close` without re-running the
    // effect below (which would steal and restore focus on every render).
    const onEscape = useEffectEvent(() => close());

    useEffect(() => {
        if (!mobileOpen) return;

        const trigger =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;

        const unlockScroll = lockBodyScroll();

        contentRef.current
            ?.querySelector<HTMLElement>(FOCUSABLE)
            ?.focus({ preventScroll: true });

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;

            // A popover or dropdown inside the drawer takes Escape first, and so
            // does a dialog opened from it: one Escape closes one layer.
            if (document.querySelector("dialog[open]")) return;

            onEscape();
        };
        document.addEventListener("keydown", onKeyDown);

        return () => {
            unlockScroll();
            document.removeEventListener("keydown", onKeyDown);
            if (trigger?.isConnected) trigger.focus();
        };
    }, [mobileOpen]);

    // Over the header, the drawer needs a higher layer than the header's.
    const overHeader = mobileTop === "page";

    const cssVars = {
        "--nav-top": top,
        "--nav-drawer-top": overHeader ? "0px" : top,
        "--nav-inset": floating ? inset : "0px",
        "--nav-width": desktopExpanded ? width : collapsedWidth,
        "--nav-pad": padding,
        // The icon column is as wide as the collapsed rail's inside. Icons sit
        // centred in it, so they are already in their rail position when
        // expanded, and never have to move when the width changes.
        "--nav-icon-cell": `calc(${collapsedWidth} - 2 * ${padding})`,
    } as CSSProperties;

    return (
        <>
            <nav
                data-slot="navigation-bar"
                {...props}
                ref={setRef}
                id={navId}
                aria-label={label}
                // Off-screen on mobile when closed: keep it out of tab order
                // and the accessibility tree.
                inert={!isDesktop && !mobileOpen}
                data-expanded={desktopExpanded}
                data-mobile-open={mobileOpen}
                data-floating={floating}
                style={{ ...cssVars, ...style }}
                className={cn(
                    "group/nav",
                    // mobile: off-canvas drawer. `--nav-inset` is 0 unless floating.
                    "fixed top-[calc(var(--nav-drawer-top)+var(--nav-inset))] bottom-(--nav-inset) left-(--nav-inset) translate-x-[calc(-100%-var(--nav-inset))]",
                    overHeader ? "z-[70]" : "z-40",
                    "data-[mobile-open=true]:translate-x-0",
                    // desktop: sticky sidebar, always below `top`
                    "md:sticky md:top-[calc(var(--nav-top)+var(--nav-inset))] md:bottom-auto md:left-auto md:z-auto md:m-(--nav-inset) md:h-[calc(100dvh-var(--nav-top)-2*var(--nav-inset))] md:w-(--nav-width) md:shrink-0 md:translate-x-0 md:self-start",
                    // It scrolls by itself when its links outgrow it, and the page behind
                    // never moves. The scrollbar keeps its space, so opening a group
                    // doesn't shift the links, and is hidden on the icon rail, where it
                    // would take a slice of the icons' column. Scrolling by wheel, touch
                    // and keyboard still works there. `scroll-py` keeps a focused link
                    // clear of the edge.
                    "overflow-x-hidden overflow-y-auto overscroll-contain scroll-py-(--nav-pad) [scrollbar-gutter:stable] md:data-[expanded=false]:[scrollbar-width:none]",
                    // Set while the window crosses the `md` breakpoint (see above).
                    "data-snap:transition-none",
                    className,
                )}
            >
                <div
                    data-slot="navigation-bar-content"
                    ref={contentRef}
                    className={cn("p-(--nav-pad)", contentClassName)}
                >
                    {children}
                </div>
            </nav>

            {/* Mobile-only scrim. Click-to-close is a pointer convenience;
                keyboard users have Escape and the toggle button. */}
            <div
                data-slot="navigation-bar-scrim"
                role="presentation"
                aria-hidden="true"
                onClick={close}
                data-mobile-open={mobileOpen}
                style={cssVars}
                className={cn(
                    "pointer-events-none fixed inset-x-0 top-(--nav-drawer-top) bottom-0 data-[mobile-open=true]:pointer-events-auto md:hidden",
                    overHeader ? "z-[65]" : "z-30",
                )}
            />
        </>
    );
}

NavBar.displayName = "NavBar";

/* -------------------------------------------------------------------------- */
/*  NavBarToggle                                                              */
/* -------------------------------------------------------------------------- */

export interface NavBarToggleProps extends ComponentProps<"button"> {
    /** What a click does. @default "toggle" */
    action?: "toggle" | "open" | "close";
}

/**
 * Button that controls the navigation. Wires up `aria-expanded` and
 * `aria-controls` for you. Icon-only? Give it an `aria-label`. Style hook:
 * `data-slot="navigation-bar-toggle"`.
 *
 * @example
 * <NavBarToggle aria-label="Toggle navigation"><Menu /></NavBarToggle>
 * <NavBarToggle action="close" aria-label="Close navigation"><X /></NavBarToggle>
 */
export function NavBarToggle({
    action = "toggle",
    type = "button",
    onClick,
    ...props
}: NavBarToggleProps) {
    const { navId, isOpen, open, close, toggle } = useNavBar();

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;

        if (action === "open") open();
        else if (action === "close") close();
        else toggle();
    };

    return (
        <button
            data-slot="navigation-bar-toggle"
            {...props}
            type={type}
            aria-controls={navId}
            aria-expanded={action === "close" ? undefined : isOpen}
            onClick={handleClick}
        />
    );
}

NavBarToggle.displayName = "NavBarToggle";

/* -------------------------------------------------------------------------- */
/*  NavBarSection                                                             */
/* -------------------------------------------------------------------------- */

export interface NavBarSectionProps extends ComponentProps<"div"> {
    /**
     * Render only in one presentation. Pure CSS, so the server and client
     * agree and nothing flashes.
     */
    only?: "mobile" | "desktop";

    /** Hide when the desktop sidebar is collapsed to its icon rail. */
    hideWhenCollapsed?: boolean;
}

/**
 * Optional wrapper for content that should differ by presentation, e.g. a logo
 * block that only exists in the mobile drawer.
 *
 * @example
 * <NavBarSection only="mobile">Logo + close button</NavBarSection>
 * <NavBarSection hideWhenCollapsed>Workspace name</NavBarSection>
 *
 * Style hook: `data-slot="navigation-bar-section"`.
 */
export function NavBarSection({
    only,
    hideWhenCollapsed = false,
    className,
    ...props
}: NavBarSectionProps) {
    return (
        <div
            data-slot="navigation-bar-section"
            {...props}
            className={cn(
                only === "mobile" && "md:hidden",
                only === "desktop" && "max-md:hidden",
                hideWhenCollapsed && "md:group-data-[expanded=false]/nav:hidden",
                className,
            )}
        />
    );
}

NavBarSection.displayName = "NavBarSection";

/* -------------------------------------------------------------------------- */
/*  NavGroup                                                                  */
/* -------------------------------------------------------------------------- */

export interface NavGroupProps
    extends Omit<ComponentProps<"div">, "title" | "defaultValue"> {
    /**
     * The group's name. It is the button's text, and on the icon rail, where
     * only the icon shows, its tooltip and accessible name.
     */
    label: string;

    /**
     * Icon beside the label. It keeps its place when the sidebar collapses,
     * and is what opens the group's popover there. Give one: without it the
     * rail shows only an arrow.
     */
    icon?: ReactNode;

    /** Controlled open state. Leave it out and the group keeps it itself. */
    open?: boolean;

    /**
     * Whether it starts open, when uncontrolled. A group that holds the
     * current page (see `base`) is always open when it first shows.
     *
     * @default false
     */
    defaultOpen?: boolean;

    /** Called when the user opens or closes the group, or when navigating into it opens it. */
    onOpenChange?: (open: boolean) => void;

    /**
     * The route this group's links live under, for example `"/components"`.
     * It is how the group knows the current page is one of its own: it starts
     * open when the page is under `base`, even in the server-rendered HTML, and
     * opens by itself when you navigate into it from somewhere else. Closing it
     * by hand sticks until then. On the icon rail it marks the group's icon
     * when the current page is one of its own.
     *
     * Without `base` the group never opens by itself.
     */
    base?: string;

    /**
     * Which heading level the group's button sits in (an `<h3>` by default), so
     * the group fits the page's outline. An <Accordion> keeps each trigger in a
     * heading so a screen reader can find it.
     *
     * @default 3
     */
    headingLevel?: AccordionHeaderProps["level"];

    /** Classes for the button. */
    headerClassName?: string;

    /**
     * Classes for the box around the links. Style the indent here: the links
     * inside have a narrower icon column of their own (`--nav-icon-cell`, 2rem).
     */
    contentClassName?: string;
}

/** The one item of the <Accordion> that each group is. */
const GROUP = "group";

/** The group's trigger on the sidebar and on the icon rail: a full-width row of icon, label and arrow. */
const GROUP_BUTTON = "flex w-full items-center";

/**
 * A section of links that opens and closes. Put it where you would put a
 * <NavItem>.
 *
 * It is an <Accordion> of one item (so a <Collapsible> underneath): the button
 * is an <AccordionTrigger> in a heading, the links are its <AccordionContent>,
 * and they slide open.
 *
 * - On the sidebar the links open under the button. The sidebar scrolls when
 *   the open groups outgrow it, and the link of the page you are on scrolls
 *   into view by itself.
 * - On the icon rail the button is only its icon, and the links are in a
 *   <Popover> beside it, opened by a click. Choosing a link closes it.
 * - A closed group renders none of its links.
 *
 * Style hooks: `data-slot` (`navigation-bar-group` on the root, `navigation-bar-group-item`,
 * `navigation-bar-group-trigger` on the button, `navigation-bar-group-icon`, `navigation-bar-group-label`,
 * `navigation-bar-group-chevron`, `navigation-bar-group-content` for the part that slides and
 * `navigation-bar-group-links` for the box around the links; on the icon rail the links are in a
 * `navigation-bar-flyout` with a `navigation-bar-flyout-title` and `navigation-bar-flyout-links`). The slots of the
 * <Accordion> and <Popover> parts are on them too, so select with `~=`. State: `data-state="open|closed"` and
 * `data-here` (the current page is in the group) on the button, `data-has-icon` on it.
 *
 * @example
 * <NavGroup label="Components" icon={<Boxes />} base="/components">
 *     <NavItem href="/components/tabs" icon={<Tabs />}>Tabs</NavItem>
 *     <NavItem href="/components/toast" icon={<Bell />}>Toast</NavItem>
 * </NavGroup>
 */
export function NavGroup({
    label,
    icon,
    open: openProp,
    defaultOpen,
    onOpenChange,
    base,
    headingLevel,
    headerClassName,
    contentClassName,
    className,
    children,
    ...props
}: NavGroupProps) {
    const { location, isDesktop, desktopExpanded } = useNavBar();

    const here = base !== undefined && isHrefActive(location, base);

    const [open, setOpen] = useControllableState({
        value: openProp,
        defaultValue: defaultOpen ?? here,
        onChange: onOpenChange,
    });

    // Only a click slides it. Opening because you navigated here must not: the
    // link would still be on its way when it scrolls itself into view.
    const [byHand, setByHand] = useState(false);

    // Navigating into the group shows it. In a layout effect, so it is open
    // before the browser paints. It reacts to *entering* `base`, not to every
    // page inside it, so a group closed by hand stays closed while you move
    // around in it.
    useLayoutEffect(() => {
        if (!here) return;

        setByHand(false);
        setOpen(true);
    }, [here, setOpen]);

    const rail = isDesktop && !desktopExpanded;

    // The same button on both: the icon, the label and the arrow. On the rail
    // the classes below hide the label and, when there is an icon, the arrow.
    const button = (
        <>
            {icon && (
                <span
                    data-slot="navigation-bar-group-icon"
                    aria-hidden="true"
                    className="flex w-(--nav-icon-cell) shrink-0 justify-center"
                >
                    {icon}
                </span>
            )}
            <span
                data-slot="navigation-bar-group-label"
                className="min-w-0 flex-1 md:group-data-[expanded=false]/nav:sr-only"
            >
                {label}
            </span>
            <ChevronDown
                data-slot="navigation-bar-group-chevron"
                aria-hidden="true"
                // The rail has room for the icon only.
                className={cn("shrink-0", icon && "md:group-data-[expanded=false]/nav:hidden")}
            />
        </>
    );

    const buttonClassName = cn(GROUP_BUTTON, headerClassName);

    if (rail) {
        return (
            <div data-slot="navigation-bar-group" {...props} className={className}>
                <Popover clickToOpen>
                    <PopoverTrigger
                        data-slot="popover-trigger navigation-bar-group-trigger"
                        title={label}
                        data-here={here}
                        data-has-icon={Boolean(icon)}
                        className={buttonClassName}
                    >
                        {button}
                    </PopoverTrigger>
                    <NavGroupPopover label={label}>{children}</NavGroupPopover>
                </Popover>
            </div>
        );
    }

    return (
        <Accordion
            data-slot="accordion navigation-bar-group"
            {...props}
            type="multiple"
            value={open ? [GROUP] : []}
            onValueChange={(next) => setOpen(next.includes(GROUP))}
            className={className}
        >
            <AccordionItem data-slot="collapsible accordion-item navigation-bar-group-item" value={GROUP}>
                <AccordionHeader level={headingLevel}>
                    <AccordionTrigger
                        data-slot="collapsible-trigger accordion-trigger navigation-bar-group-trigger"
                        data-here={here}
                        data-has-icon={Boolean(icon)}
                        onClick={() => setByHand(true)}
                        className={buttonClassName}
                    >
                        {button}
                    </AccordionTrigger>
                </AccordionHeader>

                <AccordionContent
                    data-slot="collapsible-content accordion-content navigation-bar-group-content"
                    role="group"
                    aria-label={label}
                    duration={byHand ? undefined : 0}
                >
                    <NavGroupContext value={OPEN_GROUP}>
                        {/* The links get a narrower icon column of their own, since
                            they no longer have to line up with the rail. */}
                        <div
                            data-slot="navigation-bar-group-links"
                            className={cn("[--nav-icon-cell:2rem]", contentClassName)}
                        >
                            {children}
                        </div>
                    </NavGroupContext>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}

NavGroup.displayName = "NavGroup";

const OPEN_GROUP = { open: true, popover: false };

/**
 * The links of a group on the icon rail, in the popover beside its icon. Its
 * own part so that it can read the popover and hand `close` to the links.
 */
function NavGroupPopover({ label, children }: { label: string; children: ReactNode }) {
    const { close } = usePopover();
    const group = useMemo(() => ({ open: true, popover: true, dismiss: close }), [close]);

    return (
        <PopoverContent
            data-slot="popover-content navigation-bar-flyout"
            side="right"
            align="start"
            aria-label={label}
            // The popover is not the rail: its links have room for their labels.
            className="[--nav-icon-cell:2.25rem]"
        >
            <p data-slot="navigation-bar-flyout-title" aria-hidden="true">
                {label}
            </p>
            <NavGroupContext value={group}>
                <div data-slot="navigation-bar-flyout-links">{children}</div>
            </NavGroupContext>
        </PopoverContent>
    );
}

/* -------------------------------------------------------------------------- */
/*  NavItem                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Scrolls the nav, and only the nav, so `el` is in view: centred when it was
 * out of sight, left alone when it is already showing. `scrollIntoView` would
 * also scroll the page, and the closed mobile drawer sideways.
 */
function revealInNav(el: HTMLElement) {
    const nav = el.closest("nav");
    if (!nav || nav.scrollHeight <= nav.clientHeight) return;

    const box = nav.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const top = box.top + nav.clientTop;

    if (rect.top >= top && rect.bottom <= top + nav.clientHeight) return;

    nav.scrollTop += rect.top + rect.height / 2 - (top + nav.clientHeight / 2);
}

export interface NavItemProps extends Omit<ComponentProps<"a">, "href"> {
    /**
     * Internal route. Used for active matching and, without `asChild`, as the
     * anchor's `href`. Include a query string to match it exactly.
     */
    href: string;

    /**
     * Label. Visually hidden, but still announced, when the sidebar is
     * collapsed. With `asChild`, pass your router link here instead.
     */
    children: ReactNode;

    /** Icon shown beside the label. Stays visible when collapsed. */
    icon?: ReactNode;

    /**
     * Active only on this exact pathname, not on its sub-routes.
     * Use it on a parent whose children also appear in the nav, e.g.
     * `/settings` next to `/settings/billing`.
     *
     * @default false
     */
    exact?: boolean;

    /**
     * Render your router's link instead of a plain `<a>`. Pass exactly one
     * link element as the child; its text becomes the label.
     *
     * @default false
     */
    asChild?: boolean;
}

/**
 * A navigation link that knows when it is the current page (`aria-current="page"`, `data-active`).
 * Closes the mobile drawer when selected. Works with any router (or none).
 *
 * When the nav is taller than the window, the link of the current page
 * scrolls into view by itself, once its <NavGroup> is open.
 *
 * Style hooks: `data-slot` (`navigation-bar-item` on the link, `navigation-bar-item-icon`,
 * `navigation-bar-item-label`), `data-active` (the current page), `data-has-icon`, and `data-in-flyout` (it is in
 * the popover of a group on the icon rail).
 *
 * @example
 * // No router: a plain <a href>
 * <NavItem href="/" exact icon={<Home />}>Home</NavItem>
 *
 * @example
 * // React Router. `href` is still needed, for active matching.
 * <NavItem href="/billing" icon={<CreditCard />} asChild>
 *     <Link to="/billing">Billing</Link>
 * </NavItem>
 *
 * @example
 * // Next.js
 * <NavItem href="/billing" icon={<CreditCard />} asChild>
 *     <NextLink href="/billing">Billing</NextLink>
 * </NavItem>
 */
export function NavItem({
    href,
    icon,
    exact = false,
    asChild = false,
    children,
    className,
    onClick,
    ref,
    ...props
}: NavItemProps) {
    const { isActive, isCollapsed, select } = useNavItem(href, { exact });
    const group = useNavGroup();

    // In a popover the link is not in the sidebar, so there is nothing to scroll to.
    const inPopover = group?.popover ?? false;
    const shown = group ? group.open && !inPopover : true;

    const elementRef = useRef<HTMLAnchorElement>(null);
    const setRef = useMemo(() => mergeRefs<HTMLAnchorElement>(elementRef, ref), [ref]);

    // Becoming the current page (or being it on the first render) asks to be
    // scrolled to. A link in a closed group has to wait until the group has
    // opened, and only that first time: opening the group by hand later must
    // not jump the list.
    const wanted = useRef(false);
    useEffect(() => {
        if (isActive) wanted.current = true;
    }, [isActive]);
    useEffect(() => {
        if (!wanted.current || !shown || !elementRef.current) return;
        wanted.current = false;
        revealInNav(elementRef.current);
    });

    let label: ReactNode = children;
    let child: ReactElement<{ children?: ReactNode }> | null = null;

    if (asChild) {
        const only = Children.only(children);

        if (!isValidElement<{ children?: ReactNode }>(only)) {
            throw new Error(
                "<NavItem asChild> requires exactly one link element as its child.",
            );
        }

        child = only;
        label = only.props.children;
    }

    const content = (
        <>
            {icon && (
                // A fixed-width cell, the icon centred in it: the icon's position
                // is the same expanded or collapsed, so resizing never moves it.
                <span
                    data-slot="navigation-bar-item-icon"
                    aria-hidden="true"
                    className="flex w-(--nav-icon-cell) shrink-0 justify-center"
                >
                    {icon}
                </span>
            )}
            <span
                data-slot="navigation-bar-item-label"
                className={!inPopover ? "md:group-data-[expanded=false]/nav:sr-only" : undefined}
            >
                {label}
            </span>
        </>
    );

    const linkProps = {
        "data-slot": "navigation-bar-item",
        ...props,
        ref: setRef,
        "aria-current": isActive ? ("page" as const) : undefined,
        "data-active": isActive,
        "data-has-icon": Boolean(icon),
        "data-in-flyout": inPopover,
        // Native tooltip on the icon rail. Only possible for plain-text labels.
        title: isCollapsed && !inPopover && typeof label === "string" ? label : undefined,
        onClick: (event: MouseEvent<HTMLAnchorElement>) => {
            onClick?.(event);
            select();
            // The popover of a group on the icon rail has done its job.
            group?.dismiss?.();
        },
        className: cn("flex items-center", className),
    };

    if (child) {
        return <Slot {...linkProps}>{cloneElement(child, undefined, content)}</Slot>;
    }

    return (
        <a {...linkProps} href={href}>
            {content}
        </a>
    );
}

NavItem.displayName = "NavItem";
