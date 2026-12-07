import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KIND_ORDER, KINDS, kindBySegment } from "@/content";
import { KindIndex } from "@/site/kind-index";

/** Only the six kinds are pages: `/components`, `/hooks`, `/tools`, `/state`, `/contexts` and `/engines`. Anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return KIND_ORDER.map((k) => ({ kind: KINDS[k].base.slice(1) }));
}

type Props = { params: Promise<{ kind: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const kind = kindBySegment((await params).kind);
  return kind ? { title: KINDS[kind].label, description: KINDS[kind].blurb } : {};
}

/** Every page of one kind. */
export default async function KindIndexPage({ params }: Props) {
  const kind = kindBySegment((await params).kind);
  if (!kind) notFound();

  return <KindIndex kind={kind} />;
}
