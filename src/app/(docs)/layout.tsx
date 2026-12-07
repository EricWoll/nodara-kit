import { KIND_ORDER, KINDS, docHref } from "@/content";
import { buildSearchIndex } from "@/content/search";
import { Shell } from "@/site/shell";
import type { NavLink } from "@/site/side-nav";

const TOP: NavLink[] = [
  { href: "/", label: "Overview", icon: "home" },
  { href: "/guide", label: "Guide", icon: "guide" },
];

const GROUPS = KIND_ORDER.map((k) => ({
  label: KINDS[k].label,
  base: KINDS[k].base,
  icon: KINDS[k].icon,
  // A group's button only opens and closes it, so the page for the whole group (what it is, and everything in it) is the
  // first link inside it. Exact: every page of the group is under its `base`, and only this one is the page for all of them.
  links: [
    { href: KINDS[k].base, label: "Overview", icon: "overview", exact: true } satisfies NavLink,
    ...KINDS[k].docs.map((d): NavLink => ({ href: docHref(d), label: d.name, icon: d.icon })),
  ],
}));

const INDEX = buildSearchIndex();

/** The page frame around every documentation page. The page of a demo on its own (`/embed/…`) is outside it. */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell index={INDEX} top={TOP} groups={GROUPS}>
      {children}
    </Shell>
  );
}
