import { KIND_ORDER, KINDS, docHref, docTitle, foldedAnchor, foldedTitle, sectionId, allDocs } from "./index";

export interface SearchEntry {
  /** What it is called. */
  title: string;
  /** Where it lives, shown beside the title. */
  hint: string;
  href: string;
  kind: "Components" | "Hooks" | "Tools" | "State" | "Contexts" | "Engines" | "Demos" | "Pages";
  /** Extra words that should find it. */
  keywords?: string;
}

export function buildSearchIndex(): SearchEntry[] {
  return [
    { title: "Getting started", hint: "Install and set up", href: "/#start", kind: "Pages", keywords: "install tailwind setup copy" },
    { title: "Guide", hint: "How the components work", href: "/guide", kind: "Pages", keywords: "controlled uncontrolled aschild compound top layer router react-router next nextjs vite server components import path registry" },
    ...KIND_ORDER.map((k): SearchEntry => ({ title: KINDS[k].label, hint: KINDS[k].blurb, href: KINDS[k].base, kind: "Pages" })),
    ...KIND_ORDER.flatMap((k) =>
      KINDS[k].docs.map((d): SearchEntry => ({
        title: docTitle(d),
        hint: d.tagline,
        href: docHref(d),
        kind: KINDS[k].label as SearchEntry["kind"],
        // What is folded into the page is found by its names too: `useKeyboardScope` finds the Keyboard page.
        keywords: [d, ...(d.folded ?? [])].flatMap((x) => x.parts.map((p) => p.name)).join(" "),
      })),
    ),
    // A folded page has no page of its own, but it has a heading on one.
    ...allDocs.flatMap((d) =>
      (d.folded ?? []).map((f): SearchEntry => ({
        title: foldedTitle(f),
        hint: `${docTitle(d)}: ${f.tagline}`,
        href: `${docHref(d)}#${foldedAnchor(f)}`,
        kind: KINDS[f.kind ?? "component"].label as SearchEntry["kind"],
        keywords: f.parts.map((p) => p.name).join(" "),
      })),
    ),
    ...allDocs.flatMap((d) => [
      ...d.sections.map((s): SearchEntry => ({
        title: s.title,
        hint: docTitle(d),
        href: `${docHref(d)}#${sectionId(s.id)}`,
        kind: "Demos",
        keywords: (s.uses ?? []).join(" "),
      })),
      ...(d.folded ?? []).flatMap((f) =>
        f.sections.map((s): SearchEntry => ({
          title: s.title,
          hint: `${docTitle(d)}, ${foldedTitle(f)}`,
          href: `${docHref(d)}#${foldedAnchor(f)}-${sectionId(s.id)}`,
          kind: "Demos",
          keywords: (s.uses ?? []).join(" "),
        })),
      ),
    ]),
  ];
}
