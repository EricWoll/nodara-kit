import raw from "./registry.generated.json";
import { REGISTRY_BASE, REGISTRY_NAME } from "@/site/registry-config";
import { allDocs, docHref } from "./index";
import type { ComponentDoc } from "./types";

/*
 * What the install blocks say, read from `registry.generated.json`, which `scripts/registry.mjs graph` writes from the
 * files themselves. The pages can't claim an item installs something it doesn't, or miss one it does: it is the same
 * scan that writes the registries the CLI reads.
 */

export interface RegistryItem {
  /** `components/accordion`: the registry, then the item. */
  key: string;
  registry: RegistryId;
  name: string;
  type: "registry:ui" | "registry:hook" | "registry:lib";
  /** Where each file is in the library, e.g. `components/ui/accordion/accordion.components.tsx`. */
  files: string[];
  /** Other items it imports, directly. */
  needs: string[];
  /** Packages it imports, directly. */
  npm: string[];
}

export type RegistryId =
  | "components"
  | "hooks"
  | "contexts"
  | "engines"
  | "tools"
  | "states";

export interface RegistryInfo {
  id: RegistryId;
  /** What one item of it is. */
  holds: string;
  /** Where the CLI puts it, with the default aliases. */
  lands: string;
  /** The page of the docs that covers what is in it. */
  href: string;
}

/** In the order they are listed. The files are `registries/<id>.registry.json`, built to `public/<id>/`. */
export const REGISTRIES: RegistryInfo[] = [
  {
    id: "components",
    holds:
      "A component: its folder, with its contexts, hooks, store and tools.",
    lands: "components/ui/<name>/",
    href: "/components",
  },
  { id: "hooks", holds: "One hook.", lands: "hooks/", href: "/hooks" },
  {
    id: "contexts",
    holds: "One context, for a context shared by several components.",
    lands: "lib/contexts/",
    href: "/contexts",
  },
  {
    id: "engines",
    holds: "An engine: a folder of plain code with a React layer on top.",
    lands: "lib/engines/<name>/",
    href: "/engines",
  },
  {
    id: "tools",
    holds: "One tool: plain functions, and no React unless the name says so.",
    lands: "lib/tools/",
    href: "/tools",
  },
  {
    id: "states",
    holds: "One file of state helpers.",
    lands: "lib/state/",
    href: "/state",
  },
];

interface RawItem extends Omit<RegistryItem, "key" | "registry"> {
  kind: RegistryId;
}

const items = raw.items as Record<string, RawItem>;
const fileOwner = raw.files as Record<string, string>;

const itemOf = (key: string): RegistryItem => {
  const { kind, ...rest } = items[key];
  return { ...rest, key, registry: kind };
};

/** `@challenges/components/accordion`, the form `shadcn add` takes once the name is registered in `components.json`. */
export const addressOf = (item: RegistryItem) => `@${REGISTRY_NAME}/${item.key}`;

/** The same, as a URL: it works with no `components.json` entry. */
export const urlOf = (item: RegistryItem) => `${REGISTRY_BASE}/${item.key}.json`;

/** The page that covers an item: the first of its kind, component before hook before tool. */
export function pageOf(key: string): ComponentDoc | undefined {
  return allDocs.find((d) => fileOwner[d.file] === key);
}

export interface Install {
  item: RegistryItem;
  /** Everything else the CLI installs with it, following the items that need items. */
  also: (RegistryItem & { href: string | null; label: string })[];
  /** Every package the CLI installs with it, its own and those of `also`. */
  packages: string[];
  /** The other pages that are covered by this item, when it is not only this one. */
  sharedWith: ComponentDoc[];
}

/** What it takes to use what a page documents, or null when its file isn't in a registry. */
export function installOf(doc: ComponentDoc): Install | null {
  const key = fileOwner[doc.file];
  if (!key || !items[key]) return null;

  const item = itemOf(key);
  const seen = new Set<string>([key]);
  const packages = new Set(item.npm);
  const also: Install["also"] = [];
  const walk = (k: string) => {
    for (const next of itemOf(k).needs) {
      if (seen.has(next)) continue;
      seen.add(next);
      const dep = itemOf(next);
      dep.npm.forEach((p) => packages.add(p));
      const page = pageOf(next);
      also.push({
        ...dep,
        href: page ? docHref(page) : null,
        label: page && page.kind !== "context" ? page.name : dep.name,
      });
      walk(next);
    }
  };
  walk(key);

  return {
    item,
    also: also.sort((a, b) => a.key.localeCompare(b.key)),
    packages: [...packages].sort(),
    sharedWith: allDocs.filter(
      (d) =>
        d !== doc &&
        fileOwner[d.file] === key &&
        d.kind !== "context" &&
        doc.kind !== "context",
    ),
  };
}

/** What is in a registry: how many items, and one to show as an example. */
export function registrySummary(id: RegistryId): {
  count: number;
  example: RegistryItem | null;
} {
  const keys = Object.keys(items)
    .filter((k) => items[k].kind === id)
    .sort();
  return { count: keys.length, example: keys.length ? itemOf(keys[0]) : null };
}
