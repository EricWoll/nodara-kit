import Link from "next/link";
import { House } from "lucide-react";
import {
  KINDS,
  docHref,
  docTitle,
  foldedAnchor,
  foldedTitle,
  kindOf,
  resolveRelated,
  sectionId,
} from "@/content";
import { importStatement } from "@/content/pages";
import { getApiParts } from "@/content/api";
import { installOf } from "@/content/registry";
import type { ComponentDoc } from "@/content/types";
import { Breadcrumb } from "@/components/ui/breadcrumb/breadcrumb.components";
import { CodeBlock } from "@/site/code-block";
import { DemoCard } from "@/site/demo-card";
import { InstallBlock } from "@/site/install-block";
import { FoldedDoc } from "@/site/folded-doc";
import { RelatedPages } from "@/site/related-pages";
import { ApiReference } from "@/site/api-reference";
import { Rich } from "@/site/rich";
import { TocDrawer, TocRail, type TocItem } from "@/site/toc";
import { cn } from "@/lib/tools/cn.tools";

/**
 * One page of the documentation, whatever it documents: a component, a hook, a
 * tool or a context. They share the layout so that finding something is the
 * same everywhere: what it is, a live demo for each use, the keys, then the API.
 */
export function DocPage({ doc }: { doc: ComponentDoc }) {
  const kind = KINDS[kindOf(doc)];
  const parts = getApiParts(doc);
  const related = resolveRelated(doc);
  const importLine =
    doc.importLine ?? importStatement(doc.importNames, doc.file);
  const installable = installOf(doc) !== null;
  // Pages of files that don't have one of their own, shown here under their own headings.
  const folded = doc.folded ?? [];

  const toc: TocItem[] = [
    ...(installable ? [{ id: "install", title: "Install" }] : []),
    ...doc.sections.map((s) => ({ id: sectionId(s.id), title: s.title })),
    ...(doc.keyboard ? [{ id: "keyboard", title: "Keyboard" }] : []),
    ...(doc.notes ? [{ id: "notes", title: "Good to know" }] : []),
    { id: "api", title: "API reference" },
    ...(folded.length > 0
      ? [
          { id: "", title: "Also on this page", heading: true },
          ...folded.map((f) => ({ id: foldedAnchor(f), title: foldedTitle(f) })),
        ]
      : []),
  ];

  return (
    <div className="flex w-full gap-12 px-5 py-10 md:px-8 md:py-14 2xl:px-12">
      <article className="min-w-0 flex-1 pb-24">
        {/* The site's own breadcrumb: the current level lists every other page of its kind. */}
        <Breadcrumb
          className="mb-6"
          items={[
            { label: "Home", href: "/", icon: <House />, hideLabel: true },
            { label: kind.label, href: kind.base },
            {
              label: doc.name,
              href: docHref(doc),
              siblings: kind.docs.map((d) => ({
                label: d.name,
                href: docHref(d),
              })),
            },
          ]}
        />
        <header>
          <h1 className="h1 text-5xl sm:text-6xl">{docTitle(doc)}</h1>
          <p className="mt-3 max-w-[40ch] text-xl text-quiet">{doc.tagline}</p>
          {doc.intro.map((p) => (
            <p key={p} className="prose-doc mt-4">
              <Rich text={p} />
            </p>
          ))}
          {/* On a wide screen the contents are in the rail, so with nothing related there is nothing in this row. */}
          <div
            className={cn(
              "mt-6 flex flex-wrap items-center justify-between gap-3",
              related.length === 0 && "xl:hidden",
            )}
          >
            <TocDrawer items={toc} />
            <div className="ms-auto">
              <RelatedPages related={related} />
            </div>
          </div>
        </header>

        <InstallBlock doc={doc} />

        <div className="mt-8">
          <CodeBlock code={importLine} file="import" />
          {installable && (
            <p className="mt-2 text-sm text-quiet">
              The path starts with your import path (set it in the header) and
              is for the default <code>aliases</code>. With your own, it is
              wherever the CLI put the file.
            </p>
          )}
        </div>

        {doc.sections.map((spec) => (
          <DemoCard key={spec.id} spec={spec} parts={parts} />
        ))}

        {doc.keyboard && (
          <section id="keyboard" className="mt-16 scroll-mt-20">
            <h2 className="h2 text-3xl">Keyboard</h2>
            <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-[13rem_1fr]">
              {doc.keyboard.map(([keys, does], index) => (
                <div key={keys} className="contents">
                  <dt className="flex flex-wrap h-fit gap-1">
                    {keys.split(", ").map((k) => (
                      <kbd
                        key={k}
                        className="rounded border border-rule bg-white px-1.5 py-0.5 text-xs"
                      >
                        {k}
                      </kbd>
                    ))}
                  </dt>
                  <dd className="prose-doc mb-2 sm:mb-0">
                    <Rich text={does} />
                  </dd>
                  {index < doc.keyboard!.length - 1 && (
                    <hr className="col-span-full mx-auto my-2 w-full border-t border-rule" />
                  )}
                </div>
              ))}
            </dl>
          </section>
        )}

        {doc.notes && (
          <section id="notes" className="mt-16 scroll-mt-20">
            <h2 className="h2 text-3xl">Good to know</h2>
            <ul className="prose-doc mt-4 list-disc space-y-2 ps-5">
              {doc.notes.map((n) => (
                <li key={n}>
                  <Rich text={n} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="api" className="mt-16 scroll-mt-20">
          <h2 className="h2 text-3xl">API reference</h2>
          <p className="prose-doc mt-2 mb-5">
            Generated from the JSDoc in <code>{doc.file}</code>, so it is the
            code’s own description.
          </p>
          <ApiReference parts={parts} />
        </section>

        {folded.map((f) => (
          <FoldedDoc key={`${kindOf(f)}:${f.slug}`} doc={f} />
        ))}

        {related.length > 0 && (
          <p className="mt-14 text-sm text-quiet">
            Related:{" "}
            {related.map((r, i) => (
              <span key={r.href}>
                {i > 0 && ", "}
                <Link
                  href={r.href}
                  className="text-signal underline underline-offset-4"
                >
                  {r.name}
                </Link>
              </span>
            ))}
          </p>
        )}
      </article>

      <TocRail items={toc} />
    </div>
  );
}
