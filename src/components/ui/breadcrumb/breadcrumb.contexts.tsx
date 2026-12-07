"use client";

import {
    createContext,
    use,
    useMemo,
    type ComponentProps,
    type ElementType,
    type ReactElement,
    type ReactNode,
} from "react";

import type { BreadcrumbItemData } from "@/components/ui/breadcrumb/breadcrumb.tools";

/** The built-in separators. Anything else you pass is rendered as it is. */
export type BreadcrumbSeparatorPreset = "chevron" | "slash" | "dot" | "arrow";

/** The props handed to `renderLink`: everything a link needs, ready to spread. */
export interface BreadcrumbLinkRenderProps
    extends Omit<ComponentProps<"a">, "href" | "ref"> {
    href: string;
}

/**
 * Renders a level's link with your router's link component. Spread the props
 * onto it; for routers that call the prop something else, rename it here.
 *
 * @example
 * // React Router
 * renderLink={({ href, ...props }) => <Link to={href} {...props} />}
 */
export type BreadcrumbRenderLink = (
    props: BreadcrumbLinkRenderProps,
    item: BreadcrumbItemData,
) => ReactElement;

export interface BreadcrumbLabels {
    /** Name of the navigation landmark. @default "Breadcrumb" */
    navigation?: string;

    /** Name of the "…" button. @default (count) => `Show ${count} more levels` */
    more?: (count: number) => string;

    /** Name of the chevron button that opens a level's siblings. @default (name) => `Other pages at ${name}` */
    siblings?: (name: string) => string;
}

export interface BreadcrumbDefaults {
    /** Link component that takes `href`, such as Next.js `Link`. */
    linkComponent?: ElementType<BreadcrumbLinkRenderProps>;

    /** Full control over link rendering. Wins over `linkComponent`. */
    renderLink?: BreadcrumbRenderLink;

    /** @default "chevron" */
    separator?: BreadcrumbSeparatorPreset | ReactNode;

    /** Origin for structured data, e.g. `"https://example.com"`. */
    baseUrl?: string;

    /** Translations. */
    labels?: BreadcrumbLabels;
}

const BreadcrumbDefaultsContext = createContext<BreadcrumbDefaults>({});

export interface BreadcrumbProviderProps extends BreadcrumbDefaults {
    children: ReactNode;
}

/**
 * Sets the defaults for every `<Breadcrumb>` below it. Mount it once, in your
 * layout, and each breadcrumb in the app picks up your router link, separator,
 * translations and site URL. A prop on a `<Breadcrumb>` still wins.
 *
 * @example
 * <BreadcrumbProvider linkComponent={Link} baseUrl="https://example.com">
 *     {children}
 * </BreadcrumbProvider>
 */
export function BreadcrumbProvider({
    children,
    linkComponent,
    renderLink,
    separator,
    baseUrl,
    labels,
}: BreadcrumbProviderProps) {
    const value = useMemo(
        () => ({ linkComponent, renderLink, separator, baseUrl, labels }),
        [linkComponent, renderLink, separator, baseUrl, labels],
    );

    return <BreadcrumbDefaultsContext value={value}>{children}</BreadcrumbDefaultsContext>;
}

/** The defaults from the nearest `<BreadcrumbProvider>`, or `{}`. */
export function useBreadcrumbDefaults(): BreadcrumbDefaults {
    return use(BreadcrumbDefaultsContext);
}
