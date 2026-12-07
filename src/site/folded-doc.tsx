import { foldedAnchor, foldedTitle } from "@/content";
import { importStatement } from "@/content/pages";
import { getApiParts } from "@/content/api";
import type { ComponentDoc } from "@/content/types";
import { CodeBlock } from "@/site/code-block";
import { DemoCard } from "@/site/demo-card";
import { ApiReference } from "@/site/api-reference";
import { Rich } from "@/site/rich";

/**
 * A page that is shown on another one, under a heading of its own: its description, its examples, what to know and its
 * API, as it would be on a page. It is what a file that doesn't start with `// @docs-page` gets instead of a page:
 * see `content/pages.ts`. Its demos and the props they use are its own, so they are looked up in its own API.
 */
export function FoldedDoc({ doc }: { doc: ComponentDoc }) {
  const parts = getApiParts(doc);
  const anchor = foldedAnchor(doc);
  const importLine = doc.importLine ?? importStatement(doc.importNames, doc.file);

  return (
    <section id={anchor} aria-labelledby={`${anchor}-title`} className="mt-20 scroll-mt-20 border-t border-rule pt-10">
      <h2 id={`${anchor}-title`} className="h2 text-3xl">
        {foldedTitle(doc)}
      </h2>
      <p className="mt-2 text-lg text-quiet">{doc.tagline}</p>
      {doc.intro.map((p) => (
        <p key={p} className="prose-doc mt-4">
          <Rich text={p} />
        </p>
      ))}

      <div className="mt-6">
        <CodeBlock code={importLine} file="import" />
      </div>

      {doc.sections.map((spec) => (
        <DemoCard key={spec.id} spec={spec} parts={parts} anchorPrefix={anchor} />
      ))}

      {doc.notes && (
        <>
          <h3 className="h2 mt-12 text-2xl">Good to know</h3>
          <ul className="prose-doc mt-4 list-disc space-y-2 ps-5">
            {doc.notes.map((n) => (
              <li key={n}>
                <Rich text={n} />
              </li>
            ))}
          </ul>
        </>
      )}

      <h3 className="h2 mt-12 text-2xl">API reference</h3>
      <div className="mt-4">
        <ApiReference parts={parts} />
      </div>
    </section>
  );
}
