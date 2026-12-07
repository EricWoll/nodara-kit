import Link from "next/link";
import { KINDS, docHref, docStats, docTitle } from "@/content";
import type { DocKind } from "@/content/types";
import { Rich } from "@/site/rich";
import { ICONS } from "@/site/icons";

/** The page for a whole group of the sidebar: what the group is, and everything in it. */
export function KindIndex({ kind: name }: { kind: DocKind }) {
  const kind = KINDS[name];

  return (
    <div className="w-full px-5 py-10 md:px-8 md:py-14 2xl:px-12">
      <h1 className="h1 text-5xl sm:text-6xl">{kind.label}</h1>
      <p className="mt-3 max-w-[40ch] text-xl text-quiet">{kind.blurb}</p>
      <p className="prose-doc mt-4">
        <Rich text={kind.intro} />
      </p>

      <ul className="mt-10 grid gap-x-12 border-t border-rule pb-24 md:grid-cols-2 2xl:grid-cols-3">
        {kind.docs.map((d) => {
          const Icon = ICONS[d.icon];
          // What is folded into a page is on it, so it counts.
          const { examples: demos, parts } = docStats(d);
          return (
            <li key={d.slug} className="border-b border-rule">
              <Link href={docHref(d)} className="group flex items-start gap-4 py-4">
                <Icon className="mt-1 size-5 shrink-0 text-quiet group-hover:text-signal" aria-hidden />
                <span className="min-w-0">
                  <span className="h2 block text-xl break-words group-hover:text-signal">{docTitle(d)}</span>
                  <span className="block text-sm text-quiet">{d.tagline}</span>
                  <span className="mt-0.5 block text-xs text-quiet">
                    {demos} {demos === 1 ? "example" : "examples"}, {parts} {parts === 1 ? "part" : "parts"}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
