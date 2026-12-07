import raw from "./registry.generated.json";
import type { ComponentDoc, DocKind } from "./types";

/*
 * Which pages the site has. A file has a page of its own when it starts with
 *
 *     // @docs-page
 *
 * and `scripts/registry.mjs graph` collects those files into `registry.generated.json` (`pages`). The pages
 * themselves are written by hand, in `content/docs`, and this is where the two meet:
 *
 *  - A page whose file has the flag is a page.
 *  - A page whose file has not is not: it is shown on the page of the item it belongs to, the registry item that
 *    its file is in, under a heading of its own. That is what keeps an engine, or a component with a context and a
 *    store beside it, from being a page for every file it is made of.
 *  - A file can have one page for each kind of thing it is, but not more: the `Dialog` component and `useDialog`
 *    are in one file, so the context is shown on the component's page, not as a page of the Contexts group.
 *
 * Put the flag on a file whose page you want back, and it comes back as it was written.
 */

const flagged = new Set<string>((raw as { pages?: string[] }).pages ?? []);
const owner = raw.files as Record<string, string>;

/** Whether the file starts with `// @docs-page`. */
export const hasOwnPage = (file: string) => flagged.has(file);

/** `import { A, B } from "@/…"`, wrapped when it gets long. */
export function importStatement(names: string[], file: string) {
  const from = `"@/${file.replace(/\.tsx?$/, "")}"`;
  const one = `import { ${names.join(", ")} } from ${from};`;
  return one.length <= 80 ? one : `import {\n${names.map((n) => `  ${n},`).join("\n")}\n} from ${from};`;
}

const kindOf = (doc: ComponentDoc): DocKind => doc.kind ?? "component";

/** The id of a folded page's heading on the page that shows it. Also what the demos on it are prefixed with. */
export const foldedAnchor = (doc: ComponentDoc) => `${kindOf(doc)}-${doc.slug}`;

/** What a folded page is called where it is shown: what a context is for needs a word more than its component's name. */
export const foldedTitle = (doc: ComponentDoc) => (kindOf(doc) === "context" ? `${doc.name} context` : doc.name);

export interface Resolved {
  /** The pages of each kind: what the sidebar lists and the routes serve. */
  pages: Record<DocKind, ComponentDoc[]>;
  /** Where a folded page is shown, by `kind:slug`, so a link to it can go there. */
  shownOn: Map<string, { host: ComponentDoc; doc: ComponentDoc }>;
}

/**
 * Splits what is written into pages and folded pages. `order` is the order the kinds are asked in: the first kind
 * to have a page for a file is the one that keeps it.
 */
export function applyPageFlags(written: Record<DocKind, ComponentDoc[]>, order: DocKind[]): Resolved {
  const pages = Object.fromEntries(order.map((k) => [k, [] as ComponentDoc[]])) as Record<DocKind, ComponentDoc[]>;
  const claimed = new Map<string, ComponentDoc>();
  const folding: ComponentDoc[] = [];

  for (const kind of order) {
    for (const doc of written[kind]) {
      const first = claimed.get(doc.file);
      if (!flagged.has(doc.file) || (first && kindOf(first) !== kind)) {
        folding.push(doc);
        continue;
      }
      // A copy: `folded` is added to it below, and what is written is left as it is.
      const page = { ...doc };
      claimed.set(doc.file, first ?? page);
      pages[kind].push(page);
    }
  }

  const shownOn = new Map<string, { host: ComponentDoc; doc: ComponentDoc }>();
  const all = order.flatMap((k) => pages[k]);

  for (const doc of folding) {
    const item = owner[doc.file];
    const sameItem = all.filter((p) => owner[p.file] === item);
    // The page of the component, when there is one: it is the one people look for.
    const host = item ? (sameItem.find((p) => kindOf(p) === "component") ?? sameItem[0]) : undefined;

    if (!host) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `content: "${doc.name}" (${doc.file}) has no page to be shown on. Start the file with \`// @docs-page\` to give it one, or one of the files of its item.`,
        );
      }
      continue;
    }

    host.folded = [...(host.folded ?? []), doc];
    shownOn.set(`${kindOf(doc)}:${doc.slug}`, { host, doc });
  }

  return { pages, shownOn };
}
