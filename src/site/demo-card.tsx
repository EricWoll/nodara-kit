import { Suspense } from "react";
import { findProp, type ApiPart } from "@/content/api";
import { sectionId } from "@/content";
import type { DemoSpec } from "@/content/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";
import { CodeBlock } from "@/site/code-block";
import { demoPath, demoSource, getDemo } from "@/site/demo-registry";
import { FrameworkTabs } from "@/site/framework";
import { DemoFrame } from "@/site/demo-frame";
import { Rich } from "@/site/rich";
import { UseChips, type UseChip } from "@/site/use-chips";

/**
 * One use case: what it is for, the live demo, and the exact file the demo
 * runs from. The code tab shows that file's own text, so it can't drift.
 * It is a Server Component: the source is read and highlighted when the page is built, and the demo is a client
 * component that the browser downloads with the page it is on.
 * `anchorPrefix` is for a page that is folded into another: see `content/pages.ts`.
 */
export async function DemoCard({ spec, parts, anchorPrefix }: { spec: DemoSpec; parts: ApiPart[]; anchorPrefix?: string }) {
  // A snippet has no preview: only the code, from a file the type checker also reads.
  const kind = spec.code ? "snippet" : "demo";
  const file = demoPath(spec.id, kind);
  const Demo = spec.code ? null : getDemo(spec.id);
  if (!spec.code && !Demo) throw new Error(`No demo file for "${spec.id}". Create ${file}.`);
  const source = await demoSource(spec.id, kind);
  // Where the router shows, a React version of the code too (`spec.react`): this file is the Next.js one.
  const reactSource = spec.react ? await demoSource(spec.id, "react") : null;

  // A page that is shown on another one has demos named like the other page's (`basic`), so they get its heading's id in front.
  const anchor = anchorPrefix ? `${anchorPrefix}-${sectionId(spec.id)}` : sectionId(spec.id);

  const chips: UseChip[] = (spec.uses ?? []).map((name) => {
    const hit = findProp(parts, name);
    return hit
      ? { name, part: hit.part, type: hit.prop.type, default: hit.prop.default, description: hit.prop.description }
      : { name };
  });

  return (
    <section id={anchor} aria-labelledby={`${anchor}-title`} className="mt-14 scroll-mt-20">
      <h3 id={`${anchor}-title`} className="h2 group text-2xl">
        {spec.title}{" "}
        <a
          href={`#${anchor}`}
          aria-label={`Link to ${spec.title}`}
          className="ms-1 text-quiet opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
        >
          #
        </a>
      </h3>
      <p className="prose-doc mt-2">
        <Rich text={spec.text} />
      </p>
      <UseChips chips={chips} />

      {spec.code ? (
        reactSource === null ? (
          <CodeBlock className="mt-5" code={source} file={file} />
        ) : (
          <FrameworkTabs
            className="mt-5"
            react={<CodeBlock code={reactSource} file={demoPath(spec.id, "react")} />}
            next={<CodeBlock code={source} file={file} />}
          />
        )
      ) : (
        <Tabs defaultValue="preview" className="mt-5 overflow-hidden rounded-md border border-rule bg-white">
          <TabsList aria-label={`${spec.title}: preview or code`} className="px-2">
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>

          {/* Kept mounted so what you typed survives a look at the code. */}
          <TabsContent value="preview" keepMounted className="stage p-5 sm:p-8">
            {spec.frame ? (
              <DemoFrame id={spec.id} title={`${spec.title} demo`} height={spec.frame.height} />
            ) : (
              Demo && (
                <Suspense fallback={<div aria-hidden className="min-h-24" />}>
                  <Demo />
                </Suspense>
              )
            )}
          </TabsContent>

          <TabsContent value="code" keepMounted>
            {reactSource === null ? (
              <CodeBlock bare code={source} file={file} />
            ) : (
              <FrameworkTabs
                listClassName="mb-0 px-2"
                react={
                  <>
                    <CodeBlock bare code={reactSource} file={demoPath(spec.id, "react")} />
                    <p className="border-t border-rule px-4 py-2 text-sm text-quiet">
                      This is the same demo for React with React Router. The preview runs the Next.js version, because this site is a Next.js app.
                    </p>
                  </>
                }
                next={<CodeBlock bare code={source} file={file} />}
              />
            )}
          </TabsContent>
        </Tabs>
      )}
    </section>
  );
}
