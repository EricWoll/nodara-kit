// @docs-page
"use client";

import {
    useLayoutEffect,
    useMemo,
    useRef,
    type ComponentProps,
    type CSSProperties,
    type ElementType,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
    type Ref,
    type SyntheticEvent,
} from "react";
import { ArrowRight, Check, ChevronDown, ChevronRight, Ellipsis } from "lucide-react";

import { cn } from "@/lib/tools/cn.tools";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";
import { Slot } from "@/components/ui/slot/slot.components";
import { useControllableState } from "@/hooks/useControllableState.hooks";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger, useDropdown } from "@/components/ui/dropdown/dropdown.components";
import { useBreadcrumbFit } from "@/components/ui/breadcrumb/breadcrumb.hooks";
import {
    useBreadcrumbDefaults,
    type BreadcrumbLabels,
    type BreadcrumbLinkRenderProps,
    type BreadcrumbRenderLink,
    type BreadcrumbSeparatorPreset,
} from "@/components/ui/breadcrumb/breadcrumb.contexts";
import {
    breadcrumbJsonLdString,
    type BreadcrumbItemData,
    type BreadcrumbSibling,
} from "@/components/ui/breadcrumb/breadcrumb.tools";

export type {
    BreadcrumbItemData,
    BreadcrumbSibling,
    BreadcrumbLabels,
    BreadcrumbLinkRenderProps,
    BreadcrumbRenderLink,
    BreadcrumbSeparatorPreset,
};

const warned = new Set<string>();

function warnOnce(message: string) {
    if (process.env.NODE_ENV === "production" || warned.has(message)) return;

    warned.add(message);
    console.warn(message);
}

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

/*
 * What the fit algorithm needs, and nothing else. The look (colours, gaps, padding, icon sizes, hover, focus, type
 * size) is the developer's: style the `data-slot`s below. Entry widths are measured in `em`, so whatever font size
 * the <nav> has, the trail scales with it.
 */
const ROOT_CLASSES = "block w-full min-w-0";

/*
 * Never overflows: entries shrink (ancestors four times faster than the
 * current page) and labels truncate. `data-measuring` is set for an instant by
 * the fit hook, which needs every entry at its natural width.
 */
const LIST_CLASSES =
    "flex min-w-0 flex-nowrap items-center data-expanded:flex-wrap [&[data-measuring]>li]:shrink-0";

const ITEM_CLASSES =
    "inline-flex min-w-[min(var(--bc-natural,0px),9em)] max-w-(--bc-item-max) shrink-4 items-center last:max-w-full last:min-w-0 last:shrink data-collapsed:hidden";

const LINK_SLOT = "breadcrumb-entry breadcrumb-link";

// A link, the current page and plain text: one row of icon and label that can shrink, so the label can truncate.
const ENTRY_CLASSES = "inline-flex min-w-0 items-center";

const SEPARATOR_CLASSES = "inline-flex shrink-0 items-center";

const ICON_CLASSES = "inline-flex shrink-0 items-center";

const LABEL_CLASSES = "min-w-[2.5ch] truncate";

// Never squeezed by the shrinking entries.
const SIBLINGS_TRIGGER_CLASSES = "shrink-0";

// A menu row's label truncates instead of widening the menu.
const MENU_ITEM_CLASSES = "min-w-0";

// A menu is a Dropdown: it keeps the dropdown's slots and adds ours.
const MENU_SLOT = "dropdown-content breadcrumb-menu";
const MENU_ITEM_SLOT = "dropdown-item breadcrumb-menu-item";

/* -------------------------------------------------------------------------- */
/*  Primitives                                                                */
/* -------------------------------------------------------------------------- */

export interface BreadcrumbListProps extends ComponentProps<"ol"> {}

/** The `<ol>`. Needed only when you compose the trail by hand. */
function BreadcrumbList({ className, ...props }: BreadcrumbListProps) {
    return <ol data-slot="breadcrumb-list" {...props} className={cn(LIST_CLASSES, className)} />;
}

BreadcrumbList.displayName = "Breadcrumb.List";

export interface BreadcrumbItemProps extends ComponentProps<"li"> {}

/** One `<li>`: a link or the current page, followed by its separator. */
function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps) {
    return <li data-slot="breadcrumb-item" {...props} className={cn(ITEM_CLASSES, className)} />;
}

BreadcrumbItem.displayName = "Breadcrumb.Item";

export interface BreadcrumbLinkProps extends ComponentProps<"a"> {
    /** Render your own element (e.g. your router's `<Link>`) instead of an `<a>`. */
    asChild?: boolean;
}

/**
 * A link to an ancestor page.
 *
 * @example
 * <Breadcrumb.Link href="/docs">Docs</Breadcrumb.Link>
 * <Breadcrumb.Link asChild><NextLink href="/docs">Docs</NextLink></Breadcrumb.Link>
 */
function BreadcrumbLink({ asChild = false, className, ref, children, ...props }: BreadcrumbLinkProps) {
    const shared = { "data-slot": LINK_SLOT, ...props, className: cn(ENTRY_CLASSES, className) };

    if (asChild) {
        return (
            <Slot {...shared} ref={ref as Ref<HTMLElement>}>
                {children}
            </Slot>
        );
    }

    return (
        <a {...shared} ref={ref}>
            {children}
        </a>
    );
}

BreadcrumbLink.displayName = "Breadcrumb.Link";

export interface BreadcrumbPageProps extends ComponentProps<"span"> {}

/**
 * The current page: text, not a link, announced as "current page" by screen
 * readers.
 */
function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps) {
    return (
        <span
            data-slot="breadcrumb-entry breadcrumb-page"
            role="link"
            aria-disabled="true"
            aria-current="page"
            {...props}
            className={cn(ENTRY_CLASSES, className)}
        />
    );
}

BreadcrumbPage.displayName = "Breadcrumb.Page";

export interface BreadcrumbSeparatorProps extends ComponentProps<"span"> {}

/**
 * The mark between two levels. Hidden from screen readers, which already
 * announce the list structure. Defaults to a chevron that flips in right-to-left
 * layouts.
 */
function BreadcrumbSeparator({ children, className, ...props }: BreadcrumbSeparatorProps) {
    return (
        <span
            data-slot="breadcrumb-separator"
            role="presentation"
            aria-hidden="true"
            {...props}
            className={cn(SEPARATOR_CLASSES, className)}
        >
            {children ?? <ChevronRight className="rtl:rotate-180" />}
        </span>
    );
}

BreadcrumbSeparator.displayName = "Breadcrumb.Separator";

export interface BreadcrumbEllipsisProps extends ComponentProps<"button"> {}

/**
 * The "…" button for hidden levels. It is a plain button: wrap it in a
 * `<Dropdown.Trigger asChild>` to list the hidden levels, or give it an
 * `onClick` to reveal them.
 *
 * @example
 * <Dropdown>
 *     <Dropdown.Trigger asChild><Breadcrumb.Ellipsis /></Dropdown.Trigger>
 *     <Dropdown.Content>...</Dropdown.Content>
 * </Dropdown>
 */
function BreadcrumbEllipsis({ children, ...props }: BreadcrumbEllipsisProps) {
    // `<Dropdown.Trigger asChild>` hands this button its own `data-slot`: keep both names.
    const outer = (props as { "data-slot"?: string })["data-slot"];

    return (
        <button
            type="button"
            aria-label="Show more levels"
            {...props}
            data-slot={outer ? `breadcrumb-ellipsis ${outer}` : "breadcrumb-ellipsis"}
        >
            {children ?? <Ellipsis aria-hidden="true" />}
        </button>
    );
}

BreadcrumbEllipsis.displayName = "Breadcrumb.Ellipsis";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function separatorContent(separator: BreadcrumbSeparatorPreset | ReactNode): ReactNode {
    switch (separator) {
        case "chevron":
            return <ChevronRight className="rtl:rotate-180" />;
        case "arrow":
            return <ArrowRight className="rtl:rotate-180" />;
        case "slash":
            return "/";
        case "dot":
            return "·";
        default:
            return separator;
    }
}

/** A truncated label shows its full text as a tooltip, an untruncated one shows none. */
function revealTruncation(event: SyntheticEvent<HTMLElement>) {
    const element = event.currentTarget;
    const label = element.querySelector<HTMLElement>("[data-bc-label]") ?? element;

    element.title = label.scrollWidth - label.clientWidth > 1 ? (label.textContent ?? "") : "";
}

function nameOf(item: BreadcrumbItemData): string {
    if (item.name) return item.name;
    if (typeof item.label === "string" || typeof item.label === "number") return String(item.label);
    return item.title ?? "";
}

function measureSignature(item: BreadcrumbItemData): string {
    return [
        item.key ?? "",
        item.href ?? "",
        typeof item.label === "string" || typeof item.label === "number" ? item.label : "",
        item.name ?? "",
        item.icon ? 1 : 0,
        item.hideLabel ? 1 : 0,
        item.siblings ? 1 : 0,
        item.href || item.onClick ? 1 : 0,
    ].join("|");
}

/**
 * A menu row that is a link. Choosing it always closes the menu, even when a
 * handler called `preventDefault()` to cancel the navigation (a router's own
 * link does exactly that), which would otherwise leave the menu open.
 */
function MenuLinkRow({ link }: { link: (close: () => void) => ReactElement }) {
    const dropdown = useDropdown();

    return <DropdownItem asChild>{link(dropdown.closeAll)}</DropdownItem>;
}

const DEFAULT_LABELS = {
    navigation: "Breadcrumb",
    more: (count: number) => `Show ${count} more ${count === 1 ? "level" : "levels"}`,
    siblings: (name: string) => (name ? `Other pages at ${name}` : "Other pages at this level"),
} satisfies Required<BreadcrumbLabels>;

/* -------------------------------------------------------------------------- */
/*  Breadcrumb                                                                */
/* -------------------------------------------------------------------------- */

export interface BreadcrumbClassNames {
    list?: string;
    item?: string;
    link?: string;
    current?: string;
    label?: string;
    icon?: string;
    separator?: string;
    ellipsis?: string;
    siblingsTrigger?: string;
    menu?: string;
    menuItem?: string;
}

export interface BreadcrumbProps extends Omit<ComponentProps<"nav">, "children"> {
    /**
     * The trail, root first, current page last. The component measures and
     * collapses it for you. Pass either `items` or `children`.
     */
    items?: readonly BreadcrumbItemData[];

    /**
     * Compose the trail by hand from `Breadcrumb.Item`, `.Link`, `.Page`,
     * `.Separator` and `.Ellipsis`. Nothing is measured or collapsed.
     */
    children?: ReactNode;

    /**
     * The mark between levels: `"chevron"`, `"slash"`, `"dot"`, `"arrow"`, or
     * any element.
     *
     * @default "chevron"
     */
    separator?: BreadcrumbSeparatorPreset | ReactNode;

    /**
     * What to do when the trail is wider than its container.
     * - `"auto"`: hide the middle levels behind a "…" just as much as needed.
     * - `"never"`: never measure; levels only truncate. `maxItems` still applies.
     *
     * @default "auto"
     */
    collapse?: "auto" | "never";

    /**
     * The most levels to show, however much room there is. Also the way to
     * collapse on the server: it needs no measuring, so the first paint is right.
     *
     * @default Infinity
     */
    maxItems?: number;

    /** Leading levels kept visible the longest. Set `0` to let the root collapse too. @default 1 */
    itemsBefore?: number;

    /** Trailing levels kept visible the longest. The current page is always kept. @default 1 */
    itemsAfter?: number;

    /**
     * What the "…" does.
     * - `"menu"`: opens a menu of the hidden levels.
     * - `"expand"`: shows the whole trail in place, wrapping onto more lines.
     *
     * @default "menu"
     */
    ellipsis?: "menu" | "expand";

    /** Controlled: the trail has been expanded (see `ellipsis="expand"`). */
    expanded?: boolean;

    /** Initial expanded state when uncontrolled. @default false */
    defaultExpanded?: boolean;

    /** Called when the user expands the trail. Set `expanded` back to `false` to collapse it again. */
    onExpandedChange?: (expanded: boolean) => void;

    /**
     * The widest an ancestor level may be before its label is truncated. Any
     * CSS length. The current page may use the full width.
     *
     * @default "16rem"
     */
    maxItemWidth?: string;

    /**
     * Link component that takes `href`, such as Next.js `Link`. Set it once
     * for the whole app with `<BreadcrumbProvider>`.
     */
    linkComponent?: ElementType<BreadcrumbLinkRenderProps>;

    /** Full control over how a link is rendered. Wins over `linkComponent`. */
    renderLink?: BreadcrumbRenderLink;

    /** Called when a level is chosen, from the trail or from a menu. For analytics. */
    onItemClick?: (item: BreadcrumbItemData, index: number, event: MouseEvent<HTMLElement>) => void;

    /**
     * Also emit schema.org `BreadcrumbList` JSON-LD, which search engines use
     * to show the trail in results. Pass an object to give the site URL.
     *
     * @default false
     */
    structuredData?: boolean | { baseUrl?: string };

    /** Translations of the built-in labels. */
    labels?: BreadcrumbLabels;

    /** Classes for the inner parts. `className` goes on the `<nav>`. */
    classNames?: BreadcrumbClassNames;
}

/**
 * A breadcrumb trail. Semantic (`<nav>` + `<ol>`, `aria-current="page"`),
 * responsive without media queries, and fast: the entries are measured once,
 * and a resize is arithmetic on those numbers, with the DOM only touched when
 * the answer changes.
 *
 * When the trail is too wide, the middle levels fold into a "…" menu, nearest
 * the root first. Whatever still doesn't fit is truncated with an ellipsis and
 * shows its full name on hover. Collapsing only uses the width the `<nav>`
 * actually gets, so it works in sidebars, dialogs and flex rows just as well as
 * full width.
 *
 * Needs a width to measure: a block parent, or `min-w-0` in a flex row.
 *
 * Unstyled: it keeps only the layout the folding needs. Style hooks: `data-slot` (`breadcrumb` on the `<nav>`,
 * `breadcrumb-list`, `breadcrumb-item`, `breadcrumb-entry` on every link, page and text with `breadcrumb-link`,
 * `breadcrumb-page` or `breadcrumb-text`, `breadcrumb-icon`, `breadcrumb-label`, `breadcrumb-separator`,
 * `breadcrumb-ellipsis`, `breadcrumb-siblings-trigger`, and for the menus `breadcrumb-menu`, `breadcrumb-menu-item`,
 * `breadcrumb-menu-icon`, `breadcrumb-menu-label`, `breadcrumb-menu-check`). A `data-slot` can hold several names,
 * so select with `~=`: `[data-slot~="breadcrumb-link"]`. Also `data-expanded`, `data-collapsed`, and
 * `data-disabled` on a disabled entry. `classNames` reaches each part with classes.
 *
 * @example
 * <Breadcrumb
 *     items={[
 *         { label: "Home", href: "/", icon: <House />, hideLabel: true },
 *         { label: "Projects", href: "/projects" },
 *         { label: "Website redesign" },
 *     ]}
 * />
 *
 * @example
 * // From the URL, with your router's link
 * <Breadcrumb
 *     items={breadcrumbsFromPath(usePathname(), { labels: { "/docs": "Documentation" } })}
 *     linkComponent={Link}
 *     structuredData={{ baseUrl: "https://example.com" }}
 * />
 *
 * @example
 * // Other pages at a level
 * <Breadcrumb
 *     items={[
 *         { label: "Projects", href: "/projects" },
 *         {
 *             label: "Website redesign",
 *             siblings: [
 *                 { label: "Website redesign", href: "/projects/web" },
 *                 { label: "Mobile app", href: "/projects/app" },
 *             ],
 *         },
 *     ]}
 * />
 */
function Breadcrumb({
    items,
    children,
    separator: separatorProp,
    collapse = "auto",
    maxItems = Infinity,
    itemsBefore = 1,
    itemsAfter = 1,
    ellipsis = "menu",
    expanded: expandedProp,
    defaultExpanded = false,
    onExpandedChange,
    maxItemWidth = "16rem",
    linkComponent,
    renderLink,
    onItemClick,
    structuredData = false,
    labels: labelsProp,
    classNames,
    className,
    style,
    ref,
    ...props
}: BreadcrumbProps) {
    const defaults = useBreadcrumbDefaults();

    const separator = separatorProp ?? defaults.separator ?? "chevron";
    const LinkComponent = linkComponent ?? defaults.linkComponent;
    const customRender = renderLink ?? defaults.renderLink;
    const labels = { ...DEFAULT_LABELS, ...defaults.labels, ...labelsProp };

    const list = items ?? [];
    const count = list.length;

    if (items && children) {
        warnOnce("<Breadcrumb>: pass either `items` or `children`, not both. `children` is ignored.");
    }

    const [isExpanded, setExpanded] = useControllableState({
        value: expandedProp,
        defaultValue: defaultExpanded,
        onChange: onExpandedChange,
    });

    const measureKey = `${typeof separator === "string" ? separator : "node"}|${maxItemWidth}|${list
        .map(measureSignature)
        .join("\n")}`;

    const { rootRef, listRef, fit } = useBreadcrumbFit({
        count,
        measureKey,
        collapse,
        itemsBefore,
        itemsAfter,
        maxItems,
        expanded: isExpanded,
    });

    const setRefs = useMemo(() => mergeRefs<HTMLElement>(rootRef, ref), [rootRef, ref]);

    // After "…" expands the trail, keep the keyboard where it was: on the first revealed level.
    const focusIndex = useRef<number | null>(null);
    useLayoutEffect(() => {
        if (!isExpanded || focusIndex.current === null) return;

        const target = listRef.current?.querySelector<HTMLElement>(
            `[data-bc-index="${focusIndex.current}"] :is(a, button)`,
        );
        focusIndex.current = null;
        target?.focus();
    }, [isExpanded, listRef]);

    const cx = classNames ?? {};
    const rootStyle = { "--bc-item-max": maxItemWidth, ...style } as CSSProperties;

    const rootProps = {
        "aria-label": labels.navigation,
        "data-slot": "breadcrumb",
        "data-expanded": isExpanded || undefined,
        "data-collapsed": fit.end > fit.start || undefined,
        ...props,
        className: cn(ROOT_CLASSES, className),
        style: rootStyle,
        ref: setRefs,
    };

    if (!items) {
        return (
            <nav {...rootProps}>
                <BreadcrumbList className={cx.list}>{children}</BreadcrumbList>
            </nav>
        );
    }

    if (count === 0) return null;

    const hiddenCount = fit.end - fit.start;
    const separatorNode = separatorContent(separator);

    const linkElement = (
        item: BreadcrumbItemData,
        extra: Omit<ComponentProps<"a">, "href" | "ref"> & { "data-slot"?: string },
    ): ReactElement => {
        const linkProps: BreadcrumbLinkRenderProps = {
            ...extra,
            href: item.href ?? "",
            target: item.target,
            rel: item.rel ?? (item.target === "_blank" ? "noopener noreferrer" : undefined),
        };

        if (customRender) return customRender(linkProps, item);
        if (LinkComponent) return <LinkComponent {...linkProps} />;
        return <a {...linkProps} />;
    };

    const renderEntry = (item: BreadcrumbItemData, index: number) => {
        const isCurrent = item.current ?? index === count - 1;
        const name = nameOf(item);

        const content = (
            <>
                {item.icon ? (
                    <span data-slot="breadcrumb-icon" aria-hidden="true" className={cn(ICON_CLASSES, cx.icon)}>
                        {item.icon}
                    </span>
                ) : null}
                <span data-slot="breadcrumb-label" data-bc-label="" className={cn(LABEL_CLASSES, item.hideLabel && "sr-only", cx.label)}>
                    {item.label}
                </span>
            </>
        );

        const tip =
            item.title !== undefined || item.hideLabel
                ? { title: item.title ?? name }
                : { onPointerEnter: revealTruncation, onFocus: revealTruncation };

        const handleClick = (event: MouseEvent<HTMLElement>) => {
            item.onClick?.(event);
            onItemClick?.(item, index, event);
        };

        if (isCurrent) {
            return (
                <BreadcrumbPage {...tip} className={cx.current}>
                    {content}
                </BreadcrumbPage>
            );
        }

        if (item.disabled) {
            return (
                <span data-slot={LINK_SLOT} data-disabled="" aria-disabled="true" {...tip} className={cn(ENTRY_CLASSES, cx.link)}>
                    {content}
                </span>
            );
        }

        if (item.href) {
            return linkElement(item, {
                ...tip,
                "data-slot": LINK_SLOT,
                className: cn(ENTRY_CLASSES, cx.link),
                onClick: handleClick,
                children: content,
            });
        }

        if (item.onClick) {
            return (
                <button type="button" data-slot={LINK_SLOT} {...tip} className={cn(ENTRY_CLASSES, cx.link)} onClick={handleClick}>
                    {content}
                </button>
            );
        }

        return (
            <span data-slot="breadcrumb-entry breadcrumb-text" {...tip} className={cn(ENTRY_CLASSES, cx.link)}>
                {content}
            </span>
        );
    };

    const menuRow = (
        key: string,
        row: {
            label: ReactNode;
            icon?: ReactNode;
            href?: string;
            disabled?: boolean;
            current?: boolean;
            onSelect?: (event: MouseEvent<HTMLElement>) => void;
            item: BreadcrumbItemData;
            index: number;
        },
    ) => {
        const body = (
            <>
                {row.icon ? <span data-slot="breadcrumb-menu-icon" aria-hidden="true" className="inline-flex shrink-0">{row.icon}</span> : null}
                <span data-slot="breadcrumb-menu-label" className="min-w-0 truncate">{row.label}</span>
                {row.current ? <Check data-slot="breadcrumb-menu-check" aria-hidden="true" /> : null}
            </>
        );

        const className = cn(MENU_ITEM_CLASSES, cx.menuItem);
        const aria = row.current ? ({ "aria-current": "page" } as const) : {};

        if (row.href && !row.disabled) {
            return (
                <MenuLinkRow
                    key={key}
                    link={(close) =>
                        linkElement(row.item, {
                            ...aria,
                            "data-slot": MENU_ITEM_SLOT,
                            className,
                            children: body,
                            onClick: (event) => {
                                row.onSelect?.(event);
                                onItemClick?.(row.item, row.index, event);
                                close();
                            },
                        })
                    }
                />
            );
        }

        return (
            <DropdownItem
                key={key}
                data-slot={MENU_ITEM_SLOT}
                disabled={row.disabled}
                className={className}
                onSelect={(event) => {
                    row.onSelect?.(event);
                    onItemClick?.(row.item, row.index, event);
                }}
                {...aria}
            >
                {body}
            </DropdownItem>
        );
    };

    const ellipsisEntry = (
        <BreadcrumbItem
            key="ellipsis"
            data-bc-ellipsis=""
            data-collapsed={hiddenCount === 0 || undefined}
            className={cn("shrink-0", cx.item)}
        >
            {ellipsis === "expand" ? (
                <BreadcrumbEllipsis
                    aria-label={labels.more(hiddenCount)}
                    aria-expanded={false}
                    className={cx.ellipsis}
                    onClick={() => {
                        focusIndex.current = fit.start;
                        setExpanded(true);
                    }}
                />
            ) : (
                <Dropdown>
                    <DropdownTrigger asChild>
                        <BreadcrumbEllipsis aria-label={labels.more(hiddenCount)} className={cx.ellipsis} />
                    </DropdownTrigger>
                    <DropdownContent data-slot={MENU_SLOT} matchTriggerWidth={false} className={cx.menu}>
                        {list.slice(fit.start, fit.end).map((item, offset) => {
                            const index = fit.start + offset;

                            return menuRow(item.key ?? `${index}:${item.href ?? ""}`, {
                                label: item.label,
                                icon: item.icon,
                                href: item.href,
                                disabled: item.disabled,
                                onSelect: item.onClick,
                                item,
                                index,
                            });
                        })}
                    </DropdownContent>
                </Dropdown>
            )}
            <BreadcrumbSeparator className={cx.separator}>{separatorNode}</BreadcrumbSeparator>
        </BreadcrumbItem>
    );

    const ellipsisAt = hiddenCount > 0 ? fit.start : Math.min(itemsBefore, count - 1);

    const entries: ReactNode[] = [];
    list.forEach((item, index) => {
        if (index === ellipsisAt) entries.push(ellipsisEntry);

        const isLast = index === count - 1;
        const name = nameOf(item);

        entries.push(
            <BreadcrumbItem
                key={item.key ?? `${index}:${item.href ?? ""}`}
                data-bc-item=""
                data-bc-index={index}
                data-collapsed={(index >= fit.start && index < fit.end) || undefined}
                className={cx.item}
            >
                {renderEntry(item, index)}
                {item.siblings && item.siblings.length > 0 ? (
                    <Dropdown>
                        <DropdownTrigger
                            data-slot="breadcrumb-siblings-trigger"
                            aria-label={labels.siblings(name)}
                            className={cn(SIBLINGS_TRIGGER_CLASSES, cx.siblingsTrigger)}
                        >
                            <ChevronDown aria-hidden="true" />
                        </DropdownTrigger>
                        <DropdownContent data-slot={MENU_SLOT} matchTriggerWidth={false} className={cx.menu}>
                            {item.siblings.map((sibling: BreadcrumbSibling, siblingIndex) =>
                                menuRow(`${siblingIndex}:${sibling.href ?? ""}`, {
                                    label: sibling.label,
                                    icon: sibling.icon,
                                    href: sibling.href,
                                    disabled: sibling.disabled,
                                    current: sibling.current ?? (sibling.href !== undefined && sibling.href === item.href),
                                    onSelect: sibling.onSelect,
                                    item: { ...item, label: sibling.label, href: sibling.href },
                                    index,
                                }),
                            )}
                        </DropdownContent>
                    </Dropdown>
                ) : null}
                {isLast ? null : (
                    <BreadcrumbSeparator className={cx.separator}>{separatorNode}</BreadcrumbSeparator>
                )}
            </BreadcrumbItem>,
        );
    });

    const jsonLdBase = typeof structuredData === "object" ? structuredData.baseUrl : undefined;

    return (
        <>
            <nav {...rootProps}>
                <BreadcrumbList ref={listRef as Ref<HTMLOListElement>} data-expanded={isExpanded || undefined} className={cx.list}>
                    {entries}
                </BreadcrumbList>
            </nav>
            {structuredData ? (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: breadcrumbJsonLdString(list, { baseUrl: jsonLdBase ?? defaults.baseUrl }),
                    }}
                />
            ) : null}
        </>
    );
}

Breadcrumb.displayName = "Breadcrumb";
Breadcrumb.List = BreadcrumbList;
Breadcrumb.Item = BreadcrumbItem;
Breadcrumb.Link = BreadcrumbLink;
Breadcrumb.Page = BreadcrumbPage;
Breadcrumb.Separator = BreadcrumbSeparator;
Breadcrumb.Ellipsis = BreadcrumbEllipsis;

export {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
    BreadcrumbSeparator,
    BreadcrumbEllipsis,
};

export { BreadcrumbProvider, useBreadcrumbDefaults } from "@/components/ui/breadcrumb/breadcrumb.contexts";
export { useBreadcrumbFit } from "@/components/ui/breadcrumb/breadcrumb.hooks";
export {
    breadcrumbsFromPath,
    breadcrumbJsonLd,
    breadcrumbJsonLdString,
    fitBreadcrumbs,
    humanizeSegment,
} from "@/components/ui/breadcrumb/breadcrumb.tools";
