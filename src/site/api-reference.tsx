import type { ApiPart } from "@/content/api";
import { highlight } from "@/site/highlight";
import { PropsReference } from "@/site/props-reference";

/**
 * A page's API tables. The filter and the tabs need the browser, so `PropsReference` is a client component; the
 * signatures are highlighted here, on the server, and handed to it as markup, so no highlighter goes to the browser.
 */
export async function ApiReference({ parts }: { parts: ApiPart[] }) {
  const view = await Promise.all(
    parts.map(async (part) => ({ ...part, signatureHtml: part.signature ? await highlight(part.signature, "ts") : undefined })),
  );

  return <PropsReference parts={view} />;
}
