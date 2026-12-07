import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KIND_ORDER, KINDS, docTitle, getKindDoc, kindBySegment } from "@/content";
import { loadApi } from "@/content/api";
import { DocPage } from "@/site/doc-page";

/** Only the pages that are written exist: anything else is a 404 and nothing is drawn for it. */
export const dynamicParams = false;

export function generateStaticParams() {
  return KIND_ORDER.flatMap((k) => KINDS[k].docs.map((d) => ({ kind: KINDS[k].base.slice(1), slug: d.slug })));
}

type Props = { params: Promise<{ kind: string; slug: string }> };

const find = async (params: Props["params"]) => {
  const { kind, slug } = await params;
  const name = kindBySegment(kind);
  return name ? getKindDoc(name, slug) : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = await find(params);
  return doc ? { title: docTitle(doc), description: doc.tagline } : {};
}

/**
 * The page for `[slug]`. It loads the props tables of the page, and of the pages shown on it (`folded`), before it is
 * drawn: they are not in this file's code, each page reads its own.
 */
export default async function DocRoute({ params }: Props) {
  const doc = await find(params);
  if (!doc) notFound();

  await loadApi([doc, ...(doc.folded ?? [])]);

  return <DocPage doc={doc} />;
}
