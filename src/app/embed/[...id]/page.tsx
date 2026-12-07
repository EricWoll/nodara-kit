import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allDocs } from "@/content";
import { getDemo } from "@/site/demo-registry";

/** Only demos marked `frame` are served bare. */
const FRAMES = new Set(allDocs.flatMap((d) => [d, ...(d.folded ?? [])].flatMap((x) => x.sections.filter((s) => s.frame).map((s) => s.id))));

/** Anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return [...FRAMES].map((id) => ({ id: id.split("/") }));
}

/** A page that isn't there keeps the 404 page's title. */
export const metadata: Metadata = { title: "Demo", robots: { index: false } };

/** One demo on its own, with a window of its own: what an iframe on a doc page shows. */
export default async function Embed({ params }: { params: Promise<{ id: string[] }> }) {
  const id = (await params).id.join("/");
  const Demo = FRAMES.has(id) ? getDemo(id) : undefined;
  if (!Demo) notFound();

  return (
    <div className="min-h-dvh bg-white">
      <Demo />
    </div>
  );
}
