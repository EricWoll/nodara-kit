import type { ComponentDoc, DocKind } from "./types";
import type { IconName } from "@/site/icons";
import { accordion } from "./docs/accordion";
import { autocomplete } from "./docs/autocomplete";
import { breadcrumb } from "./docs/breadcrumb";
import { collapsible } from "./docs/collapsible";
import { dialog } from "./docs/dialog";
import { drawer } from "./docs/drawer";
import { dropdown } from "./docs/dropdown";
import { filedrop } from "./docs/filedrop";
import { keyboard } from "./docs/keyboard";
import { navbar } from "./docs/navbar";
import { popover } from "./docs/popover";
import { progress } from "./docs/progress";
import { resizable } from "./docs/resizable";
import { resizebox } from "./docs/resizebox";
import { searchbar } from "./docs/searchbar";
import { select } from "./docs/select";
import { sortable } from "./docs/sortable";
import { tabs } from "./docs/tabs";
import { toast } from "./docs/toast";
import { typewriter } from "./docs/typewriter";
import { hooks } from "./docs/hooks";
import { tools } from "./docs/tools";
import { state } from "./docs/state";
import { contexts } from "./docs/contexts";
import { componentContexts } from "./docs/component-contexts";
import { slot } from "./docs/slot";
import { applyPageFlags, foldedAnchor, foldedTitle } from "./pages";

export const KIND_ORDER: DocKind[] = [
  "component",
  "hook",
  "tool",
  "state",
  "context",
  "engine",
];

/**
 * Every page that is written, in the order each kind is listed in the navigation. Which of them is a page of its own
 * is not decided here: a file has one when it starts with `// @docs-page`, and the rest are shown on the page of the
 * item they belong to (`pages.ts`).
 */
const written: Record<DocKind, ComponentDoc[]> = {
  component: [
    accordion,
    autocomplete,
    breadcrumb,
    collapsible,
    dialog,
    drawer,
    dropdown,
    filedrop,
    navbar,
    popover,
    progress,
    resizable,
    resizebox,
    searchbar,
    select,
    slot,
    sortable,
    tabs,
    toast,
    typewriter,
  ],
  hook: hooks,
  tool: tools,
  state,
  context: [...contexts, ...componentContexts],
  engine: [keyboard],
};

const resolved = applyPageFlags(written, KIND_ORDER);

/** The component pages, in the order they appear in the navigation. */
export const docs: ComponentDoc[] = resolved.pages.component;

export interface KindInfo {
  kind: DocKind;
  /** The sidebar group, the breadcrumb and the index page. */
  label: string;
  /** The route the pages live under. It is also the group's `base`. */
  base: string;
  /** Where its demos and snippets are in `demos/`. Components have none: theirs are at the top. */
  folder: string | null;
  icon: IconName;
  /** One line under the title of the index page. */
  blurb: string;
  /** More, under that. */
  intro: string;
  docs: ComponentDoc[];
}

export const KINDS: Record<DocKind, KindInfo> = {
  component: {
    kind: "component",
    label: "Components",
    base: "/components",
    folder: null,
    icon: "components",
    blurb: "Dialogs, popovers, menus, lists and tabs.",
    intro:
      "Each one is a handful of small parts you assemble, built on the native `<dialog>` and Popover API. Every page has live demos, the code behind each one, and the full API.",
    docs,
  },
  hook: {
    kind: "hook",
    label: "Hooks",
    base: "/hooks",
    folder: "hooks",
    icon: "hooks",
    blurb: "What the components are built from.",
    intro:
      "Each one does one job, has no dependencies, and is safe on the server. Use them to build a component that isn’t here and still behaves like the ones that are.",
    docs: resolved.pages.hook,
  },
  tool: {
    kind: "tool",
    label: "Tools",
    base: "/tools",
    folder: "tools",
    icon: "tools",
    blurb: "Plain functions under the hooks.",
    intro:
      "Most have no React in them, so they work from an event listener, a store or a script as well as from a component. The hooks and components here are made of them.",
    docs: resolved.pages.tool,
  },
  state: {
    kind: "state",
    label: "State",
    base: "/state",
    folder: "state",
    icon: "state",
    blurb: "Helpers for the state a reducer holds.",
    intro:
      "Small and typed, for state you keep in a reducer or a context: change one record in a list, and give any state a baseline to go back to. They are plain functions and hooks, and need nothing but React.",
    docs: resolved.pages.state,
  },
  context: {
    kind: "context",
    label: "Contexts",
    base: "/contexts",
    folder: "contexts",
    icon: "contexts",
    blurb: "What several components share, and you can use too.",
    intro:
      "Contexts that are not one component’s, but are made to be shared: a stack that closes layers in order, and JSON that loads from a file. Each is its own item in the `contexts` registry. What a single component shares with the parts inside it, like `useDialog` or `useTabs`, is on that component’s page.",
    docs: resolved.pages.context,
  },
  engine: {
    kind: "engine",
    label: "Engines",
    base: "/engines",
    folder: "engines",
    icon: "engine",
    blurb: "Plain code that runs a whole system, with a React layer on top.",
    intro:
      "An engine is one object that holds state and listens for events, written without React so a script or a test can drive it as well as a component. A set of hooks, a provider and a few tools put it into React. Each is one item in the `engines` registry, and its hooks, tools and context are documented on its page.",
    docs: resolved.pages.engine,
  },
};

/** Every page of every kind. */
export const allDocs: ComponentDoc[] = KIND_ORDER.flatMap((k) => KINDS[k].docs);

export const kindOf = (doc: ComponentDoc): DocKind => doc.kind ?? "component";

/** The kind whose pages are under `/<segment>`: `"hooks"` is `"hook"`. Undefined for any other segment. */
export const kindBySegment = (segment: string): DocKind | undefined =>
  KIND_ORDER.find((k) => KINDS[k].base === `/${segment}`);

export const getDoc = (slug: string) => docs.find((d) => d.slug === slug);
export const getKindDoc = (kind: DocKind, slug: string) =>
  KINDS[kind].docs.find((d) => d.slug === slug);

/** Where a page lives. */
export const docHref = (doc: ComponentDoc) =>
  `${KINDS[kindOf(doc)].base}/${doc.slug}`;

/** What the page’s title says. */
export const docTitle = (doc: ComponentDoc) => doc.name;

export { foldedAnchor, foldedTitle };

/** What a page shows: its own examples and parts, and those of the pages that are folded into it. */
export function docStats(doc: ComponentDoc) {
  const all = [doc, ...(doc.folded ?? [])];
  return {
    examples: all.reduce((n, d) => n + d.sections.length, 0),
    parts: all.reduce((n, d) => n + d.parts.length, 0),
  };
}

/**
 * `related` entries are `"kind:slug"`, or just a slug for a page of the same kind.
 * Unknown ones are left out rather than linking nowhere. One that is folded into another page links to its heading
 * there, and one that comes to this page itself is left out: it is already here.
 */
export function resolveRelated(
  doc: ComponentDoc,
): { name: string; href: string }[] {
  const here = docHref(doc);
  const seen = new Set<string>();

  return (doc.related ?? []).flatMap((entry) => {
    const [kind, slug] = entry.includes(":")
      ? (entry.split(":") as [DocKind, string])
      : [kindOf(doc), entry];
    const page = KINDS[kind] && getKindDoc(kind, slug);
    const folded = page ? undefined : resolved.shownOn.get(`${kind}:${slug}`);

    const target = page
      ? { name: page.name, href: docHref(page) }
      : folded
        ? {
            name: foldedTitle(folded.doc),
            href: `${docHref(folded.host)}#${foldedAnchor(folded.doc)}`,
          }
        : undefined;
    if (!target) return [];
    // Another heading on this page is not worth a link; another page is.
    if (target.href.split("#")[0] === here) return [];
    if (seen.has(target.href)) return [];

    seen.add(target.href);
    return [target];
  });
}

/** Anchor of a demo section on its page: its id without the kind folder and the page. */
export const sectionId = (demoId: string) => {
  const parts = demoId.split("/");
  const folder = Object.values(KINDS).some((k) => k.folder === parts[0]);
  return parts.slice(folder ? 2 : 1).join("-");
};
