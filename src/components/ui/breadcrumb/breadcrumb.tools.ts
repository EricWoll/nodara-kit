import type { MouseEvent, ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/*  Data model                                                                */
/* -------------------------------------------------------------------------- */

/** One entry of the menu that opens from a breadcrumb's chevron. */
export interface BreadcrumbSibling {
    /** What to show in the menu. */
    label: ReactNode;

    /** Where it goes. Without it the row only runs `onSelect`. */
    href?: string;

    /** Leading icon. */
    icon?: ReactNode;

    /** Runs when the row is chosen. Call `event.preventDefault()` to cancel navigation. */
    onSelect?: (event: MouseEvent<HTMLElement>) => void;

    /** Skip in keyboard navigation and ignore clicks. @default false */
    disabled?: boolean;

    /**
     * Mark it as the page you are on (check mark, `aria-current`). By default
     * the row whose `href` equals the item's own `href` is marked.
     */
    current?: boolean;
}

/** One level of the trail. */
export interface BreadcrumbItemData {
    /** What to show. Keep it short: long labels are truncated with an ellipsis. */
    label: ReactNode;

    /** Where it goes. Leave it out for a level that is not a page (a plain label). */
    href?: string;

    /**
     * Plain-text name. Used for structured data, tooltips and accessible names
     * when `label` is not a string.
     */
    name?: string;

    /** Stable identity. Give one if `label` is not a string and the trail can change. */
    key?: string;

    /** Leading icon. Decorative: it is hidden from screen readers. */
    icon?: ReactNode;

    /**
     * Show only the icon and keep the label for screen readers and the tooltip.
     * Meant for a "Home" level.
     *
     * @default false
     */
    hideLabel?: boolean;

    /**
     * Native tooltip. By default a truncated label shows its full text on
     * hover or focus, and an untruncated one shows nothing.
     */
    title?: string;

    /** Marks this level as the current page (`aria-current="page"`). @default true for the last item */
    current?: boolean;

    /** Show it as unavailable: not focusable, not clickable. @default false */
    disabled?: boolean;

    /** Runs when the level is clicked. Without an `href` it makes the level a button. */
    onClick?: (event: MouseEvent<HTMLElement>) => void;

    /** Link target, e.g. `"_blank"`. `rel="noopener noreferrer"` is added for `"_blank"`. */
    target?: string;

    /** Link `rel`. */
    rel?: string;

    /**
     * Other pages at this level. Adds a small chevron button after the level
     * that opens a menu of them (the way file managers and cloud consoles do).
     */
    siblings?: readonly BreadcrumbSibling[];

    /** Anything of your own, passed back to `renderLink`. */
    data?: unknown;
}

/* -------------------------------------------------------------------------- */
/*  fitBreadcrumbs                                                            */
/* -------------------------------------------------------------------------- */

export interface BreadcrumbFit {
    /** Index of the first collapsed item. */
    start: number;

    /** One past the last collapsed item. `start === end` means nothing is collapsed. */
    end: number;
}

export interface FitBreadcrumbsInput {
    /** Width of each item in px, including its trailing separator. */
    widths: readonly number[];

    /** Width of the "…" entry in px, including its trailing separator. */
    ellipsisWidth: number;

    /** Room in px. `Infinity` means "no width limit": only `maxItems` applies. */
    available: number;

    /** Leading items to keep for as long as possible. */
    itemsBefore: number;

    /** Trailing items to keep for as long as possible. The last one is never collapsed. */
    itemsAfter: number;

    /** Most items that may stay visible, whatever the width. `Infinity` for no limit. */
    maxItems: number;
}

export const NO_FIT: BreadcrumbFit = { start: 0, end: 0 };

/** Layout widths come in 1/64 px steps: a trail that exactly fills its box fits. */
const FIT_TOLERANCE = 0.05;

export function sameFit(a: BreadcrumbFit, b: BreadcrumbFit): boolean {
    return a.start === b.start && a.end === b.end || (a.start === a.end && b.start === b.end);
}

/**
 * Decides which items to hide behind the "…" entry. Pure arithmetic, so it can
 * run on every resize without touching the DOM.
 *
 * The hidden items are always one contiguous run, so there is one "…". The
 * run grows in this order and the first one that fits wins:
 *
 * 1. the items between the `itemsBefore` head and the `itemsAfter` tail, nearest
 *    the head first (the pages closest to where you are stay visible longest);
 * 2. then into the tail, down to just the current page;
 * 3. then into the head, so the last resort is `… / Current page`.
 *
 * If even that does not fit, the answer is still that last resort: CSS
 * truncation takes over from there.
 *
 * @example
 * fitBreadcrumbs({
 *     widths: [60, 90, 90, 90, 120],
 *     ellipsisWidth: 36,
 *     available: 300,
 *     itemsBefore: 1,
 *     itemsAfter: 1,
 *     maxItems: Infinity,
 * }); // { start: 1, end: 3 }  ->  Home / … / Section / Page
 */
export function fitBreadcrumbs({
    widths,
    ellipsisWidth,
    available,
    itemsBefore,
    itemsAfter,
    maxItems,
}: FitBreadcrumbsInput): BreadcrumbFit {
    const n = widths.length;
    if (n <= 1) return NO_FIT;

    const head = Math.max(0, Math.min(Math.floor(itemsBefore), n - 1));
    const tail = Math.max(1, Math.floor(itemsAfter));
    const headEnd = Math.max(head, n - tail);

    let total = 0;
    for (const width of widths) total += width;

    // Candidate runs in preference order.
    const candidates: BreadcrumbFit[] = [];
    for (let end = head; end <= headEnd; end++) candidates.push({ start: head, end });
    for (let end = headEnd + 1; end <= n - 1; end++) candidates.push({ start: head, end });
    for (let start = head - 1; start >= 0; start--) candidates.push({ start, end: n - 1 });

    for (const candidate of candidates) {
        const count = candidate.end - candidate.start;
        if (n - count > maxItems) continue;

        let width = total;
        for (let i = candidate.start; i < candidate.end; i++) width -= widths[i] ?? 0;
        if (count > 0) width += ellipsisWidth;

        if (width <= available + FIT_TOLERANCE) return count === 0 ? NO_FIT : candidate;
    }

    return candidates.at(-1) ?? NO_FIT;
}

/* -------------------------------------------------------------------------- */
/*  breadcrumbsFromPath                                                       */
/* -------------------------------------------------------------------------- */

export interface BreadcrumbsFromPathOptions {
    /**
     * The first level. `false` leaves it out, a string is its label, an
     * object is the whole item (its `href` defaults to the base path).
     *
     * @default { label: "Home" }
     */
    home?: false | string | Partial<BreadcrumbItemData>;

    /**
     * Better labels than the URL gives. Either a map, keyed by the full path
     * (`"/docs/api"`) or by the segment (`"api"`), the path winning, or a
     * function. Return `undefined` to fall back to the automatic label.
     */
    labels?:
        | Readonly<Record<string, ReactNode>>
        | ((segment: string, info: { path: string; index: number; segments: readonly string[] }) => ReactNode | undefined);

    /** A prefix to drop first, such as a locale or Next.js `basePath`. Kept in the links. @default "" */
    basePath?: string;

    /**
     * Segments to leave out, by exact name or pattern. Route groups like
     * `(marketing)` are always left out.
     *
     * @default []
     */
    hide?: readonly (string | RegExp)[];

    /** Turn a raw segment into a label. @default sentence case: `getting-started` -> `Getting started` */
    format?: (segment: string) => string;

    /** Give every link a trailing slash. @default false */
    trailingSlash?: boolean;
}

/** `getting-started` -> `Getting started`, `%C3%A9t%C3%A9` -> `Été`. */
export function humanizeSegment(segment: string): string {
    let text = segment;
    try {
        text = decodeURIComponent(segment);
    } catch {
        // A malformed escape: show it as it is.
    }

    const spaced = text.replace(/[-_+]+/g, " ").trim();

    // A segment that is only separators ("-", "__") would give an empty link: keep it as written.
    if (!spaced) return text;

    return spaced.charAt(0).toLocaleUpperCase() + spaced.slice(1);
}

function stripBase(pathname: string, basePath: string): string {
    const base = basePath.replace(/\/+$/, "");
    if (!base) return pathname;
    if (pathname === base) return "/";
    return pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : pathname;
}

/**
 * Builds a trail from a URL path, so a file-based router gets breadcrumbs with
 * no per-page work. The query string and hash are ignored.
 *
 * @example
 * breadcrumbsFromPath("/docs/getting-started/install", {
 *     labels: { "/docs": "Documentation" },
 * });
 * // Home > Documentation > Getting started > Install
 *
 * @example
 * // Next.js
 * <Breadcrumb items={breadcrumbsFromPath(usePathname())} />
 */
export function breadcrumbsFromPath(
    pathname: string,
    {
        home = {},
        labels,
        basePath = "",
        hide = [],
        format = humanizeSegment,
        trailingSlash = false,
    }: BreadcrumbsFromPathOptions = {},
): BreadcrumbItemData[] {
    const clean = pathname.split(/[?#]/, 1)[0] ?? "";
    const base = basePath.replace(/\/+$/, "");
    const segments = stripBase(clean, base)
        .split("/")
        .filter(Boolean)
        .filter((segment) => !/^\(.*\)$/.test(segment))
        .filter(
            (segment) =>
                !hide.some((rule) => (typeof rule === "string" ? rule === segment : rule.test(segment))),
        );

    const suffix = trailingSlash ? "/" : "";
    const items: BreadcrumbItemData[] = [];

    if (home !== false) {
        const options = typeof home === "string" ? { label: home } : home;
        items.push({
            label: "Home",
            href: base ? `${base}${suffix}` : "/",
            ...options,
        });
    }

    let path = "";
    segments.forEach((segment, index) => {
        path += `/${segment}`;

        let label: ReactNode | undefined;
        if (typeof labels === "function") {
            label = labels(segment, { path, index, segments });
        } else if (labels) {
            label = labels[path] ?? labels[segment];
        }

        items.push({
            label: label ?? format(segment),
            href: `${base}${path}${suffix}`,
        });
    });

    return items;
}

/* -------------------------------------------------------------------------- */
/*  breadcrumbJsonLd                                                          */
/* -------------------------------------------------------------------------- */

export interface BreadcrumbJsonLdOptions {
    /** Origin to make relative `href`s absolute, e.g. `"https://example.com"`. Search engines want absolute URLs. */
    baseUrl?: string;
}

function itemName(item: BreadcrumbItemData): string | undefined {
    if (item.name) return item.name;
    if (typeof item.label === "string") return item.label;
    if (typeof item.label === "number") return String(item.label);
    return item.title;
}

function resolveUrl(href: string, baseUrl: string | undefined): string {
    if (!baseUrl) return href;

    try {
        return new URL(href, baseUrl).toString();
    } catch {
        return href;
    }
}

/**
 * schema.org `BreadcrumbList` structured data, the markup search engines use
 * to show the trail in results. Items without a text name are skipped (give
 * them a `name`).
 *
 * @example
 * <script
 *     type="application/ld+json"
 *     dangerouslySetInnerHTML={{ __html: breadcrumbJsonLdString(items, { baseUrl }) }}
 * />
 */
export function breadcrumbJsonLd(
    items: readonly BreadcrumbItemData[],
    { baseUrl }: BreadcrumbJsonLdOptions = {},
) {
    const named: { name: string; href: string | undefined }[] = [];
    for (const item of items) {
        const name = itemName(item);
        if (name) named.push({ name, href: item.href });
    }

    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: named.map(({ name, href }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name,
            ...(href ? { item: resolveUrl(href, baseUrl) } : {}),
        })),
    };
}

/** `breadcrumbJsonLd` as a string that is safe to put inside a `<script>` (`<` is escaped). */
export function breadcrumbJsonLdString(
    items: readonly BreadcrumbItemData[],
    options?: BreadcrumbJsonLdOptions,
): string {
    return JSON.stringify(breadcrumbJsonLd(items, options)).replace(/</g, "\\u003c");
}
